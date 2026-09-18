# 🚀 Panduan & Dokumentasi Integrasi Frontend (API Handover)

Dokumentasi ini disusun khusus untuk **Frontend Developer** (Next.js / React / Vue / Flutter / Mobile) yang akan mengintegrasikan antarmuka pengguna dengan **Backend E-Commerce REST API**.

---

## 📌 1. Informasi Server & Environment

### Base URL API
- **Akses dari Laptop Server (Localhost)**:  
  `http://localhost:8000/api/v1`
- **Akses dari Laptop / Device Lain (Satu Jaringan Wi-Fi)**:  
  `http://192.168.18.90:8000/api/v1`

### Demo & Tools Pengujian
- **Interactive Web Demo Console**:  
  Buka di browser: [http://192.168.18.90:8000/demo.html](http://192.168.18.90:8000/demo.html) (atau `http://localhost:8000/demo.html`)
- **Postman Collection Siap Import**:  
  Unduh langsung dari: [http://192.168.18.90:8000/ecommerce_api_collection.json](http://192.168.18.90:8000/ecommerce_api_collection.json)  
  *(Atau file lokal di repo: `backend/ecommerce_api_collection.json`)*
- **Midtrans Client Key (Frontend Snap Sandbox)**:  
  `SB-Mid-client-TESTKEY1234567890`

### Contoh Konfigurasi Frontend (`.env.local` / `.env`):
```env
# Next.js
NEXT_PUBLIC_API_BASE_URL=http://192.168.18.90:8000/api/v1
NEXT_PUBLIC_MIDTRANS_CLIENT_KEY=SB-Mid-client-TESTKEY1234567890

# Vite / React
VITE_API_BASE_URL=http://192.168.18.90:8000/api/v1
VITE_MIDTRANS_CLIENT_KEY=SB-Mid-client-TESTKEY1234567890
```

---

## 🔒 2. Standar Request & Autentikasi

### Headers Standar:
Semua request wajib menyertakan header:
```http
Accept: application/json
Content-Type: application/json
```

Untuk request yang membutuhkan autentikasi (User Login), sertakan JWT Bearer Token:
```http
Authorization: Bearer <TOKEN_HASIL_LOGIN>
```

### Format Response API:
#### 1. Response Sukses:
```json
{
  "success": true,
  "message": "Deskripsi pesan sukses (opsional)",
  "data": { ... }
}
```

#### 2. Response Error (400 / 401 / 404 / 500):
```json
{
  "success": false,
  "message": "Pesan error deskriptif"
}
```

---

## 👥 3. Akun Testing Siap Pakai

Database telah di-seed dengan akun demo berikut:

| Role | Email | Password | Keterangan |
|---|---|---|---|
| **Customer** | `customer@ecommerce.com` | `password123` | User biasa untuk checkout & order |
| **Admin** | `admin@ecommerce.com` | `password123` | Akses endpoint admin & laporan |

---

## 🏷️ 4. Kupon / Voucher Testing

Gunakan voucher berikut saat tes kalkulasi atau checkout:
- **`FLASHDEAL`**: Diskon 20% (Maksimal diskon Rp 50.000, minimal belanja Rp 100.000).
- **`HEMAT50RB`**: Potongan tetap Rp 50.000 (Minimal belanja Rp 200.000).

---

## 📡 5. Daftar Lengkap Endpoint API (`/api/v1`)

### A. Autentikasi (`/auth`)

#### 1. Register Akun Baru
- **Method & URL**: `POST /auth/register`
- **Request Body**:
  ```json
  {
    "name": "Budi Pratama",
    "email": "budi.new@example.com",
    "password": "password123",
    "phone_number": "081234567890"
  }
  ```
- **Response (201 Created)**:
  ```json
  {
    "success": true,
    "message": "Registrasi berhasil.",
    "data": {
      "user": {
        "id": 3,
        "name": "Budi Pratama",
        "email": "budi.new@example.com",
        "phone_number": "081234567890",
        "role": "customer"
      },
      "token": "eyJhbGciOi..."
    }
  }
  ```

#### 2. Login
- **Method & URL**: `POST /auth/login`
- **Request Body**:
  ```json
  {
    "email": "customer@ecommerce.com",
    "password": "password123"
  }
  ```
- **Response (200 OK)**:
  ```json
  {
    "success": true,
    "message": "Login berhasil.",
    "data": {
      "user": {
        "id": 2,
        "name": "Budi Santoso",
        "email": "customer@ecommerce.com",
        "phone_number": "081234567890",
        "role": "customer"
      },
      "token": "eyJhbGciOi..."
    }
  }
  ```

#### 3. Cek Profil Sendiri
- **Method & URL**: `GET /auth/me`
- **Auth**: `Bearer Token`
- **Response (200 OK)**:
  ```json
  {
    "success": true,
    "data": {
      "id": 2,
      "name": "Budi Santoso",
      "email": "customer@ecommerce.com",
      "phone_number": "081234567890",
      "role": "customer",
      "is_active": true,
      "created_at": "2026-09-17T01:25:10.000Z"
    }
  }
  ```

#### 4. Logout
- **Method & URL**: `POST /auth/logout`
- **Auth**: `Bearer Token`
- **Response (200 OK)**:
  ```json
  {
    "success": true,
    "message": "Logout berhasil."
  }
  ```

---

### B. Kategori & Produk (`/categories` & `/products`)

#### 1. List Kategori
- **Method & URL**: `GET /categories`
- **Response (200 OK)**:
  ```json
  {
    "success": true,
    "data": [
      {
        "id": 1,
        "name": "Elektronik & Gadget",
        "slug": "elektronik-gadget",
        "description": "Perangkat elektronik canggih, peripheral gaming, dan aksesoris",
        "icon_url": "https://images.unsplash.com/photo-1518770660439-4636190af475?w=200",
        "product_count": 3
      },
      {
        "id": 2,
        "name": "Fashion & Pakaian",
        "slug": "fashion-pakaian",
        "description": "Pakaian kasual, streetwear premium, dan aksesoris fashion",
        "icon_url": "https://images.unsplash.com/photo-1445205170230-053b83016050?w=200",
        "product_count": 1
      }
    ]
  }
  ```

#### 2. List Produk (Filter, Search, & Pagination)
- **Method & URL**: `GET /products`
- **Query Parameters**:
  - `page` (number, default: 1): Nomor halaman
  - `per_page` (number, default: 12): Jumlah per halaman
  - `search` (string): Pencarian teks nama atau deskripsi
  - `category` (string): Filter slug kategori (contoh: `elektronik-gadget`)
  - `min_price` (number): Filter harga minimal (contoh: `100000`)
  - `max_price` (number): Filter harga maksimal (contoh: `1000000`)
  - `sort_by`: Pilihan sorting:
    - `latest` (default)
    - `price_asc` (termurah)
    - `price_desc` (termahal)
    - `name` (A-Z)
- **Response (200 OK)**:
  ```json
  {
    "success": true,
    "data": {
      "current_page": 1,
      "per_page": 12,
      "total": 4,
      "last_page": 1,
      "data": [
        {
          "id": 1,
          "category_id": 1,
          "name": "Mechanical Keyboard Wireless RGB Tri-Mode",
          "slug": "mechanical-keyboard-wireless-rgb-tri-mode",
          "description": "Keyboard mechanical 75% dengan hot-swappable switches...",
          "price": 850000,
          "stock": 19,
          "weight_grams": 850,
          "images": [
            "https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=800"
          ],
          "metadata_info": { "switch": "Gateron Brown", "connection": "2.4G / BT5.0 / Type-C" },
          "is_active": true,
          "created_at": "2026-09-17T01:25:10.000Z",
          "category": {
            "id": 1,
            "name": "Elektronik & Gadget",
            "slug": "elektronik-gadget",
            "description": "...",
            "icon_url": "..."
          }
        }
      ]
    }
  }
  ```

#### 3. Detail Produk (Bisa Menggunakan ID atau Slug)
- **Method & URL**: `GET /products/{id_or_slug}`  
  *(Contoh: `GET /products/1` atau `GET /products/mechanical-keyboard-wireless-rgb`)*
- **Response (200 OK)**:
  ```json
  {
    "success": true,
    "data": {
      "id": 1,
      "name": "Mechanical Keyboard Wireless RGB Tri-Mode",
      "slug": "mechanical-keyboard-wireless-rgb-tri-mode",
      "price": 850000,
      "stock": 19,
      "weight_grams": 850,
      "images": ["..."],
      "category": { ... }
    }
  }
  ```

---

### C. Checkout & Pemesanan (`/checkout` & `/orders`)

#### 1. Simulasi / Hitung Kalkulasi Pesanan
Gunakan ini untuk preview rincian belanja di cart sebelum user submit pembayaran:
- **Method & URL**: `POST /checkout/calculate`
- **Request Body**:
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
- **Response (200 OK)**:
  ```json
  {
    "success": true,
    "message": "Kalkulasi estimasi pesanan berhasil.",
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

#### 2. Buat Pesanan Baru (Checkout Atomik)
Eksekusi order sesungguhnya. Memotong stok produk, menerapkan voucher, dan menghasilkan token pembayaran **Midtrans Snap**:
- **Method & URL**: `POST /checkout`
- **Auth**: `Bearer Token`
- **Request Body**:
  ```json
  {
    "items": [
      { "product_id": 1, "quantity": 1 }
    ],
    "shipping_address": {
      "recipient_name": "Budi Santoso",
      "phone": "081234567890",
      "address_line": "Jl. Sudirman No. 45",
      "city": "Jakarta Selatan",
      "postal_code": "12190"
    },
    "voucher_code": "FLASHDEAL",
    "courier": "jne",
    "notes": "Tolong bubble wrap tebal ya."
  }
  ```
- **Response (201 Created)**:
  ```json
  {
    "success": true,
    "message": "Pesanan berhasil dibuat.",
    "data": {
      "id": 1,
      "order_number": "ORD-20260917-ABC123",
      "user_id": 2,
      "status": "pending",
      "subtotal": 850000,
      "discount_amount": 50000,
      "shipping_cost": 10000,
      "total_amount": 810000,
      "shipping_address": {
        "recipient_name": "Budi Santoso",
        "phone": "081234567890",
        "address_line": "Jl. Sudirman No. 45",
        "city": "Jakarta Selatan",
        "postal_code": "12190"
      },
      "courier": "jne",
      "payment_info": {
        "snap_token": "midtrans-snap-token-xyz-12345",
        "redirect_url": "https://app.sandbox.midtrans.com/snap/v2/vtweb/..."
      }
    }
  }
  ```

#### 3. Daftar Pesanan User (Riwayat Belanja)
- **Method & URL**: `GET /orders`
- **Auth**: `Bearer Token`
- **Response (200 OK)**: Mengembalikan array riwayat pesanan user.

#### 4. Detail Pesanan
- **Method & URL**: `GET /orders/{orderNumber}`  
  *(Contoh: `GET /orders/ORD-20260917-ABC123`)*
- **Auth**: `Bearer Token`
- **Status Order Yang Mungkin**:
  - `pending`: Menunggu pembayaran
  - `paid`: Pembayaran berhasil diverifikasi (Midtrans settlement)
  - `processing`: Sedang diproses / dikemas
  - `shipped`: Telah dikirim kurir
  - `delivered`: Barang telah diterima
  - `cancelled`: Dibatalkan
  - `expired`: Waktu pembayaran habis

---

## 💳 6. Panduan Menampilkan Pop-up Midtrans Snap di Frontend

### Langkah 1: Pasang Script Midtrans Snap di App
Tambahkan tag skrip Midtrans di file HTML atau `layout.tsx` (Next.js):
```html
<script 
  src="https://app.sandbox.midtrans.com/snap/snap.js" 
  data-client-key="SB-Mid-client-TESTKEY1234567890">
</script>
```

### Langkah 2: Panggil Snap Modal Saat Checkout Selesai
```javascript
async function handleCheckout() {
  const response = await api.post('/checkout', checkoutPayload);
  const { order_number, payment_info } = response.data.data;

  // Buka Pop-up Midtrans Snap
  window.snap.pay(payment_info.snap_token, {
    onSuccess: function (result) {
      console.log('Pembayaran Berhasil:', result);
      window.location.href = `/orders/${order_number}?status=success`;
    },
    onPending: function (result) {
      console.log('Menunggu Pembayaran (QRIS/VA dibuat):', result);
      window.location.href = `/orders/${order_number}?status=pending`;
    },
    onError: function (result) {
      console.error('Pembayaran Gagal:', result);
      alert('Pembayaran gagal, silakan coba lagi!');
    },
    onClose: function () {
      console.log('User menutup modal pembayaran sebelum bayar.');
    }
  });
}
```

---

## 📦 7. TypeScript Type Definitions Siap Pakai

Salin kode berikut ke `types/api.ts` di proyek frontend Anda:

```typescript
export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
}

export interface PaginatedData<T> {
  current_page: number;
  per_page: number;
  total: number;
  last_page: number;
  data: T[];
}

export interface User {
  id: number;
  name: string;
  email: string;
  phone_number?: string;
  role: 'customer' | 'admin';
  created_at?: string;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  description?: string;
  icon_url?: string;
  product_count?: number;
}

export interface Product {
  id: number;
  category_id: number;
  name: string;
  slug: string;
  description: string;
  price: number;
  stock: number;
  weight_grams: number;
  images: string[];
  metadata_info?: Record<string, any>;
  is_active: boolean;
  created_at: string;
  category?: Category | null;
}

export interface ShippingAddress {
  recipient_name: string;
  phone: string;
  address_line: string;
  city: string;
  postal_code: string;
}

export interface CheckoutItemPayload {
  product_id: number;
  quantity: number;
}

export interface CheckoutPayload {
  items: CheckoutItemPayload[];
  shipping_address: ShippingAddress;
  voucher_code?: string;
  courier?: string;
  notes?: string;
}

export interface OrderItem {
  id: number;
  product_id: number;
  product_name: string;
  price: number;
  quantity: number;
  subtotal: number;
}

export interface PaymentInfo {
  snap_token: string;
  redirect_url: string;
}

export interface Order {
  id: number;
  order_number: string;
  user_id: number;
  status: 'pending' | 'paid' | 'processing' | 'shipped' | 'delivered' | 'cancelled' | 'expired';
  subtotal: number;
  discount_amount: number;
  shipping_cost: number;
  total_amount: number;
  shipping_address: ShippingAddress;
  courier: string;
  notes?: string;
  created_at: string;
  items: OrderItem[];
  payment_info?: PaymentInfo | null;
}
```

---

## ⚡ 8. Contoh API Client Helper (Axios / Fetch)

File `lib/apiClient.ts`:

```typescript
import axios from 'axios';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://192.168.18.90:8000/api/v1';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Accept': 'application/json',
    'Content-Type': 'application/json',
  },
});

