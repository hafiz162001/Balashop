import { Router } from 'express';
import { calculatePricing, processCheckout } from '../services/checkoutService.js';
import { authenticateToken } from '../middleware/auth.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = Router();

// POST /api/v1/checkout/calculate
router.post('/calculate', asyncHandler(async (req, res) => {
  const { items, voucher_code, city, courier } = req.body || {};
  const result = await calculatePricing(items, voucher_code, city || 'Jakarta', courier || 'jne');
  return res.json({
    success: true,
    message: 'Kalkulasi estimasi pesanan berhasil.',
    data: result,
  });
}));

// POST /api/v1/checkout
router.post('/', authenticateToken, asyncHandler(async (req, res) => {
  const user = req.user;
  const { items, shipping_address, voucher_code, courier, notes } = req.body || {};

  const result = await processCheckout({
    userId: user.id,
    userName: user.name,
    userEmail: user.email,
    userPhone: user.phoneNumber,
    items,
    shippingAddress: shipping_address,
    voucherCode: voucher_code,
    courier: courier || 'jne',
    notes,
  });

  return res.status(201).json({
    success: true,
    message: 'Pesanan berhasil dibuat.',
    data: result,
  });
}));

export default router;
