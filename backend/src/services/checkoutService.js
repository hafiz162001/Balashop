import crypto from 'crypto';
import { prisma } from '../db/prisma.js';
import { midtransService } from '../core/midtrans.js';

export function calculateShipping(totalWeightGrams, city = 'Jakarta', courier = 'jne') {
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
  const serviceName = `${(courier || 'JNE').toUpperCase()} Regular`;
  return { cost, serviceName, weightGrams: totalWeightGrams };
}

export async function calculatePricing(items, voucherCode = null, city = 'Jakarta', courier = 'jne') {
  if (!items || items.length === 0) {
    const error = new Error('Keranjang belanja kosong.');
    error.status = 422;
    throw error;
  }

  const productIds = items.map((it) => it.product_id || it.productId);
  const products = await prisma.product.findMany({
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
  if (voucherCode) {
    const code = voucherCode.trim().toUpperCase();
    const now = new Date();
    const voucher = await prisma.voucher.findFirst({
      where: { code, isActive: true },
    });

    if (voucher) {
      const isValidFrom = !voucher.validFrom || voucher.validFrom <= now;
      const isValidUntil = !voucher.validUntil || voucher.validUntil >= now;

      if (isValidFrom && isValidUntil && voucher.usedCount < voucher.quota && subtotal >= voucher.minSpend) {
        if (voucher.discountType === 'percentage') {
          let discount = (voucher.value / 100) * subtotal;
          if (voucher.maxDiscount) {
            discount = Math.min(discount, voucher.maxDiscount);
          }
          discountAmount = discount;
        } else if (voucher.discountType === 'fixed') {
          discountAmount = Math.min(voucher.value, subtotal);
        }
      }
    }
  }

  const shipping = calculateShipping(totalWeight, city, courier);
  const totalAmount = Math.max(0, subtotal - discountAmount) + shipping.cost;

  return {
    subtotal,
    discount_amount: discountAmount,
    shipping: {
      cost: shipping.cost,
      service: shipping.serviceName,
      weight_grams: totalWeight,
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
  if (!items || items.length === 0) {
    const err = new Error('Keranjang belanja kosong.');
    err.status = 422;
    throw err;
  }

  if (!shippingAddress || typeof shippingAddress !== 'object' || !shippingAddress.city) {
    const err = new Error('Alamat pengiriman (termasuk kota) wajib diisi.');
    err.status = 422;
    throw err;
  }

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
      if (prod.stock < item.quantity) {
        const err = new Error(`Stok untuk '${prod.name}' tidak mencukupi (sisa: ${prod.stock}).`);
        err.status = 400;
        throw err;
      }
    }

    // Calculate pricing
    const pricing = await calculatePricing(items, voucherCode, shippingAddress.city, courier);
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
        courier,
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
        where: { code: voucherCode.trim().toUpperCase() },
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
        name: `Ongkos Kirim (${courier.toUpperCase()})`,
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
    const payment = await tx.payment.create({
      data: {
        orderId: order.id,
        grossAmount: totalAmount,
        transactionStatus: 'pending',
        snapToken: snapResult.snap_token,
        snapRedirectUrl: snapResult.redirect_url,
        paymentMetadata: JSON.stringify(snapResult),
      },
    });

    return {
      order_number: order.orderNumber,
      status: order.status,
      subtotal: order.subtotal,
      discount_amount: order.discountAmount,
      shipping_cost: order.shippingCost,
      total_amount: order.totalAmount,
      payment_info: {
        snap_token: payment.snapToken,
        redirect_url: payment.snapRedirectUrl,
      },
    };
  });
}
