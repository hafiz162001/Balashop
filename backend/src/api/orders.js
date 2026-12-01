import { Router } from 'express';
import { prisma } from '../db/prisma.js';
import { authenticateToken } from '../middleware/auth.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = Router();

export function formatOrder(order) {
  let shippingAddress = {};
  try {
    shippingAddress = typeof order.shippingAddress === 'string' ? JSON.parse(order.shippingAddress) : order.shippingAddress || {};
  } catch (e) {
    shippingAddress = {};
  }

  const items = (order.items || []).map((it) => ({
    id: it.id,
    product_id: it.productId,
    product_name: it.productName,
    price: it.price,
    quantity: it.quantity,
    subtotal: it.subtotal,
  }));

  const paymentInfo = order.payment
    ? {
        snap_token: order.payment.snapToken,
        redirect_url: order.payment.snapRedirectUrl,
      }
    : null;

  return {
    id: order.id,
    order_number: order.orderNumber,
    user_id: order.userId,
    status: order.status,
    subtotal: order.subtotal,
    discount_amount: order.discountAmount,
    shipping_cost: order.shippingCost,
    total_amount: order.totalAmount,
    shipping_address: shippingAddress,
    courier: order.courier,
    notes: order.notes,
    created_at: order.createdAt,
    items,
    payment_info: paymentInfo,
  };
}

// GET /api/v1/orders
router.get('/', authenticateToken, asyncHandler(async (req, res) => {
  const orders = await prisma.order.findMany({
    where: { userId: req.user.id },
    orderBy: { createdAt: 'desc' },
    include: {
      items: true,
      payment: true,
    },
  });

  return res.json({
    success: true,
    data: orders.map(formatOrder),
  });
}));

// GET /api/v1/orders/:orderNumber
router.get('/:orderNumber', authenticateToken, asyncHandler(async (req, res) => {
  const { orderNumber } = req.params;
  const order = await prisma.order.findUnique({
    where: { orderNumber },
    include: {
      items: true,
      payment: true,
    },
  });

  if (!order) {
    return res.status(404).json({
      success: false,
      message: `Pesanan ${orderNumber} tidak ditemukan.`,
    });
  }

  if (order.userId !== req.user.id && req.user.role !== 'admin') {
    return res.status(403).json({
      success: false,
      message: 'Akses ditolak: Anda bukan pemilik pesanan ini.',
    });
  }

  return res.json({
    success: true,
    data: formatOrder(order),
  });
}));

// POST /api/v1/orders/:orderNumber/cancel
router.post('/:orderNumber/cancel', authenticateToken, asyncHandler(async (req, res) => {
  const { orderNumber } = req.params;
  const order = await prisma.order.findUnique({
    where: { orderNumber },
    include: { items: true, payment: true },
  });

  if (!order) {
    return res.status(404).json({
      success: false,
      message: `Pesanan ${orderNumber} tidak ditemukan.`,
    });
  }

  if (order.userId !== req.user.id && req.user.role !== 'admin') {
    return res.status(403).json({
      success: false,
      message: 'Akses ditolak: Anda bukan pemilik pesanan ini.',
    });
  }

  if (order.status !== 'pending') {
    return res.status(422).json({
      success: false,
      message: `Pesanan berstatus '${order.status}' tidak dapat dibatalkan.`,
    });
  }

  const updatedOrder = await prisma.$transaction(async (tx) => {
    for (const item of order.items) {
      await tx.product.update({
        where: { id: item.productId },
        data: { stock: { increment: item.quantity } },
      });
    }

    if (order.payment) {
      await tx.payment.update({
        where: { id: order.payment.id },
        data: { transactionStatus: 'cancel' },
      });
    }

    const updated = await tx.order.update({
      where: { id: order.id },
      data: { status: 'cancelled' },
      include: { items: true, payment: true },
    });

    await tx.notification.create({
      data: {
        userId: order.userId,
        title: 'Pesanan Dibatalkan',
        message: `Pesanan ${order.orderNumber} telah dibatalkan dan stok produk dikembalikan.`,
        type: 'order',
        metadata: JSON.stringify({ order_number: order.orderNumber }),
      },
    });

    return updated;
  });

  return res.json({
    success: true,
    message: `Pesanan ${orderNumber} berhasil dibatalkan.`,
    data: formatOrder(updatedOrder),
  });
}));

export default router;
