# ATURAN KONFIGURASI API BALA SHOPS (`config/api`)

Dokumen ini menjelaskan struktur dan tata kelola konfigurasi koneksi API pada aplikasi **Bala Shops**, mengadopsi standarisasi yang diterapkan pada project **Islamic Kit** (`lib/config/api/`).

---

## 📌 Berkas & Tanggung Jawab

- **`BalaShopApi.kt`**: Interface kontrak utama yang mendefinisikan properti wajib: `baseUrl`, `environment`, dan `timeoutMs`.
- **`ProdBalaShopApi.kt`**: Implementasi konfigurasi environment **Production** yang mengarah ke server publik (`https://e-comerce-combo.vercel.app/api/v1`).
- **`DevBalaShopApi.kt`**: Implementasi konfigurasi environment **Development** untuk pengujian lokal (`http://192.168.18.90:8000/api/v1`).
- **`ApiEndpoints.kt`**: Objek terpusat yang menyimpan seluruh string path endpoint REST API agar tidak ada *hardcoded string* tercecer di datasource.

---

## ⚙️ Cara Kerja & Alur Integrasi

1. **Abstraksi Environment:**
   Lapisan data (misal: `AuthRemoteDataSource`) tidak boleh menuliskan URL secara langsung. Data source menerima dependensi `BalaShopApi` melalui konstruktor.
2. **Injeksi Dependensi:**
   Pada file `core/di/AppModule.kt`, kita mendaftarkan instance `BalaShopApi` (misalnya `ProdBalaShopApi`) sebagai singleton:
   ```kotlin
   AppInjector.registerSingleton<BalaShopApi> { ProdBalaShopApi }
   ```
3. **Penyusunan URL Lengkap:**
   Ketika melakukan request HTTP:
   ```kotlin
   val fullUrl = "${api.baseUrl}${ApiEndpoints.AUTH_LOGIN}"
   ```

---

## 💡 Penanganan Kasus Khusus (Edge Cases)

- **Pergantian Environment:** Jika ingin beralih ke server development, cukup ubah binding di `AppModule.kt` menjadi `DevBalaShopApi` tanpa menyentuh kode bisnis di datasource.
- **Trailing Slash:** Base URL selalu diakhiri tanpa slash (`/api/v1`) dan setiap endpoint diawali dengan slash (`/auth/login`) untuk mencegah duplikasi atau kehilangan pemisah path.
