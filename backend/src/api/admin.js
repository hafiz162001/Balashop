import { Router } from 'express';
import { prisma } from '../db/prisma.js';
import { requireAdmin } from '../middleware/auth.js';
import { formatOrder } from './orders.js';

const router = Router();

function slugify(text) {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

// POST /api/v1/admin/products
router.post('/products', requireAdmin, async (req, res) => {
  const data = req.body;
  let slug = data.slug || slugify(data.name);

  const existing = await prisma.product.findUnique({ where: { slug } });
  if (existing) {
    slug = `${slug}-${Math.floor(Date.now() / 1000)}`;
  }

  const product = await prisma.product.create({
    data: {
      categoryId: data.category_id || data.categoryId || null,
      name: data.name,
      slug,
      description: data.description || null,
      price: parseFloat(data.price),
      stock: parseInt(data.stock, 10) || 0,
      weightGrams: parseInt(data.weight_grams || data.weightGrams, 10) || 500,
      images: JSON.stringify(data.images || []),
      metadataInfo: JSON.stringify(data.metadata_info || data.metadataInfo || {}),
      isActive: data.is_active !== undefined ? data.is_active : true,
    },
  });

  return res.status(201).json({
    success: true,
    message: 'Produk berhasil ditambahkan.',
    data: product,
  });
});

// PUT /api/v1/admin/products/:id
router.put('/products/:id', requireAdmin, async (req, res) => {
  const id = parseInt(req.params.id, 10);
  const data = req.body;

  const existing = await prisma.product.findUnique({ where: { id } });
  if (!existing) {
    return res.status(404).json({
      success: false,
      message: 'Produk tidak ditemukan.',
    });
  }

  const updateData = {};
  if (data.name !== undefined) updateData.name = data.name;
  if (data.slug !== undefined) updateData.slug = data.slug;
  if (data.description !== undefined) updateData.description = data.description;
  if (data.price !== undefined) updateData.price = parseFloat(data.price);
  if (data.stock !== undefined) updateData.stock = parseInt(data.stock, 10);
  if (data.weight_grams !== undefined) updateData.weightGrams = parseInt(data.weight_grams, 10);
  if (data.category_id !== undefined) updateData.categoryId = data.category_id;
  if (data.images !== undefined) updateData.images = JSON.stringify(data.images);
  if (data.metadata_info !== undefined) updateData.metadataInfo = JSON.stringify(data.metadata_info);
  if (data.is_active !== undefined) updateData.isActive = data.is_active;

  const updated = await prisma.product.update({
    where: { id },
    data: updateData,
  });

  return res.json({
    success: true,
    message: 'Produk berhasil diperbarui.',
    data: updated,
  });
});

// DELETE /api/v1/admin/products/:id
router.delete('/products/:id', requireAdmin, async (req, res) => {
  const id = parseInt(req.params.id, 10);
  const existing = await prisma.product.findUnique({ where: { id } });
  if (!existing) {
    return res.status(404).json({
      success: false,
      message: 'Produk tidak ditemukan.',
    });
  }

  await prisma.product.update({
    where: { id },
    data: { isActive: false },
  });

  return res.json({
    success: true,
    message: 'Produk berhasil dinonaktifkan.',
    data: { product_id: id },
  });
});

// GET /api/v1/admin/orders
router.get('/orders', requireAdmin, async (req, res) => {
  const orders = await prisma.order.findMany({
    orderBy: { createdAt: 'desc' },
    include: { items: true, payment: true },
  });

  return res.json({
    success: true,
    data: orders.map(formatOrder),
  });
});

// PUT /api/v1/admin/orders/:id/status
router.put('/orders/:id/status', requireAdmin, async (req, res) => {
  const id = parseInt(req.params.id, 10);
  const { status } = req.body;

  const existing = await prisma.order.findUnique({
    where: { id },
    include: { items: true, payment: true },
  });

  if (!existing) {
    return res.status(404).json({
      success: false,
      message: 'Pesanan tidak ditemukan.',
    });
  }

  const updated = await prisma.order.update({
    where: { id },
    data: { status },
    include: { items: true, payment: true },
  });

  return res.json({
    success: true,
    message: `Status pesanan berhasil diperbarui ke '${status}'.`,
    data: formatOrder(updated),
  });
});

export default router;
