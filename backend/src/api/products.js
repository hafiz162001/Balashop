import { Router } from 'express';
import { prisma } from '../db/prisma.js';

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

// GET /api/v1/products
router.get('/', async (req, res) => {
  const { search, category, min_price, max_price, sort_by = 'latest', page = '1', per_page = '12' } = req.query;

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const perPageNum = Math.max(1, Math.min(100, parseInt(per_page, 10) || 12));

  const where = { isActive: true };

  if (search && search.trim()) {
    const q = search.trim();
    where.OR = [
      { name: { contains: q } },
      { description: { contains: q } },
    ];
  }

  if (category && category.trim()) {
    const cat = await prisma.category.findUnique({ where: { slug: category.trim() } });
    if (cat) {
      where.categoryId = cat.id;
    } else {
      // Category not found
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

  if (min_price !== undefined) {
    where.price = { ...(where.price || {}), gte: parseFloat(min_price) };
  }
  if (max_price !== undefined) {
    where.price = { ...(where.price || {}), lte: parseFloat(max_price) };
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
    include: { category: true },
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
});

// GET /api/v1/products/:slug
router.get('/:slug', async (req, res) => {
  const { slug } = req.params;
  const product = await prisma.product.findFirst({
    where: { slug, isActive: true },
    include: { category: true },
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
});

export default router;
