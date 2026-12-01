import { Router } from 'express';
import { prisma } from '../db/prisma.js';
import { authenticateToken } from '../middleware/auth.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = Router();

function formatNotification(n) {
  let metadata = null;
  try {
    metadata = n.metadata ? JSON.parse(n.metadata) : null;
  } catch {
    metadata = null;
  }

  return {
    id: n.id,
    title: n.title,
    message: n.message,
    type: n.type,
    is_read: n.isRead,
    metadata,
    created_at: n.createdAt,
  };
}

// GET /api/v1/notifications
router.get('/', authenticateToken, asyncHandler(async (req, res) => {
  const notifications = await prisma.notification.findMany({
    where: { userId: req.user.id },
    orderBy: { createdAt: 'desc' },
    take: 50,
  });

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return res.json({
    success: true,
    data: {
      unread_count: unreadCount,
      notifications: notifications.map(formatNotification),
    },
  });
}));

// PUT /api/v1/notifications/read-all
router.put('/read-all', authenticateToken, asyncHandler(async (req, res) => {
  await prisma.notification.updateMany({
    where: { userId: req.user.id, isRead: false },
    data: { isRead: true },
  });

  return res.json({
    success: true,
    message: 'Semua notifikasi ditandai sudah dibaca.',
  });
}));

// PUT /api/v1/notifications/:id/read
router.put('/:id/read', authenticateToken, asyncHandler(async (req, res) => {
  const notifId = Number(req.params.id);
  const existing = await prisma.notification.findUnique({ where: { id: notifId } });

  if (!existing || existing.userId !== req.user.id) {
    return res.status(404).json({
      success: false,
      message: 'Notifikasi tidak ditemukan.',
    });
  }

  const updated = await prisma.notification.update({
    where: { id: notifId },
    data: { isRead: true },
  });

  return res.json({
    success: true,
    message: 'Notifikasi ditandai sudah dibaca.',
    data: formatNotification(updated),
  });
}));

export default router;
