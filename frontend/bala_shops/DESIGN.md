# Design System & Token Guidelines (Bala Shops)

> Dokumen ini menjadi referensi visual agar antarmuka **Bala Shops** memiliki identitas merek yang kuat, dinamis, hidup (*alive*), dan tidak terjebak pada template AI generik maupun tampilan yang kaku (*sterile*).

---

## 1. Palet Warna (Color Palette)

- **Primary Brand (Deep Navy / Slate)**:
  - Digunakan untuk judul utama, navigasi bar, dan struktur visual primer.
  - Memberikan kesan kredibel, profesional, dan solid.
- **Deliberate Accent (Vibrant Amber / Coral)**:
  - Satu aksen yang disengaja. Digunakan secara terukur hanya pada momen penting: **Harga Produk**, **Badge Diskon/Rating**, dan **Tombol Tambah ke Keranjang**.
  - Dilarang menempatkan warna aksen di semua sudut agar tidak kehilangan fungsi penarik perhatian (*focal point*).
- **Background & Surfaces**:
  - Background: Netral hangat (`#F8FAFC`), bukan putih silau polos dan bukan hitam pekat tanpa alasan.
  - Surface Card: Putih (`#FFFFFF`) dengan sentuhan border halus (`#E2E8F0` / `outlineVariant`).

---

## 2. Tipografi & Hierarki Teks

| Elemen | Gaya Tipografi | Berat (Weight) | Penggunaan |
| :--- | :--- | :--- | :--- |
| **Headline** | `headlineMedium` / `24sp` | Bold (700) | Judul halaman & nama toko |
| **Product Title** | `titleMedium` / `16sp` | SemiBold (600) | Nama produk (maks 2 baris) |
| **Price** | `titleLarge` / `18sp` | Bold (700) + Warna Aksen | Nilai harga dalam Rupiah |
| **Body / Desc** | `bodySmall` / `13sp` | Normal (400) | Ringkasan deskripsi produk |
| **Caption / Stock**| `labelSmall` / `11sp` | Medium (500) | Status stok & kategori |

---

## 3. Ritme & Spacing (8dp Grid)

- **Spacing Dasar**: Kelipatan 4dp / 8dp (`4.dp`, `8.dp`, `12.dp`, `16.dp`, `24.dp`).
- **Padding Kartu**: `16.dp` horizontal, `12.dp` internal padding.
- **Batas Maksimum Layar Lebar**: Gunakan `ResponsiveContainer(maxWidth = 840.dp)` agar saat dibuka di Tablet, Desktop, atau Web tampilan tetap terkonsentrasi di tengah dan nyaman dibaca.

---

## 4. Komponen & Mikro-Interaksi

- **Ikon**: Selalu gunakan ikon vektor resmi Material (`Icons.Default.*` / vector drawables), bukan emoji karakter teks.
- **Umpan Balik Sentuhan**: Setiap kartu produk memiliki efek `clickable` dengan umpan balik ripple visual dan sedikit penyesuaian elevasi.
- **Transisi State**: Perubahan antara shimmer loading menuju daftar produk menggunakan transisi halus untuk pengalaman pengguna yang menyenangkan.
