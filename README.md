# 🛍️ E-Commerce Combo — High-Performance Decoupled E-Commerce Engine

[![Node.js](https://img.shields.io/badge/Node.js-20+-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)](https://nodejs.org)
[![Express.js](https://img.shields.io/badge/Express.js-4.21+-000000?style=for-the-badge&logo=express&logoColor=white)](https://expressjs.com)
[![Prisma ORM](https://img.shields.io/badge/Prisma-ORM%205.22-2D3748?style=for-the-badge&logo=prisma&logoColor=white)](https://www.prisma.io)
[![Datadog APM](https://img.shields.io/badge/Datadog-APM%20Tracing-632CA6?style=for-the-badge&logo=datadog&logoColor=white)](https://www.datadoghq.com/)
[![Midtrans](https://img.shields.io/badge/Midtrans-Snap%20%26%20Webhook-00828A?style=for-the-badge&logoColor=white)](https://midtrans.com)
[![Playwright](https://img.shields.io/badge/Playwright-E2E%20Tested-2EAD33?style=for-the-badge&logo=playwright&logoColor=white)](https://playwright.dev/)

> **High-Performance Decoupled E-Commerce Backend** dibangun menggunakan **JavaScript / Node.js (Express)** dan **Prisma ORM**, dirancang khusus untuk menangani skenario beban tinggi (*Flash Sale*), transaksi database atomik anti-*race condition* (`prisma.$transaction`), observabilitas realtime dengan **Datadog APM** (`dd-trace`), integrasi payment gateway Midtrans berstandar SHA-512, serta pengujian otomatis E2E Playwright.

---

## 📑 Daftar Isi

- [Arsitektur Sistem](#-arsitektur-sistem)
- [Fitur Utama Enterprise](#-fitur-utama-enterprise)
- [Struktur Repositori](#-struktur-repositori)
- [Panduan Memulai Cepat (Quick Start)](#-panduan-memulai-cepat-quick-start)
- [Kredensial Default (Seeder)](#-kredensial-default-seeder)
- [Dokumentasi RESTful API (v1)](#-dokumentasi-restful-api-v1)
- [Integrasi Datadog APM](#-integrasi-datadog-apm)
- [Pengujian Kualitas & QA (Playwright)](#-pengujian-kualitas--qa-playwright)
- [Panduan Integrasi Frontend](#-panduan-integrasi-frontend)

---

## 🏗️ Arsitektur Sistem

Sistem mengadopsi arsitektur *decoupled* yang memisahkan layer presentasi (Next.js / SPA / Mobile) dengan backend REST API:

```mermaid
flowchart TD
    subgraph Client ["Client Layer"]
        Frontend["Next.js / React / Mobile App"]
        Playwright["Playwright E2E Tests"]
        BrowserDemo["Interactive Demo (/demo.html)"]
    end

    subgraph AppServer ["Core Backend (Node.js Express)"]
        Tracer["Datadog APM (dd-trace)"]
        Router["REST API v1 Routers"]
        Auth["JWT Bearer Authentication & RBAC"]
        Atomic["Atomic Checkout Service (Prisma Transaction)"]
        Webhook["Midtrans Webhook Handler (SHA-512)"]
    end

    subgraph DataStore ["Persistence & Database"]
        Database[("SQLite / PostgreSQL\n(Prisma Client)")]
    end

    subgraph Observability ["Monitoring & Cloud"]
        DatadogCloud["Datadog Software Catalog & APM Traces"]
    end

    subgraph External ["External Services"]
        Midtrans["Midtrans Payment Gateway\n(Snap Token & SHA-512 Webhook)"]
    end

    Frontend -->|HTTP / REST API| Router
    Playwright -->|Automated E2E| Router
    BrowserDemo -->|Live Testing Console| Router

    Tracer -->|Auto-Traces & Metrics| DatadogCloud
    Router --> Auth
    Router --> Atomic
    Router --> Webhook

    Atomic -->|Atomic Lock & Stock Deduct| Database
    Atomic -->|Generate Snap Token| Midtrans
    Webhook -->|Verify Signature SHA-512| Midtrans
    Webhook -->|Update Order & Payment Status| Database
```

---

## ⚡ Fitur Utama Enterprise

| Fitur | Implementasi Teknis | Keuntungan Bisnis |
|---|---|---|
| **Anti-Overselling Concurrency** | Transaksi database atomik (`prisma.$transaction`) dengan validasi stok ketat. | Menjamin stok tidak pernah minus saat ribuan pengguna berebut barang (*Flash Sale*). |
| **High-Performance Asynchronous** | Event loop non-blocking **Node.js** dan routing Express yang ringan. | *Throughput* tinggi dengan efisiensi memori dan latensi respon sangat rendah. |
| **Realtime APM & Observability** | Terintegrasi paket resmi **`dd-trace` (Datadog APM)** di layer entrypoint. | Visualisasi bottleneck query, latency trace, dan auto-register ke Datadog Software Catalog. |
| **Keamanan Finansial SHA-512** | Validasi tanda tangan: `crypto.createHash('sha512').update(orderId + statusCode + grossAmount + serverKey)`. | Kebal dari manipulasi status pembayaran palsu (*tamper-proof*). |
| **Automatic Stock Release** | Layanan pelepasan stok otomatis jika pesanan kadaluwarsa (`expired`) atau dibatalkan. | Stok produk otomatis kembali tersedia untuk pembeli lain secara otomatis. |
| **Mesin Voucher & Ongkir** | Kalkulasi voucher diskon persen/nominal + estimasi ongkos kirim berbasis berat dan tujuan. | Fleksibilitas promo marketing dan akurasi biaya checkout bagi pelanggan. |
| **Continuous Testing Ready** | 100% lulus tes suite Playwright E2E browser automation & REST API testing. | Jaminan keandalan (*zero regression*) pada setiap rilis fitur baru. |

---

## 📁 Struktur Repositori

```
E-Commerce Combo/
├── backend/                             # Core Backend Node.js / Express Application
│   ├── prisma/
│   │   ├── schema.prisma                # Skema Database Prisma (SQLite & PostgreSQL)
│   │   └── seed.js                      # Database Seeder (Admin, Budi, Produk, Voucher)
│   ├── src/
│   │   ├── api/                         # Endpoints REST API v1
│   │   │   ├── auth.js                  # Register, Login, Profil (/me), Logout
│   │   │   ├── products.js              # Katalog, filter harga, kategori, pagination
│   │   │   ├── categories.js            # Daftar kategori beserta counter produk aktif
│   │   │   ├── checkout.js              # Kalkulasi biaya dan eksekusi checkout
│   │   │   ├── orders.js                # Histori pesanan dan detail order
│   │   │   ├── payments.js              # Webhook Midtrans & auto-restock
│   │   │   ├── admin.js                 # CRUD produk dan manajemen pesanan
│   │   │   └── index.js                 # Agregator router API v1
│   │   ├── core/
│   │   │   ├── security.js              # Hash password bcrypt & JWT token handling
│   │   │   └── midtrans.js              # Midtrans Snap API & verifikasi signature SHA-512
│   │   ├── db/
│   │   │   └── prisma.js                # Client instance Prisma
│   │   ├── middleware/
│   │   │   └── auth.js                  # Middleware verifikasi Bearer Token & Role Admin
│   │   ├── services/
│   │   │   └── checkoutService.js       # Logika atomik checkout, kalkulasi ongkir & voucher
│   │   ├── tracer.js                    # Inisialisasi Datadog APM Tracer
│   │   └── server.js                    # Express App Entrypoint & Static Files Hosting
│   ├── static/
│   │   └── demo.html                    # Interactive Live Tester Console
│   ├── ecommerce_api_collection.json    # Koleksi Postman siap pakai
│   ├── .env.example                     # Contoh template konfigurasi environment
│   └── package.json                     # Dependensi dan script Node.js backend
├── tests/
│   └── ecommerce.spec.ts                # Playwright E2E automated test suite
├── FRONTEND_HANDOVER.md                 # Panduan lengkap serah terima integrasi Frontend
├── playwright.config.ts                 # Konfigurasi Playwright test runner
├── package.json                         # Root package.json untuk script orkestrasi
└── README.md                            # Dokumentasi utama proyek
```

---

## 🚀 Panduan Memulai Cepat (Quick Start)

### 1. Prasyarat
- **Node.js** v20 atau lebih baru
- **npm** v10 atau lebih baru

### 2. Instalasi & Setup Database

Jalankan perintah berikut di root repositori:

```bash
# Pindah ke folder backend dan install dependensi
cd backend
npm install

# Buat tabel database dan generate Prisma client
npx prisma db push

# Isi data awal (seed)
node prisma/seed.js
```

### 3. Menjalankan Server

Dari root direktori, Anda dapat menjalankan:

```bash
# Mode Development (auto-reload saat file berubah)
npm run backend:dev

# Atau Mode Production
npm run backend:start
```

- **Live Demo & Tester Console**: `http://localhost:8000/demo.html`
- **Base URL API**: `http://localhost:8000/api/v1`
- **Root Status API**: `http://localhost:8000/`

---

## 🔑 Kredensial Default (Seeder)

Data berikut otomatis tersedia di database saat seeding:

### Akun Pengguna
| Role | Email | Password | Akses |
|---|---|---|---|
| **Admin** | `admin@ecommerce.com` | `password123` | Akses penuh dashboard admin, kelola produk & ubah status pesanan |
| **Customer** | `customer@ecommerce.com` | `password123` | Akses katalog, keranjang belanja, checkout & histori order |

### Voucher Diskon Tersedia
| Kode Voucher | Tipe | Nilai | Syarat & Ketentuan |
|---|---|---|---|
| `FLASHDEAL` | Persentase | **20%** | Min. belanja Rp 100.000 (Maks. diskon Rp 50.000) |
| `HEMAT50RB` | Nominal Tetap | **Rp 50.000** | Min. belanja Rp 200.000 |

---

## 📡 Dokumentasi RESTful API (v1)

Semua endpoint diawali dengan prefix: **`/api/v1`**

### 1. Autentikasi (`/auth`)
- `POST /api/v1/auth/register` — Pendaftaran customer baru
- `POST /api/v1/auth/login` — Login & mendapatkan Bearer Token JWT
- `GET  /api/v1/auth/me` — Profil user aktif (*Bearer Token required*)
- `POST /api/v1/auth/logout` — Logout user (*Bearer Token required*)

### 2. Katalog Produk & Kategori
- `GET  /api/v1/categories` — Daftar semua kategori produk + hitungan produk aktif
- `GET  /api/v1/products` — Daftar katalog produk (Filter: `search`, `category`, `min_price`, `max_price`, `sort_by`, `page`, `per_page`)
- `GET  /api/v1/products/{slug}` — Rincian produk dan status stok realtime

### 3. Checkout & Pesanan
- `POST /api/v1/checkout/calculate` — Simulasi biaya pesanan (subtotal, diskon voucher, ongkir) tanpa menyimpan pesanan
- `POST /api/v1/checkout` — **Atomic Checkout**, reservasi stok, buat order, dan generate Snap Token Midtrans (*Bearer Token required*)
- `GET  /api/v1/orders` — Daftar riwayat pesanan pelanggan (*Bearer Token required*)
- `GET  /api/v1/orders/{orderNumber}` — Detail pesanan dan info pembayaran (*Bearer Token required*)

### 4. Midtrans Payment Webhook
- `POST /api/v1/payments/midtrans/notification` — Endpoint webhook resmi dari Midtrans (Validasi Signature SHA-512)

### 5. Manajemen Admin (`/admin`)
- `POST   /api/v1/admin/products` — Tambah produk baru (*Admin only*)
- `PUT    /api/v1/admin/products/{id}` — Edit data/stok produk (*Admin only*)
- `DELETE /api/v1/admin/products/{id}` — Nonaktifkan produk (*Admin only*)
- `GET    /api/v1/admin/orders` — Monitoring seluruh pesanan (*Admin only*)
- `PUT    /api/v1/admin/orders/{id}/status` — Update status pesanan (*Admin only*)

> 💡 **Koleksi Postman**: File siap impor tersedia di [`backend/ecommerce_api_collection.json`](file:///c:/Dishub/experiment/E-Comerce%20combo/backend/ecommerce_api_collection.json).  
> 🌐 **Interactive Demo Console**: Buka [`backend/static/demo.html`](file:///c:/Dishub/experiment/E-Comerce%20combo/backend/static/demo.html) di browser Anda untuk mencoba langsung seluruh alur transaksi!

---

## 📊 Integrasi Datadog APM

Backend telah dilengkapi modul instrumen `dd-trace`. Untuk menghubungkannya ke Datadog Dashboard:

1. Buka file `backend/.env`.
2. Masukkan API Key Datadog Anda:
   ```env
   DD_API_KEY=isi_dengan_datadog_api_key_anda
   DD_SERVICE=ecommerce-backend
   DD_ENV=development
   ```
3. Restart backend (`npm run backend:dev`).
4. Buka menu **Software Catalog** di [Datadog Console](https://app.datadoghq.com/software), service `ecommerce-backend` akan langsung terdaftar secara otomatis beserta traces HTTP dan query Prisma.

---

## 🧪 Pengujian Kualitas & QA (Playwright)

Untuk memastikan seluruh fungsionalitas end-to-end (katalog API, login, keranjang belanja, checkout transaksi) berjalan tanpa *flakiness*:

```bash
# Jalankan suite Playwright E2E dari root folder
npm run test:e2e
# atau
npx playwright test
```

**Hasil Pengujian:**
```
Running 2 tests using 2 workers

[1/2] [chromium] › tests/ecommerce.spec.ts › Katalog API live mengembalikan daftar produk
[2/2] [chromium] › tests/ecommerce.spec.ts › Simulasi Alur Pembelian: Buka Web Demo, Login Customer, dan Checkout
  2 passed (2.7s)
```

---

## 🤝 Panduan Integrasi Frontend

Bagi tim Frontend (React, Next.js, Vue, atau Mobile):
- Panduan arsitektur antarmuka, daftar kontrak endpoint, format payload request/response, dan petunjuk penanganan Snap Popup Midtrans dapat dibaca selengkapnya di file:
  👉 **[`FRONTEND_HANDOVER.md`](file:///c:/Dishub/experiment/E-Comerce%20combo/FRONTEND_HANDOVER.md)**.

---

## 📄 Lisensi

Proyek ini dilisensikan di bawah [ISC License](LICENSE).
