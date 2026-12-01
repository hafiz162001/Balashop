import { Router } from 'express';
import { prisma } from '../db/prisma.js';
import { authenticateToken } from '../middleware/auth.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = Router();

async function getFormattedCart(userId) {
  const rows = await prisma.cartItem.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
    include: { product: true },
  });

  const items = rows
    .filter((r) => r.product && r.product.isActive)
    .map((r) => {
      let images = [];
      try {
        images = typeof r.product.images === 'string' ? JSON.parse(r.product.images) : r.product.images || [];
      } catch {
        images = [];
      }
      return {
        id: r.id,
        product_id: r.productId,
        quantity: r.quantity,
        subtotal: r.product.price * r.quantity,
        product: {
          id: r.product.id,
          name: r.product.name,
          slug: r.product.slug,
          price: r.product.price,
          stock: r.product.stock,
          weight_grams: r.product.weightGrams,
          images,
        },
      };
    });

  const totalItems = items.reduce((sum, it) => sum + it.quantity, 0);
  const subtotal = items.reduce((sum, it) => sum + it.subtotal, 0);

  return { items, total_items: totalItems, subtotal };
}

// GET /api/v1/cart
router.get('/', authenticateToken, asyncHandler(async (req, res) => {
  const cart = await getFormattedCart(req.user.id);
  return res.json({
    success: true,
    data: cart,
  });
}));

// POST /api/v1/cart
router.post('/', authenticateToken, asyncHandler(async (req, res) => {
  const { product_id, quantity = 1 } = req.body || {};
  const pid = Number(product_id);
  const qty = Number(quantity);

  if (!Number.isInteger(pid) || pid <= 0 || !Number.isInteger(qty) || qty <= 0) {
    return res.status(422).json({
      success: false,
      message: 'Validasi data gagal.',
      errors: {
        product_id: !Number.isInteger(pid) || pid <= 0 ? ['product_id tidak valid.'] : [],
        quantity: !Number.isInteger(qty) || qty <= 0 ? ['quantity harus bilangan bulat positif.'] : [],
      },
    });
  }

  const product = await prisma.product.findFirst({ where: { id: pid, isActive: true } });
  if (!product) {
    return res.status(404).json({
      success: false,
      message: 'Produk tidak ditemukan.',
    });
  }

  const existing = await prisma.cartItem.findUnique({
    where: { userId_productId: { userId: req.user.id, productId: pid } },
  });
  const targetQty = (existing ? existing.quantity : 0) + qty;

  if (targetQty > product.stock) {
    return res.status(422).json({
      success: false,
      message: `Stok '${product.name}' tidak mencukupi (tersedia: ${product.stock}).`,
    });
  }

  await prisma.cartItem.upsert({
    where: { userId_productId: { userId: req.user.id, productId: pid } },
    update: { quantity: targetQty },
    create: { userId: req.user.id, productId: pid, quantity: targetQty },
  });

  const cart = await getFormattedCart(req.user.id);
  return res.status(201).json({
    success: true,
    message: 'Produk ditambahkan ke keranjang.',
    data: cart,
  });
}));

async function handleUpdateCartItem(req, res) {
  const pid = Number(req.params.productId || req.body?.product_id);
  const qty = Number(req.body?.quantity);

  if (!Number.isInteger(pid) || pid <= 0 || !Number.isInteger(qty)) {
    return res.status(422).json({
      success: false,
      message: 'product_id dan quantity (bilangan bulat) wajib diisi.',
    });
  }

  if (qty <= 0) {
    await prisma.cartItem.deleteMany({
      where: { userId: req.user.id, productId: pid },
    });
  } else {
    const product = await prisma.product.findFirst({ where: { id: pid, isActive: true } });
    if (!product) {
      return res.status(404).json({ success: false, message: 'Produk tidak ditemukan.' });
    }
    if (qty > product.stock) {
      return res.status(422).json({
        success: false,
        message: `Stok '${product.name}' tidak mencukupi (tersedia: ${product.stock}).`,
      });
    }
    await prisma.cartItem.upsert({
      where: { userId_productId: { userId: req.user.id, productId: pid } },
      update: { quantity: qty },
      create: { userId: req.user.id, productId: pid, quantity: qty },
    });
  }

  const cart = await getFormattedCart(req.user.id);
  return res.json({
    success: true,
    message: 'Keranjang diperbarui.',
    data: cart,
  });
}

// PUT /api/v1/cart & PUT /api/v1/cart/:productId
router.put('/', authenticateToken, asyncHandler(handleUpdateCartItem));
router.put('/:productId', authenticateToken, asyncHandler(handleUpdateCartItem));

// DELETE /api/v1/cart/:productId
router.delete('/:productId', authenticateToken, asyncHandler(async (req, res) => {
  const pid = Number(req.params.productId);
  await prisma.cartItem.deleteMany({
    where: { userId: req.user.id, productId: pid },
  });

  const cart = await getFormattedCart(req.user.id);
  return res.json({
    success: true,
    message: 'Item dihapus dari keranjang.',
    data: cart,
  });
}));

// DELETE /api/v1/cart (clear all)
router.delete('/', authenticateToken, asyncHandler(async (req, res) => {
  await prisma.cartItem.deleteMany({
    where: { userId: req.user.id },
  });

  return res.json({
    success: true,
    message: 'Keranjang dikosongkan.',
    data: { items: [], total_items: 0, subtotal: 0 },
  });
}));

export default router;
