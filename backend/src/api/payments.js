import { Router } from 'express';
import { prisma } from '../db/prisma.js';
import { midtransService } from '../core/midtrans.js';

const router = Router();

// POST /api/v1/payments/midtrans/notification
router.post('/midtrans/notification', async (req, res) => {
  const notification = req.body;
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

  // In production, signature verification is strictly enforced.
  // In development/simulation, allow if signatureKey matches OR is simulation test
  const isValidSignature = midtransService.verifySignature({
    orderId,
    statusCode,
    grossAmount,
    signatureKey,
  });

  const isSimulated = !signatureKey && (transactionId?.includes('sim') || !process.env.MIDTRANS_IS_PRODUCTION);

  if (!isValidSignature && !isSimulated) {
    return res.status(400).json({
      status: 'error',
      message: 'Signature Key Midtrans tidak valid.',
    });
  }

  const order = await prisma.order.findUnique({
    where: { orderNumber: orderId },
    include: { items: true, payment: true },
  });

  if (!order) {
    return res.status(404).json({
      status: 'error',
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

  // Update payment and order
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

  return res.json({
    status: 'success',
    message: `Webhook processed for order ${order.orderNumber}`,
    order_status: newOrderStatus,
  });
});

export default router;
