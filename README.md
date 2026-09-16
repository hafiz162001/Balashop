# 🛍️ E-Commerce Combo — Enterprise Decoupled E-Commerce Engine

[![Laravel 11](https://img.shields.io/badge/Laravel-11.x-FF2D20?style=for-the-badge&logo=laravel&logoColor=white)](https://laravel.com)
[![PHP 8.4](https://img.shields.io/badge/PHP-8.4-777BB4?style=for-the-badge&logo=php&logoColor=white)](https://php.net)
[![PostgreSQL 16](https://img.shields.io/badge/PostgreSQL-16-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![Redis 7](https://img.shields.io/badge/Redis-7.x-DC382D?style=for-the-badge&logo=redis&logoColor=white)](https://redis.io/)
[![Midtrans](https://img.shields.io/badge/Midtrans-Snap%20%26%20Webhook-00828A?style=for-the-badge&logoColor=white)](https://midtrans.com)
[![Docker](https://img.shields.io/badge/Docker-Ready-2496ED?style=for-the-badge&logo=docker&logoColor=white)](https://www.docker.com/)
[![Playwright](https://img.shields.io/badge/Playwright-E2E%20Tested-2EAD33?style=for-the-badge&logo=playwright&logoColor=white)](https://playwright.dev/)
[![Datadog APM](https://img.shields.io/badge/Datadog-APM%20Tracing-632CA6?style=for-the-badge&logo=datadog&logoColor=white)](https://www.datadoghq.com/)

> **High-Performance Decoupled E-Commerce Backend** dirancang khusus untuk menangani skenario beban tinggi (*Flash Sale*), transaksi finansial atomik anti-*race condition*, pemrosesan antrean asinkron berkecepatan tinggi, integrasi payment gateway Midtrans berstandar SHA-512, observabilitas APM Datadog, serta pengujian otomatis E2E Playwright.

---

## 📑 Daftar Isi

- [Arsitektur Sistem](#-arsitektur-sistem)
- [Fitur Utama Enterprise](#-fitur-utama-enterprise)
- [Struktur Repositori](#-struktur-repositori)
- [Panduan Memulai Cepat (Quick Start)](#-panduan-memulai-cepat-quick-start)
  - [Opsi 1: Menjalankan dengan Docker Compose](#opsi-1-menjalankan-dengan-docker-compose-rekomendasi)
  - [Opsi 2: Menjalankan secara Lokal](#opsi-2-menjalankan-secara-lokal)
- [Kredensial Default (Seeder)](#-kredensial-default-seeder)
- [Dokumentasi RESTful API (v1)](#-dokumentasi-restful-api-v1)
- [Observabilitas & Monitoring (Datadog APM)](#-observabilitas--monitoring-datadog-apm)
- [Pengujian Kualitas & QA](#-pengujian-kualitas--qa)
  - [1. Backend Automated Tests (PHPUnit)](#1-backend-automated-tests-phpunit)
  - [2. End-to-End Tests (Playwright)](#2-end-to-end-tests-playwright)
- [Panduan Integrasi Frontend](#-panduan-integrasi-frontend)

---

## 🏗️ Arsitektur Sistem

Sistem mengadopsi arsitektur *decoupled* yang memisahkan layer presentasi (Next.js / SPA / Mobile) dengan inti logika bisnis backend API:

```mermaid
flowchart TD
    subgraph Client ["Client Layer"]
        Frontend["Next.js / React / Mobile App"]
        Playwright["Playwright E2E Tests"]
    end

    subgraph Gateway ["Reverse Proxy & Ingress"]
        Nginx["Nginx Reverse Proxy (:8000)"]
    end

    subgraph AppServer ["Core Backend (Laravel 11 & PHP 8.4)"]
        APM["Datadog APM Tracing Middleware"]
        Router["REST API v1 Controller"]
        Auth["Laravel Sanctum (RBAC)"]
        Atomic["Atomic Checkout Service"]
        Webhook["Midtrans Webhook Handler"]
    end

    subgraph DataStore ["Persistence & Cache"]
        Postgres[("PostgreSQL 16\n(Row-Level Lock: FOR UPDATE)")]
        RedisQueue[("Redis 7\n(Async Job Queue & Cache)")]
    end

    subgraph External ["External Services"]
        Midtrans["Midtrans Payment Gateway\n(Snap Token & SHA-512 Webhook)"]
        Datadog["Datadog APM Agent\n(Latency & Distributed Tracing)"]
    end

    subgraph Workers ["Background Workers"]
        QueueWorker["Laravel Queue Worker\n(ProcessMidtransNotificationJob)"]
        Scheduler["Auto Release Expired Stock Job"]
    end

    Frontend -->|HTTP / REST API| Nginx
    Playwright -->|Automated E2E| Nginx
    Nginx --> APM
    APM --> Router
    APM -.->|APM Spans & Metrics| Datadog
    Router --> Auth
    Router --> Atomic
    Router --> Webhook

    Atomic -->|SELECT ... FOR UPDATE| Postgres
    Atomic -->|Generate Token| Midtrans
    Webhook -->|Verify Signature| Midtrans
    Webhook -->|Push Job| RedisQueue

    RedisQueue --> QueueWorker
    QueueWorker -->|Update Order & Status| Postgres
    Scheduler -->|Return Reserved Stock| Postgres
```

---

## ⚡ Fitur Utama Enterprise

| Fitur | Implementasi Teknis | Keuntungan Bisnis |
|---|---|---|
| **Anti-Overselling Concurrency** | PostgreSQL `SELECT ... FOR UPDATE` dalam blok transaksi atomik `DB::transaction`. | Menjamin stok tidak pernah minus saat ribuan pengguna berebut barang (*Flash Sale*). |
| **Async Webhook Processing** | Notifikasi Midtrans langsung dipush ke **Redis Queue Worker** (`ProcessMidtransNotificationJob`). | Respon webhook super cepat (< 100ms) tanpa timeout dari payment gateway. |
| **Keamanan Finansial SHA-512** | Validasi `hash('sha512', order_id + status_code + gross_amount + server_key)`. | Kebal dari manipulasi status pembayaran palsu (*tamper-proof*). |
| **Automatic Stock Release** | Background Job melepaskan stok jika pesanan kadaluwarsa (`expired`) atau dibatalkan (`cancel`). | Stok produk otomatis kembali tersedia untuk pembeli lain tanpa intervensi manual. |
| **Mesin Voucher & Ongkir** | Mendukung kalkulasi voucher diskon persen/nominal + estimasi ongkos kirim berbasis berat produk. | Fleksibilitas promo marketing dan akurasi biaya checkout. |
| **Enterprise Observability** | Custom **Datadog APM Middleware** (`X-Datadog-Trace-ID`, response latency, error breakdown). | Visibilitas penuh performa API, deteksi bottleneck, dan tracing latensi real-time. |
| **Continuous Testing Ready** | 100% lulus 10 test cases PHPUnit backend & suite Playwright E2E browser automation. | Jaminan keandalan (*zero regression*) pada setiap rilis baru. |

---

## 📁 Struktur Repositori

```
E-Commerce Combo/
├── backend/                             # Core Backend Laravel Application
│   ├── app/
│   │   ├── Http/
│   │   │   ├── Controllers/Api/V1/      # Auth, Catalog, Checkout, Admin, Webhook Controllers
│   │   │   └── Middleware/              # DatadogTraceMiddleware, EnsureUserIsAdmin
│   │   ├── Jobs/                        # ProcessMidtransNotificationJob, ReleaseExpiredOrderStockJob
│   │   ├── Models/                      # Product, Order, OrderItem, Payment, Voucher, Category, User
│   │   └── Services/                    # CheckoutService, MidtransService, StockService, ShippingService
│   ├── database/
│   │   ├── migrations/                  # Skema database relasional PostgreSQL
│   │   └── seeders/                     # Seeder produk awal, user admin/customer, dan voucher
│   ├── docker/                          # Konfigurasi Nginx & PHP-FPM
│   ├── docker-compose.yml               # Multi-container orchestration (App, DB, Redis, Nginx, Worker)
│   ├── Dockerfile                       # Production PHP 8.4-FPM container image
│   ├── ecommerce_api_collection.json    # Koleksi Postman siap pakai
│   └── tests/                           # PHPUnit Unit & Feature Test Suite
├── tests/
│   └── ecommerce.spec.ts                # Playwright E2E automated test suite
├── FRONTEND_HANDOVER.md                 # Panduan lengkap serah terima integrasi Frontend
├── playwright.config.ts                 # Konfigurasi Playwright test runner
└── README.md                            # Dokumentasi utama proyek
```

---

## 🚀 Panduan Memulai Cepat (Quick Start)

### Opsi 1: Menjalankan dengan Docker Compose (Rekomendasi)

Jalankan seluruh ekosistem (Nginx, App, PostgreSQL, Redis, Queue Worker) hanya dengan satu perintah:

```bash
# 1. Pindah ke direktori backend
cd backend

# 2. Build dan jalankan seluruh container
docker compose up -d --build

# 3. Jalankan migrasi dan isi data awal (seeder)
docker compose exec app php artisan migrate --seed
```

Sistem akan aktif dan siap menerima request di: **`http://localhost:8000`**

---

### Opsi 2: Menjalankan secara Lokal

Pastikan Anda telah menginstal **PHP 8.2+**, **Composer**, **PostgreSQL**, dan **Redis**.

```bash
cd backend

# 1. Install dependensi composer
composer install

# 2. Duplikasi file environment dan buat App Key
copy .env.example .env
php artisan key:generate

# 3. Konfigurasi koneksi database di file .env, lalu migrasi & seeder
php artisan migrate --seed

# 4. Jalankan background worker Redis (di terminal terpisah)
php artisan queue:work redis --tries=3

# 5. Jalankan server lokal
php artisan serve
```

---

## 🔑 Kredensial Default (Seeder)

Setelah menjalankan `php artisan migrate --seed`, data berikut siap digunakan untuk pengujian:

### Akun Pengguna
| Role | Email | Password | Akses |
|---|---|---|---|
| **Admin** | `admin@ecommerce.com` | `password123` | Akses penuh dashboard admin, kelola produk & ubah resi pesanan |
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
- `POST /api/v1/auth/login` — Login & mendapatkan Bearer Token Sanctum
- `GET  /api/v1/auth/me` — Profil user aktif (*Bearer Token required*)
- `POST /api/v1/auth/logout` — Revoke token aktif (*Bearer Token required*)

### 2. Katalog Produk & Kategori
- `GET  /api/v1/categories` — Daftar semua kategori produk
- `GET  /api/v1/products` — Daftar katalog produk (Filter: `search`, `category`, `min_price`, `max_price`, `sort_by`)
- `GET  /api/v1/products/{slug}` — Rincian produk dan status stok realtime

### 3. Checkout & Pesanan
- `POST /api/v1/checkout/calculate` — Simulasi biaya pesanan (subtotal, diskon voucher, ongkir) tanpa menyimpan pesanan
- `POST /api/v1/checkout` — **Pessimistic-Lock Checkout**, reservasi stok, buat order, dan generate Snap Token Midtrans (*Bearer Token required*)
- `GET  /api/v1/orders` — Daftar riwayat pesanan pelanggan (*Bearer Token required*)
- `GET  /api/v1/orders/{orderNumber}` — Detail pesanan dan URL pembayaran (*Bearer Token required*)

### 4. Midtrans Payment Webhook
- `POST /api/v1/payments/midtrans/notification` — Endpoint webhook resmi dari Midtrans (Validasi Signature SHA-512 & dioper ke Redis Queue)

### 5. Manajemen Admin (`/admin`)
- `POST   /api/v1/admin/products` — Tambah produk baru (*Admin only*)
- `PUT    /api/v1/admin/products/{id}` — Edit data/stok produk (*Admin only*)
- `DELETE /api/v1/admin/products/{id}` — Hapus/nonaktifkan produk (*Admin only*)
- `GET    /api/v1/admin/orders` — Monitoring seluruh pesanan (*Admin only*)
- `PUT    /api/v1/admin/orders/{id}/status` — Update status pesanan & input nomor resi (*Admin only*)

> 💡 **Koleksi Postman**: File siap impor tersedia di [`backend/ecommerce_api_collection.json`](file:///c:/Dishub/experiment/E-Comerce%20combo/backend/ecommerce_api_collection.json).  
> 🌐 **Interactive Demo Sandbox**: Buka [`backend/public/demo.html`](file:///c:/Dishub/experiment/E-Comerce%20combo/backend/public/demo.html) di browser Anda untuk mencoba langsung alur catalog, login, kalkulasi ongkir, hingga checkout!

---

## 📊 Observabilitas & Monitoring (Datadog APM)

Aplikasi telah dilengkapi middleware observabilitas bawaan [`DatadogTraceMiddleware`](file:///c:/Dishub/experiment/E-Comerce%20combo/backend/app/Http/Middleware/DatadogTraceMiddleware.php):

1. **Distributed Tracing Header**: Menyertakan `X-Datadog-Trace-ID` dan `X-Datadog-Span-ID` pada setiap respon HTTP untuk korelasi end-to-end.
2. **Response Latency Metric**: Menghitung durasi eksekusi dalam milidetik (`X-Response-Time: 12.45ms`).
3. **Automatic Error Breakdown**: Mencatat log error berskala APM saat terjadi pengecualian (*unhandled exception*) atau kegagalan transaksi.

---

## 🧪 Pengujian Kualitas & QA

### 1. Backend Automated Tests (PHPUnit)
Memastikan integritas bisnis, penanganan konkurensi, dan validasi signature:

```bash
cd backend
php artisan test --testdox
```
**Hasil Uji (100% Pass):**
- ✔️ Registrasi akun, otentikasi login, dan perlindungan route Sanctum
- ✔️ Pencarian dan penyaringan katalog produk
- ✔️ **Concurrency Test**: 2 transaksi bersamaan berebut stok terbatas (stok tidak minus)
- ✔️ Validasi kedaluwarsa dan batasan minimal belanja voucher diskon
- ✔️ Verifikasi keamanan tanda tangan SHA-512 webhook Midtrans
- ✔️ Pelepasan stok otomatis saat pembayaran dibatalkan

### 2. End-to-End Tests (Playwright)
Memastikan alur pengguna dari browser dan integritas API:

```bash
# Jalankan seluruh suite E2E
npx playwright test

# Tampilkan laporan visual HTML interaktif
npx playwright show-report
```

---

## 🤝 Panduan Integrasi Frontend

Bagi tim Frontend (React, Next.js, Vue, atau Mobile):
- Panduan arsitektur antarmuka, daftar kontrak endpoint, format payload request/response, dan petunjuk penanganan Snap Popup Midtrans dapat dibaca selengkapnya di file:
  👉 **[`FRONTEND_HANDOVER.md`](file:///c:/Dishub/experiment/E-Comerce%20combo/FRONTEND_HANDOVER.md)**.

---

## 📄 Lisensi

Proyek ini dilisensikan di bawah [ISC License](LICENSE).