// Interceptor untuk menyisipkan Bearer Token secara otomatis
apiClient.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

// Interceptor untuk menangani error respons global (e.g. 401 Unauthorized)
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      if (typeof window !== 'undefined') {
        localStorage.removeItem('token');
        // window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);
```

---

## 🏪 8. Endpoint Khusus Mitra Penjual (Seller Center API)

Untuk membangun aplikasi atau portal penjual (Seller Center), gunakan rute `/api/v1/seller/*` dengan menyertakan token akun yang memiliki role `seller` atau `admin`.

### Akun Demo Mitra Penjual:
- **Email:** `seller@ecommerce.com`
- **Password:** `password123`
- **Toko Terdaftar:** `Tech Official Store`
- **Web Portal Live:** `http://localhost:8000/seller.html`

### Daftar Endpoint Seller:
| Method | Endpoint | Deskripsi |
| :--- | :--- | :--- |
| `GET` | `/api/v1/seller/profile` | Profil toko & data user penjual |
| `PUT` | `/api/v1/seller/profile` | Update nama, deskripsi, logo, alamat toko |
| `GET` | `/api/v1/seller/dashboard` | Statistik omset, pesanan baru, produk aktif, saldo |
| `GET` | `/api/v1/seller/products` | Katalog produk milik toko |
| `POST` | `/api/v1/seller/products` | Tambah produk baru ke toko |
| `PUT` | `/api/v1/seller/products/:id` | Update harga, stok, foto produk |
| `DELETE` | `/api/v1/seller/products/:id` | Nonaktifkan produk dari etalase |
| `GET` | `/api/v1/seller/orders` | Daftar pesanan masuk untuk produk toko |
| `PUT` | `/api/v1/seller/orders/:id/process` | Konfirmasi dan proses pesanan |
| `PUT` | `/api/v1/seller/orders/:id/ship` | Input nomor resi & kirim paket |
| `POST` | `/api/v1/seller/withdraw` | Ajukan penarikan saldo penjualan ke bank |

