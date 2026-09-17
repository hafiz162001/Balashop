# ALUR IMPLEMENTASI REPOSITORY AUTENTIKASI (`data/repositories`)

Dokumen ini menjelaskan jembatan integrasi data antara `AuthDataSource` dan `AuthDomain` pada aplikasi **Bala Shops**.

---

## 📌 Berkas Terkait

- **`AuthRepositoryImpl.kt`**: Implementasi dari kontrak domain `AuthRepository`. Mengoordinasikan data remote dan local serta mengonversi `AppException` menjadi `Failure`.

---

## ⚙️ Alur Kerja & Langkah-Langkah

1. **Konversi Model ke Entity (`toEntity()`):**
   - Data mentah yang dikembalikan oleh datasource berbentuk `AuthResponseModel` dan `UserModel`.
   - `AuthRepositoryImpl` bertanggung jawab memetakan objek data tersebut ke tipe domain murni `AuthResultEntity` dan `UserEntity`.

2. **Penyimpanan Sesi Otomatis:**
   - Setiap kali proses `login` atau `register` berhasil diselesaikan, repository langsung meneruskan payload ke `AuthLocalDataSource.saveSession()` agar status login pengguna persisten.

3. **Penanganan Error Terkendali (Functional Error Handling):**
   - `AppException.ServerException` (seperti 401 Unauthenticated atau 422 Validation Error) ditransformasikan menjadi `Failure.RemoteFailure(code, message)`.
   - `AppException.NetworkException` (gangguan koneksi) ditransformasikan menjadi `Failure.NoInternetFailure`.
   - Semua kegagalan dibungkus rapi ke dalam `Either.Left` dan nilai sukses ke dalam `Either.Right`.

4. **Dukungan `bypassLogin` dari `AppEnv`:**
   - Pada metode `getCurrentSession()`, jika tidak ada sesi tersimpan namun flag `AppEnv.bypassLogin` aktif, repository otomatis menyimulasikan sesi login customer demo untuk mempercepat pengujian antarmuka tanpa blokade manual.
