import { Router } from 'express';
import { prisma } from '../db/prisma.js';
import { requireSeller } from '../middleware/auth.js';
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

// Helper to ensure seller has an active store
async function getOrCreateSellerStore(req) {
  if (req.store) return req.store;

  let store = await prisma.store.findUnique({
    where: { userId: req.user.id },
  });

  if (!store) {
    const slug = slugify(req.user.name || 'toko-saya') + `-${req.user.id}`;
    store = await prisma.store.create({
      data: {
        userId: req.user.id,
        name: `${req.user.name}'s Store`,
        slug,
        originCity: 'Jakarta Selatan',
        balance: 0.0,
        status: 'active',
      },
    });
  }

  req.store = store;
  return store;
}

// GET /api/v1/seller/profile
router.get('/profile', requireSeller, async (req, res) => {
  const store = await getOrCreateSellerStore(req);
  return res.json({
    success: true,
    data: {
      store,
      user: {
        id: req.user.id,
        name: req.user.name,
        email: req.user.email,
        phone_number: req.user.phoneNumber,
        avatar_url: req.user.avatarUrl,
        role: req.user.role,
      },
    },
  });
});

// PUT /api/v1/seller/profile
router.put('/profile', requireSeller, async (req, res) => {
  const store = await getOrCreateSellerStore(req);
  const { name, description, logo_url, banner_url, origin_city, address } = req.body;

  const updateData = {};
  if (name !== undefined) updateData.name = name;
  if (description !== undefined) updateData.description = description;
  if (logo_url !== undefined) updateData.logoUrl = logo_url;
  if (banner_url !== undefined) updateData.bannerUrl = banner_url;
  if (origin_city !== undefined) updateData.originCity = origin_city;
  if (address !== undefined) updateData.address = address;

  const updated = await prisma.store.update({
    where: { id: store.id },
    data: updateData,
  });

  return res.json({
    success: true,
    message: 'Profil toko berhasil diperbarui.',
    data: updated,
  });
});

// GET /api/v1/seller/dashboard
router.get('/dashboard', requireSeller, async (req, res) => {
  const store = await getOrCreateSellerStore(req);

  // Products stats
  const totalProducts = await prisma.product.count({
    where: { storeId: store.id, isActive: true },
  });

  const lowStockProducts = await prisma.product.count({
    where: { storeId: store.id, isActive: true, stock: { lte: 5 } },
  });

  // Orders stats for this store's products
  const storeOrders = await prisma.order.findMany({
    where: {
      items: {
        some: {
          product: { storeId: store.id },
        },
      },
    },
    include: { items: { include: { product: true } } },
    orderBy: { createdAt: 'desc' },
  });

  const pendingOrders = storeOrders.filter((o) => o.status === 'pending' || o.status === 'processing').length;
  const shippedOrders = storeOrders.filter((o) => o.status === 'shipped').length;
  const completedOrders = storeOrders.filter((o) => o.status === 'delivered' || o.status === 'completed');

  // Calculate gross sales of this store's items
  let totalRevenue = 0;
  for (const ord of completedOrders) {
    for (const it of ord.items) {
      if (it.product && it.product.storeId === store.id) {
        totalRevenue += it.subtotal;
      }
    }
  }

  return res.json({
    success: true,
    data: {
      store_name: store.name,
      store_slug: store.slug,
      balance: store.balance,
      total_revenue: totalRevenue,
      total_products: totalProducts,
      low_stock_products: lowStockProducts,
      orders_pending: pendingOrders,
      orders_shipped: shippedOrders,
      orders_completed: completedOrders.length,
      recent_orders: storeOrders.slice(0, 5).map(formatOrder),
    },
  });
});

