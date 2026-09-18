# EXPLANATION TENTANG LOGIKA PRODUCT CUBIT

Dokumen ini menjelaskan alur *State Management* (menggunakan `Cubit`) untuk fitur Produk di dalam aplikasi toko online Bala Shops.

## Berkas yang Terkait
- `ProductCubit.kt` (Logika bisnis dan pemancar state)
- `ProductState.kt` (Status data dan kueri tampilan)

## Alur State (Status)
1. **Initial State:**
   Saat pertama kali dibuat, cubit berada pada status `ProductStatus.INITIAL` dengan daftar produk kosong.
   
2. **Pemuatan Data (`fetchProducts`):**
   Fungsi `fetchProducts(forceRefresh)` dipanggil saat inisialisasi halaman atau saat refresh.
   - Mengubah status menjadi `ProductStatus.LOADING`.
   - Menjalankan `GetProductsUseCase`.
   - **Sukses:** Status menjadi `ProductStatus.LOADED`, menyimpan `products` dan menyaring `filteredProducts`.
   - **Gagal:** Status menjadi `ProductStatus.ERROR` disertai pesan kegagalan `errorMessage`.

3. **Pencarian Produk (`search`):**
   Fungsi `search(query)` dipanggil saat teks pencarian berubah.
   - Memfilter daftar produk lokal berdasarkan nama, deskripsi, atau kategori tanpa perlu memicu *loading state* ulang ke server.

4. **Penyaringan Kategori (`selectCategory`):**
   Memungkinkan pengguna memilih kategori produk (misal: "Pakaian", "Sepatu").
   - Mengetuk kategori yang sama untuk kedua kalinya akan membatalkan filter (*toggle off*).

## Contoh Nilai State
```kotlin
ProductState(
    status = ProductStatus.LOADED,
    products = listOf(...),
    filteredProducts = listOf(...),
    searchQuery = "sepatu",
    selectedCategory = "Sepatu",
    errorMessage = ""
)
```

## Catatan Tambahan
- `ProductCubit` sepenuhnya terisolasi dari komponen UI, memudahkan penulisan unit test tanpa mock Compose runtime.
