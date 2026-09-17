# Aturan & Panduan Sistem Lokalisasi Multi-Bahasa (id.json & en.json)

Dokumen ini menjelaskan arsitektur sistem lokalisasi multi-bahasa pada aplikasi **Bala Shops** yang mengadopsi pola arsitektur **Islamic Kit Mobile**.

---

## 1. Tanggung Jawab Modul Lokalisasi

Modul ini bertanggung jawab untuk:
1. Menghilangkan hardcoded teks pada seluruh komponen antarmuka (*presentation layer*).
2. Memisahkan teks aplikasi ke dalam berkas terjemahan terpusat `id.json` (Bahasa Indonesia) dan `en.json` (English).
3. Mendukung pergantian bahasa dinamis saat aplikasi berjalan (*runtime*) dengan efek pembaruan tampilan instan (*reactive recomposition*).
4. Menyediakan mekanisme fallback aman apabila sebuah teks belum memiliki terjemahan.

---

## 2. Struktur Berkas & Komponen

| Berkas / Direktori | Peran Utama |
|---|---|
| `composeResources/files/lang/id.json` | Kamus data bahasa utama (Bahasa Indonesia) dalam format JSON key-value. |
| `composeResources/files/lang/en.json` | Kamus data bahasa internasional (English) dengan struktur key yang identik. |
| `AppLocale.kt` | Manajer lokalisasi yang mengelola state `currentLanguage`, registrasi kamus, fungsi lookup `tr(key, args)`, dan parser JSON ringan. |

---

## 3. Alur Kerja Logika Terjemahan (Step-by-Step)

### A. Pengambilan String di Komponen Tampilan (`@Composable`)
Cukup panggil fungsi `tr(key)` di dalam kode Composable:
```kotlin
// Contoh sederhana tanpa argumen:
Text(text = tr("nav_home"))

// Contoh dengan argumen dinamis:
Text(text = tr("home_voucher_claimed", "code" to "HEMAT50RB"))
Text(text = tr("product_stock_left", "count" to 5))
```

### B. Mekanisme Resolusi & Fallback
Ketika `tr(key)` dipanggil:
1. Mencari key pada kamus bahasa aktif saat ini (`currentLanguage`).
2. Jika tidak ditemukan, mencari pada kamus default Bahasa Indonesia (`"id"`).
3. Jika masih tidak ditemukan, mencari pada kamus Bahasa Inggris (`"en"`).
4. Jika tidak ada di semua kamus, mengembalikan nama `key` itu sendiri sehingga aplikasi tidak pernah mengalami *crash* akibat *missing translation*.

### C. Alur Pergantian Bahasa di Runtime
```kotlin
// Mengganti bahasa ke Bahasa Inggris
AppLocale.setLanguage("en")

// Mengganti bahasa kembali ke Bahasa Indonesia
AppLocale.setLanguage("id")
```
Karena `currentLanguage` berbasis `mutableStateOf`, Compose otomatis mendeteksi perubahan state dan me-recompose seluruh layar secara seketika.

---

## 4. Cara Menambahkan Bahasa Baru (Skalabilitas)

Untuk menambahkan bahasa baru (misalnya Bahasa Arab `ar.json` atau Spanyol `es.json`):
1. Cukup buat berkas baru di: `composeResources/files/lang/ar.json`.
2. Salin seluruh key dari `id.json` dan terjemahkan nilainya.
3. Muat atau pilih bahasa baru tersebut secara dinamis:
   ```kotlin
   AppLocale.setLanguage("ar")
   ```
   Sistem akan otomatis membaca berkas `files/lang/ar.json` via Compose Resources (`Res.readBytes`), mem-parsingnya, dan memperbarui seluruh teks aplikasi tanpa perlu mengubah satu baris pun kode di `AppLocale.kt`!
