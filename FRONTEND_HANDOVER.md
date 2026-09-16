# Panduan Handover Backend API ke Frontend Developer

Dokumen ini ditujukan untuk **Frontend Developer** (React / Next.js / Mobile) agar dapat langsung mengintegrasikan antarmuka pengguna dengan **Backend E-Commerce REST API**.

---

## 1. Quick Info & Environment

- **Base URL API**: `http://localhost:8000/api/v1` (atau URL server staging Anda)
- **Interactive Swagger Docs**: Buka di browser `http://localhost:8000/docs` (OpenAPI interaktif bawaan FastAPI)
- **Postman Collection Siap Import**: File [`backend/ecommerce_api_collection.json`](file:///c:/Dishub/experiment/E-Comerce%20combo/backend/ecommerce_api_collection.json)
- **Live Interactive Demo & Tester**: Buka di browser `http://localhost:8000/demo.html`
- **Midtrans Client Key (Frontend Snap)**: `SB-Mid-client-TESTKEY1234567890` (Sandbox)

---

## 2. Standar Request & Response

### Headers Wajib untuk Semua Request:
```http
Accept: application/json
Content-Type: application/json
```
Untuk endpoint yang membutuhkan login, sertakan Bearer Token:
```http
Authorization: Bearer <TOKEN_DARI_LOGIN>
```

### Format Response Standar:
```json
// Response Sukses (200 / 201)
{
  "success": true,
  "message": "Opsional pesan sukses",
  "data": { ... }
}

// Response Error Validasi (422)
{
  "message": "Pesan deskripsi error",
  "errors": {
    "email": ["Format email tidak valid."]
  }
}
```

---

## 3. Akun Testing Siap Pakai

| Tipe Akun | Email | Password | Role |
|---|---|---|---|
| **Customer** | `customer@ecommerce.com` | `password123` | `customer` |
| **Admin** | `admin@ecommerce.com` | `password123` | `admin` |

---

## 4. Daftar Lengkap Endpoint

### 1. Autentikasi (`/auth`)

#### `POST /auth/register`
Mendaftarkan akun baru.
- **Request Body:**
  ```json
  {
    "name": "Budi Santoso",
    "email": "budi@example.com",
    "phone_number": "081234567890",
    "password": "password123",
    "password_confirmation": "password123"
  }
  ```
- **Response (201):**
  ```json
  {
    "success": true,
    "data": {
      "user": { "id": 2, "name": "Budi Santoso", "email": "budi@example.com", "role": "customer" },
      "token": "1|abcdef123456...",
      "token_type": "Bearer"
    }
  }
  ```

#### `POST /auth/login`
- **Request Body:**
  ```json
  {
    "email": "customer@ecommerce.com",
    "password": "password123"
  }
  ```
- **Response (200):** Mengembalikan `token` untuk disimpan di `localStorage` / cookies.

#### `GET /auth/me` *(Auth Required)*
Mengambil detail profil pengguna saat ini.

#### `POST /auth/logout` *(Auth Required)*
Mencabut / menghapus token aktif saat ini.

---

### 2. Katalog Produk (`/products` & `/categories`)

#### `GET /products`
Mengambil daftar produk dengan pagination dan filter.
- **Query Params:**
  - `search` (string): Mencari nama / deskripsi produk.
  - `category` (string): Filter berdasarkan slug kategori (contoh: `elektronik-gadget`).
  - `min_price` (number): Filter harga minimum.
  - `max_price` (number): Filter harga maksimum.
  - `sort_by` (string): `latest`, `price_asc`, `price_desc`, `name`.
  - `per_page` (number): Jumlah item per halaman (default 12).
- **Response (200):** Format pagination Laravel (`data.data`, `data.total`, `data.current_page`).

#### `GET /products/{slug}`
Mengambil detail spesifik satu produk (termasuk stok terkini dan gambar).

#### `GET /categories`
Daftar semua kategori beserta jumlah produk aktif di dalamnya.

---

### 3. Checkout & Pesanan

#### `POST /checkout/calculate`
Melakukan kalkulasi estimasi sebelum checkout (subtotal, diskon voucher, ongkir).
- **Request Body:**
  ```json
  {
    "items": [
      { "product_id": 1, "quantity": 1 }
    ],
    "voucher_code": "FLASHDEAL",
    "city": "Jakarta Selatan",
    "courier": "jne"
  }
  ```
- **Response (200):**
  ```json
  {
    "success": true,
    "data": {
      "subtotal": 850000,
      "discount_amount": 50000,
      "shipping": {
        "cost": 10000,
        "service": "REG",
        "weight_grams": 850
      },
      "total_amount": 810000
    }
  }
  ```

#### `POST /checkout` *(Auth Required)*
Eksekusi pemesanan atomik. Backend akan mengunci stok barang (`SELECT FOR UPDATE`), memotong stok, menerapkan kupon, dan menghasilkan **Midtrans Snap Token**.
- **Request Body:**
  ```json
  {
    "items": [
      { "product_id": 1, "quantity": 2 }
    ],
    "shipping_address": {
      "recipient_name": "Budi Santoso",
      "phone": "08123456789",
      "address_line": "Jl. MH Thamrin Kav 28-30",
      "city": "Jakarta Pusat",
      "postal_code": "10350"
    },
    "voucher_code": "FLASHDEAL",
    "courier": "jne"
  }
  ```
- **Response (201):**
  ```json
  {
    "success": true,
    "data": {
      "order_number": "ORD-20260916-XYZ123",
      "status": "pending",
      "total_amount": 1660000,
      "payment_info": {
        "snap_token": "85a123f4-5678-4321-abcd-ef0123456789",
        "redirect_url": "https://app.sandbox.midtrans.com/snap/v2/vtweb/85a123f4-..."
      }
    }
  }
  ```

#### `GET /orders` *(Auth Required)*
Melihat riwayat belanja pengguna.

#### `GET /orders/{orderNumber}` *(Auth Required)*
Melihat rincian pesanan spesifik beserta statusnya (`pending`, `paid`, `processing`, `shipped`, `cancelled`, `expired`).

---

## 5. Cara Frontend Memunculkan Pop-Up Midtrans Snap

1. Muat skrip Snap di HTML/Next.js:
   ```html
   <script 
     src="https://app.sandbox.midtrans.com/snap/snap.js" 
     data-client-key="SB-Mid-client-TESTKEY1234567890">
   </script>
   ```

2. Ketika tombol **Bayar** ditekan, panggil endpoint `POST /checkout`, lalu panggil:
   ```javascript
   window.snap.pay(response.data.payment_info.snap_token, {
     onSuccess: function(result) {
       // Arahkan ke halaman sukses
       window.location.href = `/orders/${response.data.order_number}`;
     },
     onPending: function(result) {
       // Kode QRIS atau nomor Virtual Account telah dibuat
       window.location.href = `/orders/${response.data.order_number}`;
     },
     onError: function(result) {
       alert("Pembayaran gagal!");
     },
     onClose: function() {
       alert("Popup pembayaran ditutup sebelum transaksi selesai.");
     }
   });
   ```

---

## 6. Daftar Voucher Siap Dites

- `FLASHDEAL`: Diskon 20% (Maksimal potongan Rp 50.000, minimal belanja Rp 100.000).
- `HEMAT50RB`: Potongan tetap Rp 50.000 (Minimal belanja Rp 200.000).
