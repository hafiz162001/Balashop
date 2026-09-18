# ALUR DATA SOURCE AUTENTIKASI (`data/datasources`)

Dokumen ini menguraikan tanggung jawab dan alur interaksi antarmuka data pada fitur autentikasi aplikasi **Bala Shops**.

---

## 📌 Berkas Terkait

- **`AuthRemoteDataSource.kt`**: Bertanggung jawab melakukan komunikasi jaringan ke backend REST API (`/auth/login` dan `/auth/register`). Menerima dependensi `BalaShopApi` untuk resolusi base URL dinamis.
- **`AuthLocalDataSource.kt`**: Bertanggung jawab mengelola penyimpanan sesi token dan data profil akun pengguna aktif di memori / cache lokal.

---

## ⚙️ Alur Kerja & Langkah-Langkah

1. **Pemanggilan `login`:**
   - Menerima `LoginRequestModel` (email & password).
   - Memanggil endpoint POST `/auth/login` pada base URL yang dikonfigurasi.
   - Melempar `AppException.ServerException` (401) jika kredensial tidak cocok.
   - Mengembalikan `AuthResponseModel` jika otentikasi berhasil.

2. **Pemanggilan `register`:**
   - Menerima `RegisterRequestModel` (name, email, phone, password, password confirmation).
   - Mengirim request ke endpoint POST `/auth/register`.
   - Mengembalikan data pengguna baru beserta token JWT bertipe Bearer.

3. **Penyimpanan Sesi Lokal:**
   - Setelah respons sukses diterima, `AuthRepository` memanggil `AuthLocalDataSource.saveSession(authResponse)` agar sesi tetap tersimpan dan tidak perlu login berulang kali.

---

## 💡 Penanganan Kasus Khusus (Edge Cases)

- **Network Latency & Timeout:** Pemanggilan jarak jauh dilindungi batas waktu timeout yang diatur pada `BalaShopApi.timeoutMs`.
- **Session Cleanup saat Logout:** Fungsi `clearSession()` menjamin token dan data identitas lama terhapus sepenuhnya saat pengguna keluar.
