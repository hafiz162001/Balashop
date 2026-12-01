import { Router } from 'express';
import { prisma } from '../db/prisma.js';
import { authenticateToken } from '../middleware/auth.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = Router();

function formatProduct(p) {
  let images = [];
  try {
    images = typeof p.images === 'string' ? JSON.parse(p.images) : p.images || [];
  } catch (e) {
    images = [];
  }

  let metadataInfo = {};
  try {
    metadataInfo = typeof p.metadataInfo === 'string' ? JSON.parse(p.metadataInfo) : p.metadataInfo || {};
  } catch (e) {
    metadataInfo = {};
  }

  const reviews = Array.isArray(p.reviews) ? p.reviews : [];
  const reviewsCount = reviews.length;
  const rating =
    reviewsCount > 0
      ? Number((reviews.reduce((sum, r) => sum + r.rating, 0) / reviewsCount).toFixed(1))
      : 0;

  return {
    id: p.id,
    category_id: p.categoryId,
    name: p.name,
    slug: p.slug,
    description: p.description,
    price: p.price,
    stock: p.stock,
    weight_grams: p.weightGrams,
    images,
    metadata_info: metadataInfo,
    rating,
    reviews_count: reviewsCount,
    is_active: p.isActive,
    created_at: p.createdAt,
    category: p.category
      ? {
          id: p.category.id,
          name: p.category.name,
          slug: p.category.slug,
          description: p.category.description,
          icon_url: p.category.iconUrl,
        }
      : null,
  };
}

async function findActiveProductByIdOrSlug(idOrSlug) {
  const numId = Number(idOrSlug);
  if (Number.isInteger(numId) && numId > 0 && String(numId) === String(idOrSlug)) {
    return prisma.product.findFirst({ where: { id: numId, isActive: true } });
  }
  return prisma.product.findFirst({ where: { slug: idOrSlug, isActive: true } });
}

// GET /api/v1/products
router.get('/', asyncHandler(async (req, res) => {
  const { search, category, min_price, max_price, sort_by = 'latest', page = '1', per_page = '12' } = req.query;

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const perPageNum = Math.max(1, Math.min(100, parseInt(per_page, 10) || 12));

  const where = { isActive: true };

  if (search && search.trim()) {
    const q = search.trim();
    where.OR = [
      { name: { contains: q, mode: 'insensitive' } },
      { description: { contains: q, mode: 'insensitive' } },
    ];
  }

  if (category && category.trim()) {
    const cat = await prisma.category.findUnique({ where: { slug: category.trim() } });
    if (cat) {
      where.categoryId = cat.id;
    } else {
      return res.json({
        success: true,
        data: {
          current_page: pageNum,
          per_page: perPageNum,
          total: 0,
          last_page: 1,
          data: [],
        },
      });
    }
  }

  const parsedMinPrice = min_price !== undefined && min_price !== '' ? parseFloat(min_price) : NaN;
  if (!Number.isNaN(parsedMinPrice)) {
    where.price = { ...(where.price || {}), gte: parsedMinPrice };
  }
  const parsedMaxPrice = max_price !== undefined && max_price !== '' ? parseFloat(max_price) : NaN;
  if (!Number.isNaN(parsedMaxPrice)) {
    where.price = { ...(where.price || {}), lte: parsedMaxPrice };
  }

  let orderBy = { createdAt: 'desc' };
  if (sort_by === 'price_asc') {
    orderBy = { price: 'asc' };
  } else if (sort_by === 'price_desc') {
    orderBy = { price: 'desc' };
  } else if (sort_by === 'name') {
    orderBy = { name: 'asc' };
  }

  const total = await prisma.product.count({ where });
  const lastPage = Math.max(1, Math.ceil(total / perPageNum));
  const offset = (pageNum - 1) * perPageNum;

  const products = await prisma.product.findMany({
    where,
    orderBy,
    skip: offset,
    take: perPageNum,
    include: {
      category: true,
      reviews: { select: { rating: true } },
    },
  });

  return res.json({
    success: true,
    data: {
      current_page: pageNum,
      per_page: perPageNum,
      total,
      last_page: lastPage,
      data: products.map(formatProduct),
    },
  });
}));

// GET /api/v1/products/:id/reviews
router.get('/:id/reviews', asyncHandler(async (req, res) => {
  const product = await findActiveProductByIdOrSlug(req.params.id);
  if (!product) {
    return res.status(404).json({
      success: false,
      message: 'Produk tidak ditemukan.',
    });
  }

  const reviews = await prisma.review.findMany({
    where: { productId: product.id },
    orderBy: { createdAt: 'desc' },
    include: {
      user: { select: { id: true, name: true, avatarUrl: true } },
    },
  });

  const reviewsCount = reviews.length;
  const rating =
    reviewsCount > 0
      ? Number((reviews.reduce((sum, r) => sum + r.rating, 0) / reviewsCount).toFixed(1))
      : 0;

  return res.json({
    success: true,
    data: {
      product_id: product.id,
      rating,
      reviews_count: reviewsCount,
      reviews: reviews.map((r) => ({
        id: r.id,
        product_id: r.productId,
        user_id: r.userId,
        user_name: r.user?.name || 'Pengguna',
        user_avatar: r.user?.avatarUrl || null,
        rating: r.rating,
        comment: r.comment,
        created_at: r.createdAt,
      })),
    },
  });
}));

// POST /api/v1/products/:id/reviews
router.post('/:id/reviews', authenticateToken, asyncHandler(async (req, res) => {
  const product = await findActiveProductByIdOrSlug(req.params.id);
  if (!product) {
    return res.status(404).json({
      success: false,
      message: 'Produk tidak ditemukan.',
    });
  }

  const { rating, comment } = req.body || {};
  const numericRating = Number(rating);
  if (!Number.isInteger(numericRating) || numericRating < 1 || numericRating > 5) {
    return res.status(422).json({
      success: false,
      message: 'Validasi data gagal.',
      errors: { rating: ['Rating harus berupa bilangan bulat antara 1 sampai 5.'] },
    });
  }

  const review = await prisma.review.create({
    data: {
      productId: product.id,
      userId: req.user.id,
      rating: numericRating,
      comment: comment ? String(comment).trim() : null,
    },
    include: {
      user: { select: { id: true, name: true, avatarUrl: true } },
    },
  });

  return res.status(201).json({
    success: true,
    message: 'Ulasan berhasil ditambahkan.',
    data: {
      id: review.id,
      product_id: review.productId,
      user_id: review.userId,
      user_name: review.user?.name || req.user.name,
      user_avatar: review.user?.avatarUrl || req.user.avatarUrl || null,
      rating: review.rating,
      comment: review.comment,
      created_at: review.createdAt,
    },
  });
}));

// GET /api/v1/products/:slug
router.get('/:slug', asyncHandler(async (req, res) => {
  const { slug } = req.params;
  const product = await prisma.product.findFirst({
    where: { slug, isActive: true },
    include: {
      category: true,
      reviews: { select: { rating: true } },
    },
  });

  if (!product) {
    return res.status(404).json({
      success: false,
      message: 'Produk tidak ditemukan.',
    });
  }

  return res.json({
    success: true,
    data: formatProduct(product),
  });
}));

export default router;
