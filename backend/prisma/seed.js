import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

function hashPassword(password) {
  const salt = bcrypt.genSaltSync(10);
  return bcrypt.hashSync(password, salt);
}

export async function seedDatabase() {
  console.log('[Seed] Seeding database...');

  // 1. Users
  let admin = await prisma.user.findUnique({ where: { email: 'admin@ecommerce.com' } });
  if (!admin) {
    admin = await prisma.user.create({
      data: {
        name: 'Store Administrator',
        email: 'admin@ecommerce.com',
        phoneNumber: '081299998888',
        avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200',
        role: 'admin',
        passwordHash: hashPassword('password123'),
      },
    });
    console.log('[Seed] Created Admin user');
  } else if (!admin.avatarUrl) {
    await prisma.user.update({
      where: { id: admin.id },
      data: { avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200' },
    });
  }

  let customer = await prisma.user.findUnique({ where: { email: 'customer@ecommerce.com' } });
  if (!customer) {
    customer = await prisma.user.create({
      data: {
        name: 'Budi Santoso',
        email: 'customer@ecommerce.com',
        phoneNumber: '081234567890',
        avatarUrl: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200',
        role: 'customer',
        passwordHash: hashPassword('password123'),
      },
    });
    console.log('[Seed] Created Customer Budi Santoso');
  } else if (!customer.avatarUrl) {
    await prisma.user.update({
      where: { id: customer.id },
      data: { avatarUrl: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200' },
    });
  }

  // Seller User & Store
  let sellerUser = await prisma.user.findUnique({ where: { email: 'seller@ecommerce.com' } });
  if (!sellerUser) {
    sellerUser = await prisma.user.create({
      data: {
        name: 'Rian Hendrawan (Seller)',
        email: 'seller@ecommerce.com',
        phoneNumber: '081388776655',
        avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200',
        role: 'seller',
        passwordHash: hashPassword('password123'),
      },
    });
    console.log('[Seed] Created Seller User: Rian Hendrawan');
  }

  let techStore = await prisma.store.findUnique({ where: { slug: 'tech-official-store' } });
  if (!techStore) {
    techStore = await prisma.store.create({
      data: {
        userId: sellerUser.id,
        name: 'Tech Official Store',
        slug: 'tech-official-store',
        description: 'Pusat periferal gaming, komputer, dan perangkat audio original bergaransi resmi.',
        logoUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=200',
        bannerUrl: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=1200',
        originCity: 'Jakarta Selatan',
        address: 'Jl. Sudirman No. 45, Jakarta Selatan',
        balance: 2450000.0,
        status: 'active',
      },
    });
    console.log('[Seed] Created Store: Tech Official Store');
  }

  // 2. Categories
  const categoriesData = [
    {
      name: 'Elektronik & Gadget',
      slug: 'elektronik-gadget',
      description: 'Perangkat komputer, gaming peripheral, dan gadget masa kini.',
      iconUrl: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=100',
    },
    {
      name: 'Fashion Pria & Wanita',
      slug: 'fashion-pria-wanita',
      description: 'Koleksi pakaian kasual modern dan streetwear.',
      iconUrl: 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=100',
    },
    {
      name: 'Audio & Aksesoris',
      slug: 'audio-accessories',
      description: 'Headphone, TWS, dan pelengkap setup meja.',
      iconUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=100',
    },
  ];

  const categoryMap = {};
  for (const cat of categoriesData) {
    let existing = await prisma.category.findUnique({ where: { slug: cat.slug } });
    if (!existing) {
      existing = await prisma.category.create({ data: cat });
    }
    categoryMap[cat.slug] = existing;
  }
  console.log('[Seed] Categories verified');

  // 3. Products
  const productsData = [
    {
      categoryId: categoryMap['elektronik-gadget'].id,
      name: 'Mechanical Keyboard Wireless RGB Tri-Mode',
      slug: 'mechanical-keyboard-wireless-rgb',
      description: 'Keyboard mekanikal 75% dengan konektivitas Bluetooth 5.0, 2.4GHz Dongle, dan Type-C. Switch Linear Red yang empuk dan hening.',
      price: 850000.0,
      stock: 20,
      weightGrams: 850,
      images: JSON.stringify(['https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=800']),
      metadataInfo: JSON.stringify({ switch: 'Red Linear', layout: '75%' }),
      isActive: true,
    },
    {
      categoryId: categoryMap['elektronik-gadget'].id,
      name: 'Mouse Gaming Ultralight Wireless 26K DPI',
      slug: 'mouse-gaming-ultralight-wireless',
      description: 'Bobot hanya 49 gram dengan sensor flagship PAW3395 dan polling rate hingga 4000Hz.',
      price: 450000.0,
      stock: 35,
      weightGrams: 300,
      images: JSON.stringify(['https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=800']),
      metadataInfo: JSON.stringify({ weight: '49g', sensor: 'PAW3395' }),
      isActive: true,
    },
    {
      categoryId: categoryMap['audio-accessories'].id,
      name: 'Headphone Wireless Active Noise Cancelling',
      slug: 'headphone-wireless-anc',
      description: 'Peredam bising aktif hingga 42dB dengan daya tahan baterai 60 jam pemakaian non-stop.',
      price: 1250000.0,
      stock: 12,
      weightGrams: 600,
      images: JSON.stringify(['https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800']),
      metadataInfo: JSON.stringify({ anc: 'True ANC', battery: '60h' }),
      isActive: true,
    },
    {
      categoryId: categoryMap['fashion-pria-wanita'].id,
      name: 'T-Shirt Oversized Heavyweight Cotton 24s',
      slug: 't-shirt-oversized-heavyweight',
      description: 'Kaos polos model oversized streetwear dengan bahan katun combed 24s premium tebal dan adem.',
      price: 135000.0,
      stock: 50,
      weightGrams: 250,
      images: JSON.stringify(['https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=800']),
      metadataInfo: JSON.stringify({ material: 'Cotton Combed 24s', fit: 'Oversized' }),
      isActive: true,
    },
  ];

  for (const prod of productsData) {
    const existing = await prisma.product.findUnique({ where: { slug: prod.slug } });
    if (!existing) {
      await prisma.product.create({ data: { ...prod, storeId: techStore.id } });
    } else if (!existing.storeId) {
      await prisma.product.update({
        where: { id: existing.id },
        data: { storeId: techStore.id },
      });
    }
  }
  console.log('[Seed] Products verified & linked to Tech Official Store');

  // 4. Vouchers (upsert / refresh active window so demo vouchers stay valid)
  const validFrom = new Date(Date.now() - 24 * 60 * 60 * 1000);
  const validUntil = new Date(Date.now() + 90 * 24 * 60 * 60 * 1000);
  const vouchersData = [
    {
      code: 'FLASHDEAL',
      discountType: 'percentage',
      value: 20.0,
      minSpend: 100000.0,
      maxDiscount: 50000.0,
      quota: 100,
      usedCount: 0,
      validFrom,
      validUntil,
      isActive: true,
    },
    {
      code: 'HEMAT50RB',
      discountType: 'fixed',
      value: 50000.0,
      minSpend: 200000.0,
      maxDiscount: 50000.0,
      quota: 50,
      usedCount: 0,
      validFrom,
      validUntil,
      isActive: true,
    },
  ];

  for (const v of vouchersData) {
    const existing = await prisma.voucher.findUnique({ where: { code: v.code } });
    if (!existing) {
      await prisma.voucher.create({ data: v });
    } else {
      await prisma.voucher.update({
        where: { id: existing.id },
        data: { validFrom, validUntil, isActive: true },
      });
    }
  }
  console.log('[Seed] Vouchers verified & refreshed');

  // 5. Deactivate leftover automated test products if any
  await prisma.product.updateMany({
    where: {
      OR: [
        { name: { startsWith: 'Headset Wireless RGB Test-' } },
        { slug: { contains: 'test-' } },
      ],
    },
    data: { isActive: false },
  });

  // 6. Seed initial product reviews so rating & reviews_count are populated
  const seededProducts = await prisma.product.findMany({
    where: { slug: { in: productsData.map((p) => p.slug) } },
    include: { _count: { select: { reviews: true } } },
  });
  for (const prod of seededProducts) {
    if (prod._count.reviews === 0) {
      await prisma.review.createMany({
        data: [
          {
            productId: prod.id,
            userId: customer.id,
            rating: 5,
            comment: 'Produk original, pengiriman cepat, dan kualitas sangat memuaskan!',
          },
          {
            productId: prod.id,
            userId: admin.id,
            rating: 5,
            comment: 'Sesuai deskripsi dan berfungsi dengan sangat baik.',
          },
        ],
      });
    }
  }

  // 7. Seed default address, welcome notification, and demo BalaPay wallet for customer
  const addrCount = await prisma.address.count({ where: { userId: customer.id } });
  if (addrCount === 0) {
    await prisma.address.create({
      data: {
        userId: customer.id,
        label: 'Rumah',
        recipientName: customer.name,
        phone: customer.phoneNumber || '081234567890',
        addressLine: 'Jl. Jenderal Sudirman Kav. 52-53',
        city: 'Jakarta Selatan',
        postalCode: '12190',
        isDefault: true,
      },
    });
  }

  const notifCount = await prisma.notification.count({ where: { userId: customer.id } });
  if (notifCount === 0) {
    await prisma.notification.create({
      data: {
        userId: customer.id,
        title: 'Selamat Datang di Balashop!',
        message: 'Gunakan kode voucher FLASHDEAL untuk mendapatkan diskon 20% hingga Rp50.000.',
        type: 'promo',
      },
    });
  }

  const existingWallet = await prisma.wallet.findUnique({ where: { userId: customer.id } });
  if (!existingWallet) {
    await prisma.wallet.create({
      data: {
        userId: customer.id,
        balance: 2500000.0,
        coins: 500,
      },
    });
  }
}

if (process.argv[1] && process.argv[1].includes('seed.js')) {
  seedDatabase()
    .then(async () => {
      await prisma.$disconnect();
      console.log('[Seed] Database seeding completed successfully.');
    })
    .catch(async (e) => {
      console.error('[Seed Error]', e);
      await prisma.$disconnect();
      process.exit(1);
    });
}
