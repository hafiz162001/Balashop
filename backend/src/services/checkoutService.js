import crypto from 'crypto';
import { prisma } from '../db/prisma.js';
import { midtransService } from '../core/midtrans.js';
import { formatOrder } from '../api/orders.js';

export const ALLOWED_COURIERS = ['jne', 'sicepat', 'jnt', 'pos', 'tiki'];

export function validateCourier(courier) {
  const normalized = (courier || 'jne').toString().trim().toLowerCase();
  if (!ALLOWED_COURIERS.includes(normalized)) {
    const err = new Error(
      `Kurir '${courier}' tidak valid. Pilihan kurir yang tersedia: ${ALLOWED_COURIERS.join(', ')}.`
    );
    err.status = 422;
    throw err;
  }
  return normalized;
}

export function calculateShipping(totalWeightGrams, city = 'Jakarta', courier = 'jne') {
  const normalizedCourier = validateCourier(courier);
  const weightKg = Math.max(1, Math.ceil(totalWeightGrams / 1000));
  let baseRate = 10000;
  const cityLower = (city || '').toLowerCase();

  if (cityLower.includes('jakarta')) {
    baseRate = 10000;
  } else if (['bogor', 'depok', 'tangerang', 'bekasi'].some((c) => cityLower.includes(c))) {
    baseRate = 12000;
  } else if (['bandung', 'semarang', 'surabaya', 'yogyakarta'].some((c) => cityLower.includes(c))) {
    baseRate = 18000;
  } else {
    baseRate = 25000;
  }

  const cost = baseRate * weightKg;
  const serviceName = `${normalizedCourier.toUpperCase()} Regular`;
  return { cost, serviceName, weightGrams: totalWeightGrams, courier: normalizedCourier };
}

export async function calculatePricing(items, voucherCode = null, city = 'Jakarta', courier = 'jne', db = prisma) {
  if (!items || !Array.isArray(items) || items.length === 0) {
    const error = new Error('Keranjang belanja kosong.');
    error.status = 422;
    throw error;
  }

  const normalizedCourier = validateCourier(courier);

  const productIds = items.map((it) => it.product_id || it.productId);
  const products = await db.product.findMany({
    where: { id: { in: productIds }, isActive: true },
  });

  const productMap = new Map(products.map((p) => [p.id, p]));

  let subtotal = 0;
  let totalWeight = 0;

  for (const item of items) {
    const pid = item.product_id || item.productId;
    const prod = productMap.get(pid);
    if (!prod) {
      const err = new Error(`Produk ID ${pid} tidak ditemukan atau tidak aktif.`);
      err.status = 404;
      throw err;
    }
    if (!Number.isInteger(item.quantity) || item.quantity <= 0) {
      const err = new Error(`Jumlah (quantity) untuk '${prod.name}' harus berupa bilangan bulat positif.`);
      err.status = 422;
      throw err;
    }
    subtotal += prod.price * item.quantity;
    totalWeight += prod.weightGrams * item.quantity;
  }

  let discountAmount = 0;
  let voucherApplied = false;
  let voucherMessage = null;

  if (voucherCode && String(voucherCode).trim()) {
    const code = String(voucherCode).trim().toUpperCase();
    const now = new Date();
    const voucher = await db.voucher.findFirst({
      where: { code, isActive: true },
    });

    if (!voucher) {
      voucherMessage = `Kode voucher '${code}' tidak ditemukan atau tidak aktif.`;
    } else if (voucher.validFrom && voucher.validFrom > now) {
      voucherMessage = `Voucher '${code}' belum mulai berlaku.`;
    } else if (voucher.validUntil && voucher.validUntil < now) {
      voucherMessage = `Voucher '${code}' sudah kedaluwarsa.`;
    } else if (voucher.usedCount >= voucher.quota) {
      voucherMessage = `Kuota voucher '${code}' sudah habis.`;
    } else if (subtotal < voucher.minSpend) {
      voucherMessage = `Minimal belanja Rp${Math.round(voucher.minSpend).toLocaleString('id-ID')} untuk menggunakan voucher '${code}'.`;
    } else {
      if (voucher.discountType === 'percentage') {
        let discount = (voucher.value / 100) * subtotal;
        if (voucher.maxDiscount) {
          discount = Math.min(discount, voucher.maxDiscount);
        }
        discountAmount = discount;
      } else if (voucher.discountType === 'fixed') {
        discountAmount = Math.min(voucher.value, subtotal);
      }
      voucherApplied = discountAmount > 0;
      voucherMessage = voucherApplied ? `Voucher '${code}' berhasil diterapkan.` : null;
    }
  }

  const shipping = calculateShipping(totalWeight, city, normalizedCourier);
  const totalAmount = Math.max(0, subtotal - discountAmount) + shipping.cost;

  return {
    subtotal,
    discount_amount: discountAmount,
    voucher_applied: voucherApplied,
    voucher_message: voucherMessage,
    shipping: {
      cost: shipping.cost,
      service: shipping.serviceName,
      weight_grams: totalWeight,
      courier: normalizedCourier,
    },
    total_amount: totalAmount,
  };
}

