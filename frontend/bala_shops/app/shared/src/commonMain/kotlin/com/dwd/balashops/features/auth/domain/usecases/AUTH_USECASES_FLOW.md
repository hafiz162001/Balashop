# ALUR LOGIKA USECASES AUTENTIKASI (`domain/usecases`)

Dokumen ini menjelaskan alur kerja, validasi, dan penanganan kegagalan pada seluruh UseCase autentikasi pengguna di aplikasi **Bala Shops**.

---

## 📌 Berkas Terkait

- **`LoginUseCase.kt`**: Mengeksekusi verifikasi kredensial akun pengguna (email dan kata sandi).
- **`RegisterUseCase.kt`**: Mendaftarkan akun baru dengan verifikasi kecocokan konfirmasi kata sandi dan panjang karakter.
- **`GetCurrentSessionUseCase.kt`**: Memeriksa ketersediaan token sesi login aktif dari penyimpanan lokal.
- **`LogoutUseCase.kt`**: Menghapus sesi dan token pengguna dari penyimpanan lokal.

---

## ⚙️ Alur Kerja & Langkah-Langkah Validasi

1. **`LoginUseCase`:**
   - Memastikan `email` dan `password` tidak kosong (`isBlank()`).
   - Melakukan pemangkasan spasi (`trim()`) pada email.
   - Meneruskan ke `AuthRepository.login(email, password)`.
   - Mengembalikan `Either<Failure, AuthResultEntity>`.

2. **`RegisterUseCase`:**
   - Memvalidasi kelengkapan nama, email, nomor telepon, dan kata sandi.
   - Memeriksa batas minimal kata sandi (minimal 6 karakter).
   - Memverifikasi kesamaan antara `password` dan `passwordConfirmation`. Jika tidak sama, langsung mengembalikan `Failure.ValidationFailure` tanpa membuang kuota request ke server.
   - Mengirim payload pendaftaran ke `AuthRepository.register(...)`.

3. **`GetCurrentSessionUseCase` & `LogoutUseCase`:**
   - Menjamin bahwa state autentikasi aplikasi dapat dipulihkan saat aplikasi pertama kali dibuka, dan dibersihkan saat user memilih keluar.

---

## 💡 Penanganan Kasus Khusus (Edge Cases)

- **Validasi Cepat di Sisi Klien:** Menghindarkan panggilan jaringan yang sia-sia jika input pengguna jelas tidak lengkap atau konfirmasi kata sandi keliru.
- **Hasil Terbungkus Either:** Tidak ada exception tak tertangkap yang lolos ke Cubit atau UI, menjamin stabilitas aplikasi.
