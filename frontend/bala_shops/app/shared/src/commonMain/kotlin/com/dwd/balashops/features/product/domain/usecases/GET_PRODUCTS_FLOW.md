# ALUR PENGAMBILAN DAFTAR PRODUK (GET PRODUCTS FLOW)

Dokumen ini menjelaskan alur kerja bisnis usecase `GetProductsUseCase` pada fitur Produk.

## Berkas yang Terkait
- `GetProductsUseCase.kt` (Logika eksekusi usecase)
- `ProductRepository.kt` (Kontrak repositori di domain)
- `ProductEntity.kt` (Struktur entitas bisnis)

## Alur Logika Eksekusi
1. **Pemanggilan dari Presenter/Cubit:**
   - `ProductCubit` memanggil `getProductsUseCase(GetProductsParams(forceRefresh = ...))`.
2. **Validasi & Parameter:**
   - Parameter `forceRefresh: Boolean` menentukan apakah data wajib dimuat ulang dari jaringan (network) atau cukup mengambil dari cache lokal jika tersedia.
3. **Delegasi ke Repository:**
   - UseCase mendelegasikan pemanggilan ke `ProductRepository.getProducts(forceRefresh)`.
4. **Hasil Pengembalian (`Either`):**
   - Mengembalikan `Either.Right(List<ProductEntity>)` jika berhasil.
   - Mengembalikan `Either.Left(Failure)` jika terjadi gangguan (misal: koneksi terputus).

## Contoh Input dan Output
```kotlin
// Input:
val params = GetProductsParams(forceRefresh = true)

// Output Sukses:
Either.Right(
    listOf(
        ProductEntity(
            id = "prod-1",
            name = "Sepatu Sneaker Sport",
            description = "Sepatu olahraga ringan dan nyaman",
            price = 450000.0,
            formattedPrice = "Rp 450.000",
            category = "Sepatu",
            rating = 4.8,
            stock = 25
        )
    )
)

// Output Gagal:
Either.Left(Failure.NoInternetFailure())
```

## Catatan & Kasus Khusus (Edge Cases)
- **Kondisi Tanpa Data:** Jika repositori mengembalikan daftar kosong, usecase tetap mengembalikan `Either.Right(emptyList())`, bukan dianggap sebagai error/failure.
