# ALUR REPOSITORI PRODUK (PRODUCT REPOSITORY FLOW)

Dokumen ini menjelaskan implementasi `ProductRepositoryImpl` yang menjembatani lapisan Data dan Domain pada fitur Produk.

## Berkas yang Terkait
- `ProductRepositoryImpl.kt` (Implementasi logika pengambilan dan sinkronisasi data)
- `ProductRepository.kt` (Interface di domain layer)
- `ProductRemoteDataSource.kt` & `ProductLocalDataSource.kt`

## Alur Pengambilan Data & Sinkronisasi
1. **Cek Ketersediaan Cache:**
   - Jika `forceRefresh` bernilai `false`, sistem memeriksa `localDataSource.getCachedProducts()`.
   - Apabila data ditemukan di cache, data langsung dikonversi menjadi `ProductEntity` dan dikembalikan dalam `Either.Right`.
2. **Pengambilan dari Jaringan (Remote):**
   - Jika cache kosong atau `forceRefresh == true`, data diambil dari `remoteDataSource.fetchProducts()`.
   - Data berhasil yang diperoleh segera disimpan ke dalam cache lokal (`localDataSource.cacheProducts`).
3. **Penanganan Error:**
   - Exception yang dilempar dari data source (`ServerException`, `NetworkException`, dll.) ditangkap menggunakan blok `try-catch`.
   - Exception tersebut dipetakan ke objek `Failure` terkait (`RemoteFailure`, `NoInternetFailure`, dll.) dan dikembalikan sebagai `Either.Left(Failure)`.
   - `CancellationException` tidak ditangkap agar pembatalan coroutine tetap berjalan normal.

## Catatan Tambahan
- Logika pemetaan data (`toEntity()`) dilakukan saat data melintasi batas batas lapisan (data layer menuju domain layer), memastikan domain layer tidak tercemar oleh struktur model eksternal API.
