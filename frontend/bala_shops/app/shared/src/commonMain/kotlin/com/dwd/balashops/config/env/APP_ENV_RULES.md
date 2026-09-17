# ATURAN & PANDUAN ENVIRONMENT (`config/env`)

Folder ini memuat konfigurasi toggle runtime dan flag pengujian untuk aplikasi **Bala Shops Mobile**, mengadopsi standarisasi dari project **Islamic Kit** (`lib/config/env/`).

---

## 📌 Berkas & Tanggung Jawab

- **`AppEnv.kt`**: Memuat object `AppEnv` dengan properti flag runtime untuk mengontrol alur aplikasi saat tahap pembuatan kode, pengujian otomatis, maupun distribusi rilis.

---

## ⚙️ Daftar Flags & Penjelasan

### 1. `bypassLogin: Boolean`
- **Tujuan**: Memungkinkan pengembang mengakses antarmuka yang memerlukan sesi akun (seperti halaman profil atau proses checkout) tanpa harus melewati layar login terlebih dahulu.
- **Standar Rilis**: Wajib bernilai `false` pada build rilis final.

### 2. `useMockFallback: Boolean`
- **Tujuan**: Memberikan respons cadangan jika server API tidak dapat dijangkau (misal saat offline atau cold start), sehingga pengujian antarmuka tetap berjalan lancar.
- **Standar Rilis**: Diset `false` untuk memastikan data selalu bersumber dari backend.

### 3. `enableDebugLogs: Boolean`
- **Tujuan**: Menampilkan detail log transisi Cubit dan pemanggilan DataSource ke terminal.
