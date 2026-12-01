import { Router } from 'express';
import { prisma } from '../db/prisma.js';
import { authenticateToken } from '../middleware/auth.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = Router();

function formatAddress(addr) {
  return {
    id: addr.id,
    user_id: addr.userId,
    label: addr.label,
    recipient_name: addr.recipientName,
    phone: addr.phone,
    address_line: addr.addressLine,
    city: addr.city,
    postal_code: addr.postalCode,
    is_default: addr.isDefault,
    created_at: addr.createdAt,
  };
}

// GET /api/v1/addresses
router.get('/', authenticateToken, asyncHandler(async (req, res) => {
  const addresses = await prisma.address.findMany({
    where: { userId: req.user.id },
    orderBy: [{ isDefault: 'desc' }, { createdAt: 'desc' }],
  });

  return res.json({
    success: true,
    data: addresses.map(formatAddress),
  });
}));

// POST /api/v1/addresses
router.post('/', authenticateToken, asyncHandler(async (req, res) => {
  const { label, recipient_name, phone, address_line, city, postal_code, is_default } = req.body || {};
  const errors = {};

  if (!recipient_name || !String(recipient_name).trim()) errors.recipient_name = ['Nama penerima wajib diisi.'];
  if (!phone || !String(phone).trim()) errors.phone = ['Nomor telepon wajib diisi.'];
  if (!address_line || !String(address_line).trim()) errors.address_line = ['Alamat lengkap wajib diisi.'];
  if (!city || !String(city).trim()) errors.city = ['Kota wajib diisi.'];
  if (!postal_code || !String(postal_code).trim()) errors.postal_code = ['Kode pos wajib diisi.'];

  if (Object.keys(errors).length > 0) {
    return res.status(422).json({
      success: false,
      message: 'Validasi data gagal.',
      errors,
    });
  }

  const created = await prisma.$transaction(async (tx) => {
    const existingCount = await tx.address.count({ where: { userId: req.user.id } });
    const shouldBeDefault = Boolean(is_default) || existingCount === 0;

    if (shouldBeDefault) {
      await tx.address.updateMany({
        where: { userId: req.user.id },
        data: { isDefault: false },
      });
    }

    return tx.address.create({
      data: {
        userId: req.user.id,
        label: label ? String(label).trim() : 'Rumah',
        recipientName: String(recipient_name).trim(),
        phone: String(phone).trim(),
        addressLine: String(address_line).trim(),
        city: String(city).trim(),
        postalCode: String(postal_code).trim(),
        isDefault: shouldBeDefault,
      },
    });
  });

  return res.status(201).json({
    success: true,
    message: 'Alamat berhasil ditambahkan.',
    data: formatAddress(created),
  });
}));

// PUT /api/v1/addresses/:id
router.put('/:id', authenticateToken, asyncHandler(async (req, res) => {
  const addressId = Number(req.params.id);
  const existing = await prisma.address.findUnique({ where: { id: addressId } });

  if (!existing || existing.userId !== req.user.id) {
    return res.status(404).json({
      success: false,
      message: 'Alamat tidak ditemukan.',
    });
  }

  const { label, recipient_name, phone, address_line, city, postal_code, is_default } = req.body || {};

  const updated = await prisma.$transaction(async (tx) => {
    if (is_default === true) {
      await tx.address.updateMany({
        where: { userId: req.user.id },
        data: { isDefault: false },
      });
    }

    return tx.address.update({
      where: { id: addressId },
      data: {
        ...(label !== undefined ? { label: String(label).trim() } : {}),
        ...(recipient_name !== undefined ? { recipientName: String(recipient_name).trim() } : {}),
        ...(phone !== undefined ? { phone: String(phone).trim() } : {}),
        ...(address_line !== undefined ? { addressLine: String(address_line).trim() } : {}),
        ...(city !== undefined ? { city: String(city).trim() } : {}),
        ...(postal_code !== undefined ? { postalCode: String(postal_code).trim() } : {}),
        ...(is_default !== undefined ? { isDefault: Boolean(is_default) } : {}),
      },
    });
  });

  return res.json({
    success: true,
    message: 'Alamat berhasil diperbarui.',
    data: formatAddress(updated),
  });
}));

// DELETE /api/v1/addresses/:id
router.delete('/:id', authenticateToken, asyncHandler(async (req, res) => {
  const addressId = Number(req.params.id);
  const existing = await prisma.address.findUnique({ where: { id: addressId } });

  if (!existing || existing.userId !== req.user.id) {
    return res.status(404).json({
      success: false,
      message: 'Alamat tidak ditemukan.',
    });
  }

  await prisma.address.delete({ where: { id: addressId } });

  return res.json({
    success: true,
    message: 'Alamat berhasil dihapus.',
  });
}));

export default router;
