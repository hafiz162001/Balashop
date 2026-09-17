# ALUR PENGELOLAAN SUMBER DATA PRODUK (PRODUCT DATASOURCE FLOW)

Dokumen ini menjelaskan pembagian tanggung jawab dan alur pada subfolder `datasources` untuk fitur Produk.

## Berkas yang Terkait
- `ProductRemoteDataSource.kt` (Pengambilan data dari jaringan/API eksternal)
- `ProductLocalDataSource.kt` (Pengelolaan cache / penyimpanan data lokal)

## Pembagian Tanggung Jawab (Separation of Concerns)
Sesuai dengan aturan dekomposisi berkas (File Length & Decomposition Rules), sumber data dipisah berdasarkan domain concern:
1. **Remote Data Source:**
   - Bertanggung jawab memanggil endpoint server / backend (misalnya REST API atau Ktor Client).
   - Melempar `AppException.ServerException` atau `AppException.NetworkException` jika terjadi kegagalan transmisi data.
2. **Local Data Source:**
   - Bertanggung jawab menyimpan daftar produk ke dalam memori atau database lokal (SQLDelight/Room).
   - Berfungsi sebagai mekanisme *offline-first* atau *fast retrieval* untuk mengurangi konsumsi kuota pengguna.

## Contoh Alur
1. `ProductRepositoryImpl` memanggil `ProductLocalDataSource.getCachedProducts()`.
2. Jika cache kosong atau pengguna meminta refresh (`forceRefresh = true`), repository memanggil `ProductRemoteDataSource.fetchProducts()`.
3. Hasil dari remote disimpan kembali ke `ProductLocalDataSource.cacheProducts(...)`.

## Catatan & Edge Cases
- **Simulasi Delay:** Pada tahap awal pengembangan tanpa backend aktif, remote data source menyimulasikan latensi menggunakan `delay()` agar efek loading/shimmer pada UI dapat diverifikasi.
