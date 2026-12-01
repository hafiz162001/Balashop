import { Router } from 'express';
import { prisma } from '../db/prisma.js';
import { hashPassword, verifyPassword, createAccessToken } from '../core/security.js';
import { authenticateToken } from '../middleware/auth.js';

const router = Router();

// POST /api/v1/auth/register
router.post('/register', async (req, res) => {
  const { name, email, password, phone_number, avatar_url } = req.body;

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
      avatarUrl: avatar_url || null,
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
        avatar_url: user.avatarUrl,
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
  const { email, password } = req.body || {};

  if (!email || !password) {
    return res.status(422).json({
      success: false,
      message: 'Validasi data gagal.',
      errors: {
        email: !email ? ['Email wajib diisi.'] : [],
        password: !password ? ['Password wajib diisi.'] : [],
      },
    });
  }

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
        avatar_url: user.avatarUrl,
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
      avatar_url: user.avatarUrl,
      role: user.role,
      created_at: user.createdAt,
    },
  });
});

// PUT /api/v1/auth/profile
router.put('/profile', authenticateToken, async (req, res) => {
  try {
    const { name, phone_number, avatar_url } = req.body || {};
    const updateData = {};
    if (name !== undefined) {
      const trimmedName = String(name).trim();
      if (!trimmedName) {
        return res.status(422).json({
          success: false,
          message: 'Validasi data gagal.',
          errors: { name: ['Nama tidak boleh kosong.'] },
        });
      }
      updateData.name = trimmedName;
    }
    if (phone_number !== undefined) updateData.phoneNumber = phone_number;
    if (avatar_url !== undefined) updateData.avatarUrl = avatar_url;

    const updatedUser = await prisma.user.update({
      where: { id: req.user.id },
      data: updateData,
    });

    return res.json({
      success: true,
      message: 'Profil berhasil diperbarui.',
      data: {
        id: updatedUser.id,
        name: updatedUser.name,
        email: updatedUser.email,
        phone_number: updatedUser.phoneNumber,
        avatar_url: updatedUser.avatarUrl,
        role: updatedUser.role,
        created_at: updatedUser.createdAt,
      },
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: 'Gagal memperbarui profil: ' + err.message,
    });
  }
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
