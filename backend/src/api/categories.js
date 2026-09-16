import { Router } from 'express';
import { prisma } from '../db/prisma.js';

const router = Router();

// GET /api/v1/categories
router.get('/', async (req, res) => {
  const categories = await prisma.category.findMany({
    include: {
      _count: {
        select: {
          products: { where: { isActive: true } },
        },
      },
    },
  });

  const result = categories.map((c) => ({
    id: c.id,
    name: c.name,
    slug: c.slug,
    description: c.description,
    icon_url: c.iconUrl,
    products_count: c._count.products,
  }));

  return res.json({
    success: true,
    data: result,
  });
});

export default router;
