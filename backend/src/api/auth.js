import { Router } from 'express';
import multer from 'multer';
import jwt from 'jsonwebtoken';
import { prisma } from '../db/prisma.js';
import { hashPassword, verifyPassword, createAccessToken } from '../core/security.js';
import { authenticateToken } from '../middleware/auth.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 2 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype && file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      const err = new Error('File harus berupa gambar (JPG, PNG, WEBP, GIF).');
      err.status = 422;
      cb(err);
    }
  },
});

function formatUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    phone_number: user.phoneNumber,
    avatar_url: user.avatarUrl,
    role: user.role,
    created_at: user.createdAt,
  };
}

function isValidHttpUrl(value) {
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

// POST /api/v1/auth/register
router.post('/register', asyncHandler(async (req, res) => {
  const { name, email, password, phone_number, avatar_url } = req.body || {};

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
      name: String(name).trim(),
      email: String(email).trim(),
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
      user: formatUser(user),
      token,
      token_type: 'Bearer',
    },
  });
}));

// POST /api/v1/auth/login
router.post('/login', asyncHandler(async (req, res) => {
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

  const user = await prisma.user.findUnique({ where: { email: String(email).trim() } });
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
      user: formatUser(user),
      token,
      token_type: 'Bearer',
    },
  });
}));

// GET /api/v1/auth/me
router.get('/me', authenticateToken, (req, res) => {
  return res.json({
    success: true,
    data: formatUser(req.user),
  });
});

// PUT /api/v1/auth/profile
router.put('/profile', authenticateToken, asyncHandler(async (req, res) => {
  const { name, phone_number, avatar_url } = req.body || {};
  const errors = {};
  const updateData = {};

  if (name !== undefined) {
    const trimmedName = typeof name === 'string' ? name.trim() : '';
    if (trimmedName.length < 2) {
      errors.name = ['Nama minimal 2 karakter.'];
    } else {
      updateData.name = trimmedName;
    }
  }

  if (phone_number !== undefined) {
    if (phone_number === null || phone_number === '') {
      updateData.phoneNumber = null;
    } else {
      const normalizedPhone = String(phone_number).replace(/[\s-]/g, '');
      if (!/^\+?[0-9]{8,15}$/.test(normalizedPhone)) {
        errors.phone_number = ['Format nomor telepon tidak valid (8-15 digit angka).'];
      } else {
        updateData.phoneNumber = normalizedPhone;
      }
    }
  }

  if (avatar_url !== undefined) {
    if (avatar_url === null || avatar_url === '') {
      updateData.avatarUrl = null;
    } else {
      const avatarStr = String(avatar_url).trim();
      if (!isValidHttpUrl(avatarStr) && !avatarStr.startsWith('data:image/')) {
        errors.avatar_url = ['URL avatar harus berupa tautan http:// atau https:// yang valid.'];
      } else {
        updateData.avatarUrl = avatarStr;
      }
    }
  }

  if (Object.keys(errors).length > 0) {
    return res.status(422).json({
      success: false,
      message: 'Validasi data gagal.',
      errors,
    });
  }

  const updatedUser = await prisma.user.update({
    where: { id: req.user.id },
    data: updateData,
  });

  return res.json({
    success: true,
    message: 'Profil berhasil diperbarui.',
    data: formatUser(updatedUser),
  });
}));

// POST /api/v1/auth/avatar
router.post('/avatar', authenticateToken, upload.any(), asyncHandler(async (req, res) => {
  const file = (req.files && req.files[0]) || req.file;
  if (!file) {
    return res.status(422).json({
      success: false,
      message: 'Validasi data gagal.',
      errors: { avatar: ['File gambar wajib diunggah (maksimal 2MB).'] },
    });
  }

  const dataUri = `data:${file.mimetype};base64,${file.buffer.toString('base64')}`;
  const updatedUser = await prisma.user.update({
    where: { id: req.user.id },
    data: { avatarUrl: dataUri },
  });

  return res.json({
    success: true,
    message: 'Foto profil berhasil diunggah.',
    data: {
      avatar_url: updatedUser.avatarUrl,
      user: formatUser(updatedUser),
    },
  });
}));

// PUT /api/v1/auth/password
router.put('/password', authenticateToken, asyncHandler(async (req, res) => {
  const { current_password, new_password, new_password_confirmation } = req.body || {};
  const errors = {};

  if (!current_password) {
    errors.current_password = ['Kata sandi saat ini wajib diisi.'];
  }
  if (!new_password || String(new_password).length < 6) {
    errors.new_password = ['Kata sandi baru minimal 6 karakter.'];
  }
  if (new_password_confirmation !== undefined && new_password !== new_password_confirmation) {
    errors.new_password_confirmation = ['Konfirmasi kata sandi baru tidak cocok.'];
  }

  if (Object.keys(errors).length > 0) {
    return res.status(422).json({
      success: false,
      message: 'Validasi data gagal.',
      errors,
    });
  }

  if (!verifyPassword(current_password, req.user.passwordHash)) {
    return res.status(422).json({
      success: false,
      message: 'Validasi data gagal.',
      errors: { current_password: ['Kata sandi saat ini tidak sesuai.'] },
    });
  }

  await prisma.user.update({
    where: { id: req.user.id },
    data: { passwordHash: hashPassword(new_password) },
  });

  return res.json({
    success: true,
    message: 'Kata sandi berhasil diperbarui.',
  });
}));

// POST /api/v1/auth/forgot-password
router.post('/forgot-password', asyncHandler(async (req, res) => {
  const { email } = req.body || {};
  if (!email || !String(email).includes('@')) {
    return res.status(422).json({
      success: false,
      message: 'Validasi data gagal.',
      errors: { email: ['Email yang valid wajib diisi.'] },
    });
  }

  const user = await prisma.user.findUnique({ where: { email: String(email).trim() } });
  const resetToken = user
    ? jwt.sign(
        { sub: user.id, purpose: 'password_reset' },
        process.env.JWT_SECRET || 'super-secret-jwt-key-2026',
        { expiresIn: '15m' }
      )
    : null;

  return res.json({
    success: true,
    message: 'Jika email terdaftar, instruksi reset kata sandi telah dikirim.',
    data: {
      email: String(email).trim(),
      ...(process.env.NODE_ENV !== 'production' && resetToken ? { reset_token: resetToken } : {}),
    },
  });
}));

// POST /api/v1/auth/logout
router.post('/logout', authenticateToken, (req, res) => {
  return res.json({
    success: true,
    message: 'Berhasil logout.',
    data: { user_id: req.user.id },
  });
});

export default router;
