# PENJELASAN ARSITEKTUR AUTH CUBIT (`presentation/cubit`)

Dokumen ini menjelaskan alur kerja state management berbasis Cubit untuk modul autentikasi aplikasi **Bala Shops**.

---

## 📌 Berkas Terkait

- **`AuthState.kt`**: Model state tunggal (immutable data class) yang memuat status operasi (`AuthStatus`), data sesi pengguna (`session`), status visibilitas kata sandi, dan notifikasi pesan.
- **`AuthCubit.kt`**: Business logic component yang mengelola mutasi state autentikasi menggunakan `StateFlow`.

---

## ⚙️ Alur Kerja Logika & Transisi State

1. **State Awal (`AuthStatus.INITIAL`):**
   - Diinisialisasi saat halaman dibuka. Sesi dicek melalui `checkSession()` untuk mendeteksi apakah token pengguna masih aktif di penyimpanan lokal.

2. **Eksekusi Login (`login`):**
   - Mengubah status ke `AuthStatus.LOADING`.
   - Menghapus pesan error/sukses sebelumnya (`errorMessage = ""`).
   - Memanggil `LoginUseCase(LoginParams(email, password))`.
   - Jika gagal: status berubah ke `AuthStatus.ERROR` disertai `errorMessage`.
   - Jika sukses: status berubah ke `AuthStatus.SUCCESS`, menyimpan sesi, dan mengisi `successMessage`.

3. **Eksekusi Registrasi (`register`):**
   - Mengubah status ke `AuthStatus.LOADING`.
   - Memanggil `RegisterUseCase(RegisterParams(...))`.
   - Memberikan umpan balik sukses / kegagalan dengan pola fungsional `fold`.

4. **UI Toggle Controls:**
   - `togglePasswordVisibility()` & `toggleConfirmationVisibility()` mengontrol opsi lihat/sembunyikan kata sandi secara aman tanpa memicu re-render seluruh halaman secara berlebihan.
