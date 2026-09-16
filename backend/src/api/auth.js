import { Router } from 'express';
import { prisma } from '../db/prisma.js';
import { hashPassword, verifyPassword, createAccessToken } from '../core/security.js';
import { authenticateToken } from '../middleware/auth.js';

const router = Router();

// POST /api/v1/auth/register
router.post('/register', async (req, res) => {
  const { name, email, password, phone_number } = req.body;

  if (!email || !password || !name) {
    return res.status(422).json({
      success: false,
      message: 'Validasi data gagal.',
      errors: {
        email: !email ? ['Email wajib diisi.'] : [],
        password: !password ? ['Password wajib diisi.'] : [],
        name: !name ? ['Nama wajib diisi.'] : [],
      },
    });
  }

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return res.status(422).json({
      success: false,
      message: 'Validasi data gagal.',
      errors: { email: ['Email sudah terdaftar.'] },
    });
  }

  const user = await prisma.user.create({
    data: {
      name,
      email,
      phoneNumber: phone_number || null,
      role: 'customer',
      passwordHash: hashPassword(password),
    },
  });

  const token = createAccessToken(user.id);
  return res.status(201).json({
    success: true,
    message: 'Registrasi berhasil.',
    data: {
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone_number: user.phoneNumber,
        role: user.role,
        created_at: user.createdAt,
      },
      token,
      token_type: 'Bearer',
    },
  });
});

// POST /api/v1/auth/login
router.post('/login', async (req, res) => {
  const { email, password } = req.body;

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || !verifyPassword(password, user.passwordHash)) {
    return res.status(401).json({
      success: false,
      message: 'Kredensial email atau kata sandi tidak valid.',
    });
  }

  const token = createAccessToken(user.id);
  return res.json({
    success: true,
    message: 'Login berhasil.',
    data: {
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone_number: user.phoneNumber,
        role: user.role,
        created_at: user.createdAt,
      },
      token,
      token_type: 'Bearer',
    },
  });
});

// GET /api/v1/auth/me
router.get('/me', authenticateToken, (req, res) => {
  const user = req.user;
  return res.json({
    success: true,
    data: {
      id: user.id,
      name: user.name,
      email: user.email,
      phone_number: user.phoneNumber,
      role: user.role,
      created_at: user.createdAt,
    },
  });
});

// POST /api/v1/auth/logout
router.post('/logout', authenticateToken, (req, res) => {
  return res.json({
    success: true,
    message: 'Berhasil logout.',
    data: { user_id: req.user.id },
  });
});

export default router;
