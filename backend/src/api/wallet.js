import { Router } from 'express';
import { prisma } from '../db/prisma.js';
import { authenticateToken } from '../middleware/auth.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = Router();

const DAILY_COIN_REWARD = 100;

async function getOrCreateWallet(userId) {
  let wallet = await prisma.wallet.findUnique({
    where: { userId },
    include: {
      transactions: {
        orderBy: { createdAt: 'desc' },
        take: 20,
      },
    },
  });

  if (!wallet) {
    wallet = await prisma.wallet.create({
      data: {
        userId,
        balance: 0,
        coins: 0,
      },
      include: {
        transactions: true,
      },
    });
  }

  return wallet;
}

function canClaimToday(lastClaimAt) {
  if (!lastClaimAt) return true;
  const now = new Date();
  return (
    lastClaimAt.getUTCFullYear() !== now.getUTCFullYear() ||
    lastClaimAt.getUTCMonth() !== now.getUTCMonth() ||
    lastClaimAt.getUTCDate() !== now.getUTCDate()
  );
}

function formatWallet(wallet) {
  return {
    id: wallet.id,
    user_id: wallet.userId,
    balance: wallet.balance,
    coins: wallet.coins,
    can_claim_daily_coins: canClaimToday(wallet.lastCoinClaimAt),
    last_coin_claim_at: wallet.lastCoinClaimAt,
    transactions: (wallet.transactions || []).map((t) => ({
      id: t.id,
      type: t.type,
      amount: t.amount,
      coins: t.coins,
      description: t.description,
      reference_id: t.referenceId,
      created_at: t.createdAt,
    })),
  };
}

// GET /api/v1/wallet
router.get('/', authenticateToken, asyncHandler(async (req, res) => {
  const wallet = await getOrCreateWallet(req.user.id);
  return res.json({
    success: true,
    data: formatWallet(wallet),
  });
}));

// POST /api/v1/wallet/coins/claim
router.post('/coins/claim', authenticateToken, asyncHandler(async (req, res) => {
  const wallet = await getOrCreateWallet(req.user.id);

  if (!canClaimToday(wallet.lastCoinClaimAt)) {
    return res.status(422).json({
      success: false,
      message: 'Koin harian sudah diklaim hari ini. Silakan kembali besok.',
    });
  }

  const updated = await prisma.$transaction(async (tx) => {
    await tx.walletTransaction.create({
      data: {
        walletId: wallet.id,
        type: 'coin_claim',
        amount: 0,
        coins: DAILY_COIN_REWARD,
        description: 'Klaim koin harian BalaRewards',
      },
    });

    return tx.wallet.update({
      where: { id: wallet.id },
      data: {
        coins: { increment: DAILY_COIN_REWARD },
        lastCoinClaimAt: new Date(),
      },
      include: {
        transactions: { orderBy: { createdAt: 'desc' }, take: 20 },
      },
    });
  });

  return res.json({
    success: true,
    message: `Berhasil mengklaim ${DAILY_COIN_REWARD} koin rewards.`,
    data: formatWallet(updated),
  });
}));

// POST /api/v1/wallet/qris/pay
router.post('/qris/pay', authenticateToken, asyncHandler(async (req, res) => {
  const { order_number, amount, merchant_name } = req.body || {};
  const wallet = await getOrCreateWallet(req.user.id);

  let payAmount = Number(amount);
  let targetOrder = null;

  if (order_number) {
    targetOrder = await prisma.order.findUnique({
      where: { orderNumber: String(order_number) },
      include: { payment: true },
    });
    if (!targetOrder || targetOrder.userId !== req.user.id) {
      return res.status(404).json({
        success: false,
        message: `Pesanan ${order_number} tidak ditemukan.`,
      });
    }
    if (targetOrder.status !== 'pending') {
      return res.status(422).json({
        success: false,
        message: `Pesanan ${order_number} sudah berstatus '${targetOrder.status}'.`,
      });
    }
    payAmount = targetOrder.totalAmount;
  }

  if (!Number.isFinite(payAmount) || payAmount <= 0) {
    return res.status(422).json({
      success: false,
      message: 'Nominal pembayaran tidak valid.',
    });
  }

  if (wallet.balance < payAmount) {
    return res.status(422).json({
      success: false,
      message: `Saldo BalaPay tidak mencukupi (saldo: Rp${Math.round(wallet.balance).toLocaleString('id-ID')}).`,
    });
  }

  const updated = await prisma.$transaction(async (tx) => {
    const desc = targetOrder
      ? `Pembayaran QRIS pesanan ${targetOrder.orderNumber}`
      : `Pembayaran QRIS ${merchant_name || 'Merchant'}`;

    await tx.walletTransaction.create({
      data: {
        walletId: wallet.id,
        type: 'qris_pay',
        amount: -payAmount,
        coins: 0,
        description: desc,
        referenceId: targetOrder ? targetOrder.orderNumber : null,
      },
    });

    if (targetOrder) {
      await tx.order.update({
        where: { id: targetOrder.id },
        data: { status: 'paid' },
      });
      if (targetOrder.payment) {
        await tx.payment.update({
          where: { id: targetOrder.payment.id },
          data: {
            paymentType: 'balapay_qris',
            transactionStatus: 'settlement',
            paidAt: new Date(),
          },
        });
      }
      await tx.notification.create({
        data: {
          userId: req.user.id,
          title: 'Pembayaran BalaPay Berhasil',
          message: `Pesanan ${targetOrder.orderNumber} berhasil dibayar menggunakan BalaPay QRIS.`,
          type: 'payment',
          metadata: JSON.stringify({ order_number: targetOrder.orderNumber }),
        },
      });
    }

    return tx.wallet.update({
      where: { id: wallet.id },
      data: { balance: { decrement: payAmount } },
      include: {
        transactions: { orderBy: { createdAt: 'desc' }, take: 20 },
      },
    });
  });

  return res.json({
    success: true,
    message: 'Pembayaran QRIS berhasil.',
    data: {
      wallet: formatWallet(updated),
      ...(targetOrder ? { order_number: targetOrder.orderNumber, order_status: 'paid' } : {}),
    },
  });
}));

export default router;
