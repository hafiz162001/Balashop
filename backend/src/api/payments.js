import { Router } from 'express';
import { prisma } from '../db/prisma.js';
import { midtransService } from '../core/midtrans.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = Router();

// POST /api/v1/payments/midtrans/notification
router.post('/midtrans/notification', asyncHandler(async (req, res) => {
  const notification = req.body || {};
  const {
    order_id: orderId,
    status_code: statusCode,
    gross_amount: grossAmount,
    signature_key: signatureKey,
    transaction_status: transactionStatus,
    fraud_status: fraudStatus,
    transaction_id: transactionId,
    payment_type: paymentType,
  } = notification;

  if (!orderId) {
    return res.status(422).json({
      success: false,
      message: 'order_id wajib diisi.',
    });
  }

  // In production, signature_key verification is strictly enforced.
  // If signature_key is supplied in any environment, always verify it.
  // In non-production/sandbox, allow simulation when signature_key is omitted.
  const isValidSignature = signatureKey
    ? midtransService.verifySignature({ orderId, statusCode, grossAmount, signatureKey })
    : false;
  const isSimulated = !midtransService.isProduction && !signatureKey;

  if (!isValidSignature && !isSimulated) {
    return res.status(400).json({
      success: false,
      message: 'Signature Key Midtrans tidak valid.',
    });
  }

  const order = await prisma.order.findUnique({
    where: { orderNumber: orderId },
    include: { items: true, payment: true },
  });

  if (!order) {
    return res.status(404).json({
      success: false,
      message: `Pesanan ${orderId} tidak ditemukan.`,
    });
  }

  const txStatus = (transactionStatus || '').toLowerCase();
  const fraud = (fraudStatus || '').toLowerCase();

  let payment = order.payment;
  if (!payment) {
    payment = await prisma.payment.create({
      data: {
        orderId: order.id,
        grossAmount: order.totalAmount,
        transactionStatus: 'pending',
      },
    });
  }

  let newOrderStatus = order.status;
  let paidAt = null;

  if (['capture', 'settlement'].includes(txStatus)) {
    if (fraud === 'challenge') {
      newOrderStatus = 'payment_challenge';
    } else {
      newOrderStatus = 'paid';
      paidAt = new Date();
    }
  } else if (txStatus === 'pending') {
    newOrderStatus = 'pending';
  } else if (['deny', 'cancel', 'expire'].includes(txStatus)) {
    const prevStatus = order.status;
    newOrderStatus = txStatus === 'expire' ? 'expired' : 'cancelled';

    // Restock if previous status was pending
    if (prevStatus === 'pending') {
      for (const item of order.items) {
        await prisma.product.update({
          where: { id: item.productId },
          data: { stock: { increment: item.quantity } },
        });
      }
    }
  }

  await prisma.payment.update({
    where: { id: payment.id },
    data: {
      transactionId: transactionId || null,
      paymentType: paymentType || null,
      transactionStatus: txStatus,
      paymentMetadata: JSON.stringify(notification),
      paidAt: paidAt || payment.paidAt,
    },
  });

  await prisma.order.update({
    where: { id: order.id },
    data: { status: newOrderStatus },
  });

  if (newOrderStatus !== order.status && ['paid', 'cancelled', 'expired'].includes(newOrderStatus)) {
    await prisma.notification.create({
      data: {
        userId: order.userId,
        title: newOrderStatus === 'paid' ? 'Pembayaran Berhasil' : 'Status Pembayaran Diperbarui',
        message:
          newOrderStatus === 'paid'
            ? `Pembayaran untuk pesanan ${order.orderNumber} telah diterima.`
            : `Pesanan ${order.orderNumber} berstatus ${newOrderStatus}.`,
        type: 'payment',
        metadata: JSON.stringify({ order_number: order.orderNumber, order_status: newOrderStatus }),
      },
    });
  }

  return res.json({
    success: true,
    message: `Webhook processed for order ${order.orderNumber}`,
    data: {
      order_number: order.orderNumber,
      order_status: newOrderStatus,
      transaction_status: txStatus,
    },
  });
}));

export default router;