// GET /api/v1/seller/products
router.get('/products', requireSeller, async (req, res) => {
  const store = await getOrCreateSellerStore(req);
  const { search, is_active } = req.query;

  const where = { storeId: store.id };
  if (is_active !== undefined) {
    where.isActive = is_active === 'true' || is_active === true;
  }
  if (search) {
    where.name = { contains: String(search), mode: 'insensitive' };
  }

  const products = await prisma.product.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    include: { category: true },
  });

  const formatted = products.map((p) => {
    let images = [];
    try {
      images = typeof p.images === 'string' ? JSON.parse(p.images) : p.images || [];
    } catch (e) {
      images = [];
    }

    return {
      id: p.id,
      store_id: p.storeId,
      name: p.name,
      slug: p.slug,
      description: p.description,
      price: p.price,
      stock: p.stock,
      weight_grams: p.weightGrams,
      images,
      category_id: p.categoryId,
      category_name: p.category ? p.category.name : null,
      is_active: p.isActive,
      created_at: p.createdAt,
    };
  });

  return res.json({
    success: true,
    data: formatted,
  });
});

// POST /api/v1/seller/products
router.post('/products', requireSeller, async (req, res) => {
  const store = await getOrCreateSellerStore(req);
  const data = req.body;

  if (!data.name || data.price === undefined) {
    return res.status(400).json({
      success: false,
      message: 'Nama dan harga produk wajib diisi.',
    });
  }

  let slug = data.slug || slugify(data.name);
  const existing = await prisma.product.findUnique({ where: { slug } });
  if (existing) {
    slug = `${slug}-${Math.floor(Date.now() / 1000)}`;
  }

  const images = Array.isArray(data.images) ? data.images : (data.images ? [data.images] : []);

  const product = await prisma.product.create({
    data: {
      storeId: store.id,
      categoryId: data.category_id || data.categoryId || null,
      name: data.name,
      slug,
      description: data.description || null,
      price: parseFloat(data.price),
      stock: parseInt(data.stock, 10) || 0,
      weightGrams: parseInt(data.weight_grams || data.weightGrams, 10) || 500,
      images: JSON.stringify(images),
      metadataInfo: JSON.stringify(data.metadata_info || data.metadataInfo || {}),
      isActive: data.is_active !== undefined ? data.is_active : true,
    },
    include: { category: true },
  });

  return res.status(201).json({
    success: true,
    message: 'Produk berhasil ditambahkan ke etalase toko.',
    data: product,
  });
});

// PUT /api/v1/seller/products/:id
router.put('/products/:id', requireSeller, async (req, res) => {
  const store = await getOrCreateSellerStore(req);
  const id = parseInt(req.params.id, 10);
  const data = req.body;

  const product = await prisma.product.findUnique({ where: { id } });
  if (!product) {
    return res.status(404).json({ success: false, message: 'Produk tidak ditemukan.' });
  }

  // Ensure store owns this product (or admin)
  if (product.storeId && product.storeId !== store.id && req.user.role !== 'admin') {
    return res.status(403).json({ success: false, message: 'Akses ditolak: Produk ini bukan milik toko Anda.' });
  }

  const updateData = {};
  if (data.name !== undefined) updateData.name = data.name;
  if (data.description !== undefined) updateData.description = data.description;
  if (data.price !== undefined) updateData.price = parseFloat(data.price);
  if (data.stock !== undefined) updateData.stock = parseInt(data.stock, 10);
  if (data.weight_grams !== undefined) updateData.weightGrams = parseInt(data.weight_grams, 10);
  if (data.category_id !== undefined) updateData.categoryId = data.category_id;
  if (data.images !== undefined) updateData.images = JSON.stringify(data.images);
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

// DELETE /api/v1/seller/products/:id
router.delete('/products/:id', requireSeller, async (req, res) => {
  const store = await getOrCreateSellerStore(req);
  const id = parseInt(req.params.id, 10);

  const product = await prisma.product.findUnique({ where: { id } });
  if (!product) {
    return res.status(404).json({ success: false, message: 'Produk tidak ditemukan.' });
  }

  if (product.storeId && product.storeId !== store.id && req.user.role !== 'admin') {
    return res.status(403).json({ success: false, message: 'Akses ditolak: Produk ini bukan milik toko Anda.' });
  }

  await prisma.product.update({
    where: { id },
    data: { isActive: false },
  });

  return res.json({
    success: true,
    message: 'Produk berhasil dinonaktifkan dari etalase.',
    data: { id },
  });
});

// GET /api/v1/seller/orders
router.get('/orders', requireSeller, async (req, res) => {
  const store = await getOrCreateSellerStore(req);
  const { status } = req.query;

  const where = {
    items: {
      some: {
        product: { storeId: store.id },
      },
    },
  };

  if (status && status !== 'all') {
    where.status = String(status);
  }

  const orders = await prisma.order.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    include: {
      items: { include: { product: true } },
      payment: true,
      user: {
        select: { id: true, name: true, email: true, phoneNumber: true },
      },
    },
  });

  const formatted = orders.map((ord) => {
    const base = formatOrder(ord);
    // Filter items to only this store's products
    base.store_items = ord.items
      .filter((it) => it.product && it.product.storeId === store.id)
      .map((it) => ({
        id: it.id,
        product_id: it.productId,
        product_name: it.productName,
        price: it.price,
        quantity: it.quantity,
        subtotal: it.subtotal,
      }));
    base.customer = ord.user;
    return base;
  });

  return res.json({
    success: true,
    data: formatted,
  });
});

