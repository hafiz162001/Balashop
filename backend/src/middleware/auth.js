import { verifyAccessToken } from '../core/security.js';
import { prisma } from '../db/prisma.js';

export async function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Token autentikasi tidak ditemukan.',
    });
  }

  const decoded = verifyAccessToken(token);
  if (!decoded || !decoded.sub) {
    return res.status(401).json({
      success: false,
      message: 'Token tidak valid atau telah kedaluwarsa.',
    });
  }

  try {
    const user = await prisma.user.findUnique({
      where: { id: Number(decoded.sub) },
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Pengguna tidak ditemukan.',
      });
    }

    req.user = user;
    next();
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan saat memverifikasi pengguna.',
    });
  }
}

export function requireAdmin(req, res, next) {
  authenticateToken(req, res, () => {
    if (req.user && req.user.role === 'admin') {
      next();
    } else {
      res.status(403).json({
        success: false,
        message: 'Akses ditolak: Memerlukan hak akses Administrator.',
      });
    }
  });
}

export function requireSeller(req, res, next) {
  authenticateToken(req, res, async () => {
    if (req.user && (req.user.role === 'seller' || req.user.role === 'admin')) {
      try {
        // Attach store if exists
        const store = await prisma.store.findUnique({
          where: { userId: req.user.id },
        });
        req.store = store;
        next();
      } catch (err) {
        next();
      }
    } else {
      res.status(403).json({
        success: false,
        message: 'Akses ditolak: Memerlukan akun Mitra Penjual (Seller).',
      });
    }
  });
}

