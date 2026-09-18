# Arsitektur & Aturan Modul Jaringan (Ktor HTTP Client)

Dokumen ini menjelaskan desain dan aturan modul jaringan pada aplikasi **Bala Shops** yang menggunakan **Ktor Client Multiplatform** sebagai lapisan transport HTTP.

---

## 1. Komponen Utama

| Berkas | Peran |
|---|---|
| `HttpClientFactory.kt` | Factory fungsi `createHttpClient()` yang menghasilkan singleton `HttpClient` Ktor yang sudah terkonfigurasi. |
| `ApiResponse.kt` | Data class generik `ApiResponse<T>` dan `PaginatedData<T>` yang memetakan struktur JSON respons backend. |

---

## 2. Konfigurasi HttpClient

Client dikonfigurasi dengan:

- **ContentNegotiation**: Serialisasi/deserialisasi JSON otomatis menggunakan `kotlinx.serialization` dengan opsi `ignoreUnknownKeys = true` dan `isLenient = true` agar toleran terhadap field baru dari backend.
- **HttpTimeout**: Timeout request 30 detik, connect 15 detik, dan socket 30 detik untuk menangani jaringan lambat.
- **Default Header**: `Content-Type: application/json` pada setiap request.

---

## 3. Alur Request & Error Handling

```
ProductRemoteDataSourceImpl / AuthRemoteDataSourceImpl
    |
    v
HttpClient.get(...) / HttpClient.post(...)
    |
    v (jika status != 2xx)
toAppException() --> AppException.ServerException / NetworkException
    |
    v
ProductRepositoryImpl (menangkap AppException, mengonversi ke Failure)
    |
    v
ProductCubit (menerima Failure, menampilkan state Error di UI)
```

---

## 4. Struktur Respons Backend

Backend mengembalikan dua bentuk respons:

### A. Respons Tunggal (Login, Register, Detail Produk)
```json
{
  "success": true,
  "message": "Login berhasil.",
  "data": { ... }
}
```

### B. Respons Paginasi (Daftar Produk)
```json
{
  "success": true,
  "data": {
    "current_page": 1,
    "per_page": 12,
    "total": 4,
    "last_page": 1,
    "data": [ ... ]
  }
}
```

---

## 5. Cara Menambahkan Endpoint Baru

1. Tambahkan path ke `ApiEndpoints.kt`.
2. Panggil `client.get(...)` atau `client.post(...)` di DataSource terkait.
3. Gunakan `ApiResponse<TipeData>` sebagai tipe return dari `client.body<>()`.
4. Tangani exception via `toAppException()` jika status bukan 2xx.
5. **JANGAN** tambahkan logika domain atau business rules di dalam DataSource.