// PUT /api/v1/seller/orders/:id/process
router.put('/orders/:id/process', requireSeller, async (req, res) => {
  const store = await getOrCreateSellerStore(req);
  const id = parseInt(req.params.id, 10);

  const order = await prisma.order.findUnique({
    where: { id },
    include: { items: { include: { product: true } }, payment: true },
  });

  if (!order) {
    return res.status(404).json({ success: false, message: 'Pesanan tidak ditemukan.' });
  }

  const updated = await prisma.order.update({
    where: { id },
    data: { status: 'processing' },
    include: { items: true, payment: true },
  });

  return res.json({
    success: true,
    message: 'Pesanan telah dikonfirmasi dan sedang diproses toko.',
    data: formatOrder(updated),
  });
});

// PUT /api/v1/seller/orders/:id/ship
router.put('/orders/:id/ship', requireSeller, async (req, res) => {
  const store = await getOrCreateSellerStore(req);
  const id = parseInt(req.params.id, 10);
  const { courier, tracking_number } = req.body;

  const order = await prisma.order.findUnique({
    where: { id },
    include: { items: { include: { product: true } }, payment: true },
  });

  if (!order) {
    return res.status(404).json({ success: false, message: 'Pesanan tidak ditemukan.' });
  }

  const courierInfo = tracking_number
    ? `${courier || order.courier || 'Kurir Standar'} [Resi: ${tracking_number}]`
    : (courier || order.courier);

  const updated = await prisma.order.update({
    where: { id },
    data: {
      status: 'shipped',
      courier: courierInfo,
    },
    include: { items: true, payment: true },
  });

  return res.json({
    success: true,
    message: 'Nomor resi berhasil diinput dan paket siap dijemput kurir.',
    data: formatOrder(updated),
  });
});

// POST /api/v1/seller/withdraw
router.post('/withdraw', requireSeller, async (req, res) => {
  const store = await getOrCreateSellerStore(req);
  const { amount, bank_name, account_number, account_holder } = req.body;
  const withdrawAmount = parseFloat(amount);

  if (!withdrawAmount || withdrawAmount <= 0) {
    return res.status(400).json({ success: false, message: 'Jumlah penarikan tidak valid.' });
  }

  if (withdrawAmount > store.balance) {
    return res.status(400).json({
      success: false,
      message: `Saldo tidak mencukupi. Saldo saat ini: Rp ${store.balance.toLocaleString('id-ID')}`,
    });
  }

  const updatedStore = await prisma.store.update({
    where: { id: store.id },
    data: { balance: { decrement: withdrawAmount } },
  });

  return res.json({
    success: true,
    message: `Penarikan saldo sebesar Rp ${withdrawAmount.toLocaleString('id-ID')} berhasil diajukan.`,
    data: {
      reference_id: `WD-${Date.now()}`,
      amount: withdrawAmount,
      bank: bank_name || 'BCA',
      account_number: account_number || '1234567890',
      remaining_balance: updatedStore.balance,
      status: 'success',
      timestamp: new Date(),
    },
  });
});

export default router;
