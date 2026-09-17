# Aturan & Panduan Keamanan Aplikasi (Anti-Tamper & Obfuscation)

Dokumen ini menjelaskan arsitektur keamanan, proteksi bytecode, dan verifikasi integritas runtime pada aplikasi Android **Bala Shops**.

---

## 1. Tanggung Jawab Modul Keamanan

Modul ini bertanggung jawab mencegah:
1. **Dekomplikasi & Pembacaan Kode Terbuka**: Mengacak bytecode class, fungsi, dan variabel menggunakan R8/ProGuard.
2. **Re-packaging / Modifikasi APK**: Menolak aplikasi bajakan yang di-rebuild dan di-sign ulang menggunakan keystore pihak ketiga.
3. **Man-in-the-Middle (MitM) & Sniffing**: Memblokir lalu lintas HTTP biasa (*cleartext*) dan menolak sertifikat root pengguna (seperti Burp Suite / Charles Proxy).
4. **Eksekusi di Lingkungan Berbahaya**: Mendeteksi perangkat yang di-root (*superuser*) atau proses yang sedang dipasang debugger untuk rekayasa balik.

---

## 2. Rincian Komponen & Berkas

| Berkas | Peran Utama |
|---|---|
| `AppSecurityManager.kt` | Utilitas verifikasi integritas: Sidik jari SHA-256 penandatangan APK, deteksi biner root (`su`), dan deteksi debugger terpasang. |
| `network_security_config.xml` | Kebijakan jaringan sistem Android: Melarang cleartext HTTP di domain produksi dan membatasi sertifikat otoritas hanya ke sistem Android. |
| `proguard-rules.pro` | Aturan R8 compiler untuk mengacak bytecode (*obfuscation*), menghapus kode logcat debug otomatis, dan memelihara model data serialization. |
| `AndroidManifest.xml` | Menegakkan `android:allowBackup="false"` agar database dan token lokal tidak dapat diekstraksi via `adb backup`. |

---

## 3. Alur Kerja Logika Keamanan (Step-by-Step)

### A. Alur Verifikasi Sertifikat (Anti-Rebuild)
1. Saat aplikasi dijalankan, `AppSecurityManager.getActiveSignatureSha256(context)` membaca sertifikat aplikasi dari `signingInfo` / `PackageManager`.
2. Menghitung nilai hash SHA-256 dalam format heksadesimal pemisah titik dua (contoh: `A1:B2:C3:...`).
3. Membandingkannya dengan hash keystore rilis resmi pengembang.
4. **Hasil**:
   - Jika APK dimodifikasi menggunakan APKTool lalu di-sign ulang dengan keystore penyerang, nilai SHA-256 tidak akan cocok.
   - Aplikasi dapat mengambil tindakan tegas (misalnya membatasi akses transaksi atau keluar dari aplikasi).

### B. Alur Deteksi Root & Debugger
1. Memeriksa `Build.TAGS` apakah mengandung penanda firmware modifikasi (`test-keys`).
2. Memeriksa daftar lokasi file biner umum `su` (`/system/bin/su`, `/system/xbin/su`, `/data/local/su`).
3. Memeriksa apakah `Debug.isDebuggerConnected()` bernilai `true` (indikasi proses sedang dianalisis secara dinamis).

---

## 4. Contoh Konkret Sidik Jari & Pengujian

### Contoh Format SHA-256
```
8E:63:F1:09:A4:71:B2:89:33:DE:54:19:62:DF:AA:05:8B:22:91:FA:B5:12:30:19:10:FF:28:C2:59:71:36:55
```

### Cara Mendapatkan SHA-256 dari Keystore Rilis
Jalankan perintah keytool pada komputer pengembang:
```bash
keytool -list -v -keystore release-key.jks -alias balashops
```
Salin nilai `Certificate fingerprints: SHA256` dan pasang sebagai nilai acuan verifikasi di aplikasi atau divalidasi oleh backend API saat login.

---

## 5. Catatan & Prinsip Pertahanan Berlapis (Defense in Depth)

1. **Client is Always Untrusted**:
   Meskipun aplikasi mobile telah diproteksi dengan R8 dan signature check, penyerang tingkat lanjut dengan Frida dapat mem-bypass pengecekan di memori. Oleh karena itu, **validasi harga, stok, kupon diskon, dan status pembayaran WAJIB dilakukan ulang oleh server backend**.
2. **Lingkungan Pengembangan (Debug Mode)**:
   Pada mode debug, `expectedReleaseSha256` dapat dibiarkan kosong agar proses *hot reload* dan testing di emulator pengembang tetap berjalan lancar tanpa terblokir.
