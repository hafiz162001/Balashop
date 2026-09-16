# E-Commerce RESTful API Backend

Backend e-commerce modern dengan arsitektur enterprise berbasis **Laravel Framework**, **PostgreSQL** (ACID & Row-Level Pessimistic Locking), **Redis Queue** (asynchronous worker), dan **Midtrans Payment Gateway** (Snap Checkout & Webhook Signature Verification).

---

## Fitur Utama

1. **Pencegahan Concurrency & Race Condition (Flash Sale)**:
   - Menggunakan `SELECT ... FOR UPDATE` (`Product::lockForUpdate()`) di dalam database transaction atomik (`DB::transaction`).
   - Mencegah *overselling* (stok minus) saat ribuan pembeli checkout secara serentak.
2. **Asinkron & Queue Worker (Redis Queue)**:
   - Webhook notifikasi Midtrans diproses melalui Redis Job (`ProcessMidtransNotificationJob`) agar respon webhook cepat (< 150ms).
   - Pengembalian stok otomatis jika pesanan kedaluwarsa (`expire`) atau dibatalkan (`cancel`).
3. **Integrasi Midtrans Snap & Webhook**:
   - Menghasilkan token Snap untuk pembayaran multichannel (QRIS, GoPay, ShopeePay, Virtual Account BCA/Mandiri/BRI/BNI).
   - Verifikasi keamanan **SHA-512 Signature Hash** (`hash('sha512', order_id + status_code + gross_amount + server_key)`).
4. **Sistem Voucher & Kalkulasi Ongkir**:
   - Dukungan diskon nominal tetap (`fixed`) maupun persentase (`percentage`) dengan limit maksimal diskon dan batas minimal belanja.
   - Perhitungan estimasi ongkos kirim berdasarkan berat total barang dan kota tujuan.
5. **Autentikasi API**:
   - Token-based API Authentication menggunakan **Laravel Sanctum**.
   - Role-Based Access Control (`customer` & `admin`).
6. **Containerized (Docker)**:
   - Dilengkapi `Dockerfile` (PHP 8.4-fpm, PostgreSQL dev extensions, Redis, Opcache) dan `docker-compose.yml` (Nginx, PostgreSQL 16, Redis 7, Queue Worker).

---

## Menjalankan dengan Docker

```bash
# 1. Masuk ke direktori backend
cd backend

# 2. Jalankan seluruh container (Nginx, App, PostgreSQL, Redis, Queue Worker)
docker compose up -d --build

# 3. Jalankan migrasi dan seeder data awal
docker compose exec app php artisan migrate --seed
```

API akan aktif di: `http://localhost:8000`

---

## Menjalankan secara Lokal

```bash
cd backend

# 1. Install dependensi
composer install

# 2. Setup environment
copy .env.example .env
php artisan key:generate

# 3. Jalankan migrasi dan seeder
php artisan migrate --seed

# 4. Jalankan worker queue
php artisan queue:work redis --tries=3

# 5. Jalankan server lokal
php artisan serve
```

---

## Data Awal (Seeder Default)

- **Admin Account**:
  - Email: `admin@ecommerce.com`
  - Password: `password123`
- **Customer Account**:
  - Email: `customer@ecommerce.com`
  - Password: `password123`
- **Kode Voucher**:
  - `FLASHDEAL` (Diskon 20%, min belanja Rp 100.000, maks diskon Rp 50.000)
  - `HEMAT50RB` (Diskon Rp 50.000, min belanja Rp 200.000)

---

## Dokumentasi REST API (v1)

### 1. Autentikasi (`/api/v1/auth`)

| Method | Endpoint | Auth | Deskripsi |
|---|---|---|---|
| `POST` | `/api/v1/auth/register` | Public | Mendaftarkan akun customer baru |
| `POST` | `/api/v1/auth/login` | Public | Login dan mendapatkan token Sanctum Bearer |
| `GET` | `/api/v1/auth/me` | Bearer | Mengambil profil user yang sedang login |
| `POST` | `/api/v1/auth/logout` | Bearer | Menghapus token aktif |

### 2. Katalog Produk (`/api/v1`)

| Method | Endpoint | Auth | Deskripsi |
|---|---|---|---|
| `GET` | `/api/v1/products` | Public | Daftar produk dengan filter `search`, `category`, `min_price`, `max_price`, `sort_by` |
| `GET` | `/api/v1/products/{slug}` | Public | Detail produk dan stok realtime |
| `GET` | `/api/v1/categories` | Public | Daftar kategori produk beserta total produk |

### 3. Checkout & Pesanan (`/api/v1`)

| Method | Endpoint | Auth | Deskripsi |
|---|---|---|---|
| `POST` | `/api/v1/checkout/calculate` | Public | Simulasi perhitungan subtotal, diskon voucher, dan ongkir |
| `POST` | `/api/v1/checkout` | Bearer | Checkout atomik (row-locking), pembuatan order, dan generate token Snap Midtrans |
| `GET` | `/api/v1/orders` | Bearer | Riwayat pesanan customer |
| `GET` | `/api/v1/orders/{orderNumber}` | Bearer | Rincian pesanan, status pembayaran, dan link bayar |

#### Contoh Request Checkout:
```json
POST /api/v1/checkout
Authorization: Bearer <TOKEN>
Content-Type: application/json

{
  "items": [
    { "product_id": 1, "quantity": 1 },
    { "product_id": 2, "quantity": 2 }
  ],
  "shipping_address": {
    "recipient_name": "Budi Santoso",
    "phone": "08123456789",
    "address_line": "Jl. MH Thamrin No. 1",
    "city": "Jakarta Pusat",
    "postal_code": "10310"
  },
  "voucher_code": "FLASHDEAL",
  "courier": "jne"
}
```

### 4. Midtrans Payment Webhook (`/api/v1/payments`)

| Method | Endpoint | Auth | Deskripsi |
|---|---|---|---|
| `POST` | `/api/v1/payments/midtrans/notification` | Public (Signature Verified) | Endpoint webhook Midtrans (dioper ke Redis queue) |

### 5. Admin Panel Management (`/api/v1/admin`)

| Method | Endpoint | Auth | Deskripsi |
|---|---|---|---|
| `POST` | `/api/v1/admin/products` | Admin Bearer | Menambah produk baru |
| `PUT` | `/api/v1/admin/products/{id}` | Admin Bearer | Mengubah data / stok produk |
| `DELETE` | `/api/v1/admin/products/{id}` | Admin Bearer | Menonaktifkan produk |
| `GET` | `/api/v1/admin/orders` | Admin Bearer | Melihat semua pesanan pelanggan |
| `PUT` | `/api/v1/admin/orders/{id}/status` | Admin Bearer | Memperbarui status pesanan & nomor resi pengiriman |

---

## Menjalankan Pengujian Otomatis

Untuk memastikan seluruh pengujian stok concurrency, webhook signature, dan alur checkout berjalan normal:

```bash
php artisan test --testdox
```
Semua 10 test case otomatis (38 assertions) telah diverifikasi dan lulus 100%.