export async function processCheckout({
  userId,
  userName,
  userEmail,
  userPhone,
  items,
  shippingAddress,
  voucherCode,
  courier = 'jne',
  notes = null,
}) {
  if (!items || !Array.isArray(items) || items.length === 0) {
    const err = new Error('Keranjang belanja kosong.');
    err.status = 422;
    throw err;
  }

  if (!shippingAddress || typeof shippingAddress !== 'object' || !shippingAddress.city) {
    const err = new Error('Alamat pengiriman (termasuk kota) wajib diisi.');
    err.status = 422;
    throw err;
  }

  const normalizedCourier = validateCourier(courier);

  return await prisma.$transaction(async (tx) => {
    const productIds = items.map((it) => it.product_id || it.productId);

    // Fetch products
    const products = await tx.product.findMany({
      where: { id: { in: productIds } },
    });
    const productMap = new Map(products.map((p) => [p.id, p]));

    // Check availability and stock
    for (const item of items) {
      const pid = item.product_id || item.productId;
      const prod = productMap.get(pid);
      if (!prod || !prod.isActive) {
        const err = new Error(`Produk dengan ID ${pid} tidak ditemukan.`);
        err.status = 404;
        throw err;
      }
      if (!Number.isInteger(item.quantity) || item.quantity <= 0) {
        const err = new Error(`Jumlah (quantity) untuk '${prod.name}' harus berupa bilangan bulat positif.`);
        err.status = 422;
        throw err;
      }
      if (prod.stock < item.quantity) {
        const err = new Error(`Stok untuk '${prod.name}' tidak mencukupi (sisa: ${prod.stock}).`);
        err.status = 400;
        throw err;
      }
    }

    // Calculate pricing inside transaction
    const pricing = await calculatePricing(items, voucherCode, shippingAddress.city, normalizedCourier, tx);
    const { subtotal, discount_amount: discountAmount, total_amount: totalAmount } = pricing;
    const shippingCost = pricing.shipping.cost;

    // Generate unique order number: ORD-YYYYMMDD-XXXXXX
    const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const randSuffix = crypto.randomBytes(3).toString('hex').toUpperCase();
    const orderNumber = `ORD-${dateStr}-${randSuffix}`;

    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);

    // Create Order
    const order = await tx.order.create({
      data: {
        orderNumber,
        userId,
        status: 'pending',
        subtotal,
        discountAmount,
        shippingCost,
        totalAmount,
        shippingAddress: JSON.stringify(shippingAddress),
        courier: normalizedCourier,
        notes,
        expiresAt,
      },
    });

    const midtransItems = [];

    // Deduct stock and create OrderItems
    for (const item of items) {
      const pid = item.product_id || item.productId;
      const prod = productMap.get(pid);

      await tx.product.update({
        where: { id: pid },
        data: { stock: prod.stock - item.quantity },
      });

      const itemSubtotal = prod.price * item.quantity;
      await tx.orderItem.create({
        data: {
          orderId: order.id,
          productId: prod.id,
          productName: prod.name,
          price: prod.price,
          quantity: item.quantity,
          subtotal: itemSubtotal,
        },
      });

      midtransItems.push({
        id: String(prod.id),
        price: Math.round(prod.price),
        quantity: item.quantity,
        name: prod.name.slice(0, 50),
      });
    }

    // Increment voucher used count
    if (voucherCode && discountAmount > 0) {
      const voucher = await tx.voucher.findFirst({
        where: { code: String(voucherCode).trim().toUpperCase() },
      });
      if (voucher) {
        await tx.voucher.update({
          where: { id: voucher.id },
          data: { usedCount: { increment: 1 } },
        });
      }
    }

    if (shippingCost > 0) {
      midtransItems.push({
        id: 'SHIPPING',
        price: Math.round(shippingCost),
        quantity: 1,
        name: `Ongkos Kirim (${normalizedCourier.toUpperCase()})`,
      });
    }
    if (discountAmount > 0) {
      midtransItems.push({
        id: 'DISCOUNT',
        price: -Math.round(discountAmount),
        quantity: 1,
        name: `Diskon Voucher (${voucherCode})`,
      });
    }

    // Midtrans Snap Call
    const customerDetails = {
      first_name: userName,
      email: userEmail,
      phone: shippingAddress.phone || userPhone || '',
      shipping_address: {
        first_name: shippingAddress.recipient_name || shippingAddress.recipientName,
        phone: shippingAddress.phone,
        address: shippingAddress.address_line || shippingAddress.addressLine,
        city: shippingAddress.city,
        postal_code: shippingAddress.postal_code || shippingAddress.postalCode,
      },
    };

    const snapResult = await midtransService.createSnapTransaction({
      orderNumber,
      grossAmount: Math.round(totalAmount),
      customerDetails,
      itemDetails: midtransItems,
    });

    // Create Payment Record
    await tx.payment.create({
      data: {
        orderId: order.id,
        grossAmount: totalAmount,
        transactionStatus: 'pending',
        snapToken: snapResult.snap_token,
        snapRedirectUrl: snapResult.redirect_url,
        paymentMetadata: JSON.stringify(snapResult),
      },
    });

    // Create Notification for user
    await tx.notification.create({
      data: {
        userId,
        title: 'Pesanan Berhasil Dibuat',
        message: `Pesanan ${orderNumber} sebesar Rp${Math.round(totalAmount).toLocaleString('id-ID')} menunggu pembayaran.`,
        type: 'order',
        metadata: JSON.stringify({ order_number: orderNumber }),
      },
    });

    const fullOrder = await tx.order.findUnique({
      where: { id: order.id },
      include: { items: true, payment: true },
    });

    return formatOrder(fullOrder);
  });
}
