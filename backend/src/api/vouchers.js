import { Router } from 'express';
import { prisma } from '../db/prisma.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = Router();

// GET /api/v1/vouchers
router.get('/', asyncHandler(async (req, res) => {
  const now = new Date();
  const vouchers = await prisma.voucher.findMany({
    where: {
      isActive: true,
      AND: [
        { OR: [{ validFrom: null }, { validFrom: { lte: now } }] },
        { OR: [{ validUntil: null }, { validUntil: { gte: now } }] },
      ],
    },
    orderBy: { createdAt: 'desc' },
  });

  const activeVouchers = vouchers
    .filter((v) => v.usedCount < v.quota)
    .map((v) => ({
      id: v.id,
      code: v.code,
      discount_type: v.discountType,
      value: v.value,
      min_spend: v.minSpend,
      max_discount: v.maxDiscount,
      quota: v.quota,
      used_count: v.usedCount,
      remaining_quota: Math.max(0, v.quota - v.usedCount),
      valid_from: v.validFrom,
      valid_until: v.validUntil,
    }));

  return res.json({
    success: true,
    data: activeVouchers,
  });
}));

export default router;
