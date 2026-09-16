# 🛍️ E-Commerce Combo — High-Performance Decoupled E-Commerce Engine

[![FastAPI](https://img.shields.io/badge/FastAPI-0.115+-009688?style=for-the-badge&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com)
[![Python 3.14](https://img.shields.io/badge/Python-3.14-3776AB?style=for-the-badge&logo=python&logoColor=white)](https://python.org)
[![SQLAlchemy 2.0](https://img.shields.io/badge/SQLAlchemy-2.0-D71F00?style=for-the-badge&logo=sqlalchemy&logoColor=white)](https://www.sqlalchemy.org/)
[![PostgreSQL / SQLite](https://img.shields.io/badge/PostgreSQL%20%2F%20SQLite-Ready-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![Midtrans](https://img.shields.io/badge/Midtrans-Snap%20%26%20Webhook-00828A?style=for-the-badge&logoColor=white)](https://midtrans.com)
[![Docker](https://img.shields.io/badge/Docker-Ready-2496ED?style=for-the-badge&logo=docker&logoColor=white)](https://www.docker.com/)
[![Playwright](https://img.shields.io/badge/Playwright-E2E%20Tested-2EAD33?style=for-the-badge&logo=playwright&logoColor=white)](https://playwright.dev/)
[![OpenAPI Swagger](https://img.shields.io/badge/Swagger-OpenAPI%203.0-85EA2D?style=for-the-badge&logo=swagger&logoColor=black)](http://localhost:8000/docs)

> **High-Performance Decoupled E-Commerce Backend** dibangun menggunakan **Python (FastAPI)** dan **SQLAlchemy 2.0**, dirancang khusus untuk menangani skenario beban tinggi (*Flash Sale*), transaksi finansial atomik anti-*race condition* (`with_for_update()`), dokumentasi OpenAPI/Swagger interaktif otomatis di `/docs`, integrasi payment gateway Midtrans berstandar SHA-512, serta pengujian otomatis E2E Playwright.

---

## 📑 Daftar Isi

- [Arsitektur Sistem](#-arsitektur-sistem)
- [Fitur Utama Enterprise](#-fitur-utama-enterprise)
- [Struktur Repositori](#-struktur-repositori)
- [Panduan Memulai Cepat (Quick Start)](#-panduan-memulai-cepat-quick-start)
  - [Opsi 1: Menjalankan secara Lokal (Virtualenv)](#opsi-1-menjalankan-secara-lokal-rekomendasi)
  - [Opsi 2: Menjalankan dengan Docker Compose](#opsi-2-menjalankan-dengan-docker-compose)
- [Kredensial Default (Seeder)](#-kredensial-default-seeder)
- [Dokumentasi RESTful API (v1)](#-dokumentasi-restful-api-v1)
- [Pengujian Kualitas & QA](#-pengujian-kualitas--qa)
  - [1. Backend Automated Tests (Pytest)](#1-backend-automated-tests-pytest)
  - [2. End-to-End Tests (Playwright)](#2-end-to-end-tests-playwright)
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

    subgraph AppServer ["Core Backend (Python FastAPI & Uvicorn)"]
        Swagger["OpenAPI Swagger (/docs)"]
        Router["REST API v1 Routers"]
        Auth["JWT Bearer Authentication (RBAC)"]
        Atomic["Atomic Checkout Service (Row-Level Locking)"]
        Webhook["Midtrans Webhook Handler (SHA-512)"]
    end

    subgraph DataStore ["Persistence & Database"]
        Database[("PostgreSQL 16 / SQLite\n(with_for_update Locking)")]
    end

    subgraph External ["External Services"]
        Midtrans["Midtrans Payment Gateway\n(Snap Token & SHA-512 Webhook)"]
    end

    Frontend -->|HTTP / REST API| Router
    Playwright -->|Automated E2E| Router
    BrowserDemo -->|Live Testing Console| Router
    Router --> Auth
    Router --> Atomic
    Router --> Webhook

    Atomic -->|Row-Level Lock & Deduct| Database
    Atomic -->|Generate Snap Token| Midtrans
    Webhook -->|Verify Signature SHA-512| Midtrans
    Webhook -->|Update Order & Payment Status| Database
```

---

## ⚡ Fitur Utama Enterprise

| Fitur | Implementasi Teknis | Keuntungan Bisnis |
|---|---|---|
| **Anti-Overselling Concurrency** | SQLAlchemy `with_for_update()` dalam blok transaksi atomik database. | Menjamin stok tidak pernah minus saat ribuan pengguna berebut barang (*Flash Sale*). |
| **High-Performance Asynchronous** | Didukung ASGI **Uvicorn** dan **FastAPI** dengan non-blocking I/O. | *Throughput* tinggi dengan konsumsi memori dan latensi rendah. |
| **Dokumentasi Otomatis** | Swagger UI (`/docs`) dan ReDoc (`/redoc`) otomatis dibuat dari skema Pydantic v2. | Tim frontend dapat melihat dan menguji endpoint langsung dari browser. |
| **Keamanan Finansial SHA-512** | Validasi `hashlib.sha512(f"{order_id}{status_code}{gross_amount}{server_key}".encode())`. | Kebal dari manipulasi status pembayaran palsu (*tamper-proof*). |
| **Automatic Stock Release** | Layanan pelepasan stok otomatis jika pesanan kadaluwarsa (`expired`) atau dibatalkan. | Stok produk otomatis kembali tersedia untuk pembeli lain. |
| **Mesin Voucher & Ongkir** | Mendukung kalkulasi voucher diskon persen/nominal + estimasi ongkos kirim berbasis berat produk. | Fleksibilitas promo marketing dan akurasi biaya checkout. |
| **Continuous Testing Ready** | 100% lulus tes `pytest` backend & suite Playwright E2E browser automation. | Jaminan keandalan (*zero regression*) pada setiap rilis baru. |

---

## 📁 Struktur Repositori

```
E-Commerce Combo/
├── backend/                             # Core Backend FastAPI Application
│   ├── app/
│   │   ├── api/
│   │   │   ├── deps.py                  # JWT Auth & RBAC Dependencies
│   │   │   └── v1/
│   │   │       ├── endpoints/           # Auth, Products, Categories, Checkout, Orders, Payments, Admin
│   │   │       └── router.py            # API v1 Router Aggregator
│   │   ├── core/                        # Config, Security (bcrypt/JWT), Midtrans Client
│   │   ├── db/                          # Base, Session, Seeder otomatis
│   │   ├── models/                      # SQLAlchemy Models (User, Category, Product, Voucher, Order, Payment)
│   │   ├── schemas/                     # Pydantic v2 Schemas (Validation & Serialization)
│   │   ├── services/                    # CheckoutService (Atomic), OrderService
│   │   └── main.py                      # FastAPI App Entrypoint & Static Mounting
│   ├── static/
│   │   └── demo.html                    # Interactive Live Tester Console
│   ├── tests/                           # Pytest Test Suite
│   ├── docker-compose.yml               # Multi-container orchestration (FastAPI + PostgreSQL)
│   ├── Dockerfile                       # Container image FastAPI
│   ├── ecommerce_api_collection.json    # Koleksi Postman siap pakai
│   └── requirements.txt                 # Dependensi Python
├── tests/
│   └── ecommerce.spec.ts                # Playwright E2E automated test suite
├── FRONTEND_HANDOVER.md                 # Panduan lengkap serah terima integrasi Frontend
├── playwright.config.ts                 # Konfigurasi Playwright test runner
└── README.md                            # Dokumentasi utama proyek
```

---

## 🚀 Panduan Memulai Cepat (Quick Start)

### Opsi 1: Menjalankan secara Lokal (Virtualenv)

1. Pindah ke direktori backend:
   ```bash
   cd backend
   ```

2. Buat dan aktifkan virtual environment (jika belum ada):
   ```bash
   python -m venv venv
   # Windows:
   .\venv\Scripts\activate
   # Linux/macOS:
   source venv/bin/activate
   ```

3. Pasang dependensi:
   ```bash
   pip install -r requirements.txt
   ```

4. Jalankan server FastAPI:
   ```bash
   uvicorn app.main:app --reload --port 8000
   ```

*Database SQLite dan data awal (seeder) akan dibuat secara otomatis saat server pertama kali dijalankan.*

- **Interactive Swagger Docs**: `http://localhost:8000/docs`
- **Live Demo & Tester Console**: `http://localhost:8000/demo.html`
- **Base URL API**: `http://localhost:8000/api/v1`

---

### Opsi 2: Menjalankan dengan Docker Compose

Jalankan FastAPI + PostgreSQL dalam kontainer:

```bash
cd backend
docker compose up -d --build
```

---

## 🔑 Kredensial Default (Seeder)

Data berikut otomatis tersedia di database saat startup:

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
- `POST /api/v1/auth/login` — Login & mendapatkan Bearer Token JWT
- `GET  /api/v1/auth/me` — Profil user aktif (*Bearer Token required*)
- `POST /api/v1/auth/logout` — Logout user (*Bearer Token required*)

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
- `POST /api/v1/payments/midtrans/notification` — Endpoint webhook resmi dari Midtrans (Validasi Signature SHA-512)

### 5. Manajemen Admin (`/admin`)
- `POST   /api/v1/admin/products` — Tambah produk baru (*Admin only*)
- `PUT    /api/v1/admin/products/{id}` — Edit data/stok produk (*Admin only*)
- `DELETE /api/v1/admin/products/{id}` — Hapus/nonaktifkan produk (*Admin only*)
- `GET    /api/v1/admin/orders` — Monitoring seluruh pesanan (*Admin only*)
- `PUT    /api/v1/admin/orders/{id}/status` — Update status pesanan (*Admin only*)

> 💡 **Koleksi Postman**: File siap impor tersedia di [`backend/ecommerce_api_collection.json`](file:///c:/Dishub/experiment/E-Comerce%20combo/backend/ecommerce_api_collection.json).  
> 🌐 **Interactive Demo Sandbox**: Buka [`backend/static/demo.html`](file:///c:/Dishub/experiment/E-Comerce%20combo/backend/static/demo.html) di browser Anda untuk mencoba langsung alur catalog, login, kalkulasi ongkir, hingga checkout!

---

## 🧪 Pengujian Kualitas & QA

### 1. Backend Automated Tests (Pytest)
Memastikan integritas bisnis, penanganan stok atomik, autentikasi, dan validasi signature:

```bash
cd backend
pytest -v
```

**Hasil Uji (100% Pass):**
- ✔️ `test_public_catalog_products`
- ✔️ `test_categories_endpoint`
- ✔️ `test_auth_login_and_profile`
- ✔️ `test_checkout_calculate`
- ✔️ `test_checkout_execution_and_order_creation`
- ✔️ `test_midtrans_webhook_payment_settlement`

### 2. End-to-End Tests (Playwright)
Memastikan alur pengguna dari browser dan integritas API:

```bash
# Jalankan seluruh suite E2E
npx playwright test
```

---

## 🤝 Panduan Integrasi Frontend

Bagi tim Frontend (React, Next.js, Vue, atau Mobile):
- Panduan arsitektur antarmuka, daftar kontrak endpoint, format payload request/response, dan petunjuk penanganan Snap Popup Midtrans dapat dibaca selengkapnya di file:
  👉 **[`FRONTEND_HANDOVER.md`](file:///c:/Dishub/experiment/E-Comerce%20combo/FRONTEND_HANDOVER.md)**.

---

## 📄 Lisensi

Proyek ini dilisensikan di bawah [ISC License](LICENSE).
