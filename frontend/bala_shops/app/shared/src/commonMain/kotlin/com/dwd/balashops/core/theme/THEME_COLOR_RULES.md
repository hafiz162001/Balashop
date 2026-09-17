# Pedoman Sistem Warna & Tema Bala Shops (THEME_COLOR_RULES)

Dokumen ini menjelaskan arsitektur sistem warna, tokenisasi desain, dan aturan visual resmi untuk aplikasi **Bala Shops (Kotlin Multiplatform)**.

---

## 1. Identitas Brand & Filosofi Warna

Bala Shops mengangkat nama dari bahasa Sunda: **"Bala"** (berantakan, tumpah ruah, serba ada, gudang harta karun diskon).
Untuk membedakan diri secara tegas dari kompetitor utama di Indonesia:
- **Shopee**: Identik dengan warna Oranye.
- **Tokopedia**: Identik dengan warna Hijau.
- **Bala Shops**: Memilih identitas khas **Electric Royal Purple** (`#7C3AED`) dipadukan dengan aksen **Warm Amber Flash** (`#F59E0B`).

Filosofi kombinasi ini:
- **Electric Royal Purple (`#7C3AED`)**: Melambangkan keunikan, kreativitas, dan rasa penasaran saat berburu barang di tumpukan belanjaan (*treasure hunt*). Belum ada e-commerce besar di Indonesia yang menggunakan warna ini sebagai identitas utama.
- **Warm Amber Flash (`#F59E0B` & `#D97706`)**: Menggambarkan kehangatan gorengan bala-bala dan kemilau emas/voucher diskon yang menarik perhatian mata (titik fokus visual / *focal point*).

---

## 2. Struktur Berkas Tema

```
core/theme/
├── AppColors.kt           # Token warna mentah dan spektrum nuansa
├── AppTheme.kt            # Konfigurasi MaterialTheme (BalaShopsTheme)
└── THEME_COLOR_RULES.md   # Dokumentasi aturan dan panduan penggunaan
```

---

## 3. Rincian Token Warna (`AppColors.kt`)

| Token | Nilai Hex | Peruntukan Utama |
|---|---|---|
| `Primary` | `#7C3AED` (Violet 600) | Tombol utama, tab navigasi aktif, ikon utama |
| `PrimaryDark` | `#6D28D9` (Violet 700) | TopBar, status bar, header |
| `PrimaryDeep` | `#4C1D95` (Violet 900) | Latar belakang gradien banner promosi |
| `PrimaryLight` | `#8B5CF6` (Violet 500) | Indikator aktif pada mode gelap |
| `PrimaryContainer` | `#F5F3FF` (Violet 50) | Pill tab bar aktif, container badge lembut |
| `Accent` | `#F59E0B` (Amber 500) | Bintang ulasan, tag voucher promo, badge kilat |
| `AccentDark` | `#D97706` (Amber 600) | Teks harga produk dalam Rupiah |
| `TextPrimary` | `#0F172A` (Slate 900) | Teks judul utama dan teks tebal |
| `TextSecondary` | `#64748B` (Slate 500) | Teks deskripsi, label non-aktif |
| `Border` | `#E2E8F0` (Slate 200) | Garis tepi kartu dan kotak input |
| `Background` | `#F8FAFC` (Slate 50) | Latar belakang halaman aplikasi |

---

## 4. Panduan Implementasi Komponen (Anti-Slop & Liveliness)

1. **Tombol CTA (Aksi Utama)**:
   Gunakan kontainer `AppColors.Primary` dengan teks putih atau `AppColors.Accent` untuk penawaran kilat. Hindari gradien ungu-biru murah.
   
2. **Tab Navigasi Bawah (`AppBottomNavBar`)**:
   - Tab aktif menggunakan `AppColors.Primary` dengan efek pill background `AppColors.PrimaryContainer`.
   - Tab non-aktif menggunakan `AppColors.TextSecondary`.
   
3. **Banner Promosi (`HomePromoBannerView`)**:
   Gunakan gradien horizontal halus dari `AppColors.PrimaryDark` (`#6D28D9`) ke `AppColors.PrimaryDeep` (`#4C1D95`). Tombol klaim voucher menggunakan warna kontras tinggi (Putih atau Amber) agar langsung menjadi titik fokus (*focal point*).

4. **Harga Produk**:
   Teks harga produk pada katalog atau rincian item wajib menggunakan `AppColors.AccentDark` (`#D97706`) atau `AppColors.Primary` dengan bobot teks tebal (`FontWeight.Bold`).

5. **Bilah Atas & Aksi TopBar (`HomeHeaderSearchView`)**:
   - Permukaan header menggunakan `MaterialTheme.colorScheme.surface` (Putih pada mode terang).
   - Ikon aksi (Lonceng Notifikasi dan Keranjang Belanja) menggunakan `tint = MaterialTheme.colorScheme.onSurface` (`#0F172A` pada mode terang) agar selalu memiliki kontras tinggi dan tidak tenggelam.
   - Kotak pencarian menggunakan `AppColors.SurfaceLight` (`#F1F5F9`) dengan border halus untuk hierarki visual lembut.

---

## 5. Aksesibilitas & Catatan Teknis

- **Default Tema Aplikasi**: `BalaShopsTheme(darkTheme: Boolean = false)` diatur ke Mode Terang (*Light Mode*) secara default sehingga tampilan visual utama konsisten dengan brand identity toko.
- **Kontras Teks & Ikon**: Teks dan ikon aksi selalu merujuk ke token semantik seperti `onSurface`, memastikan keterbacaan optimal dan rasio kontras melebihi 4.5:1 (memenuhi standar WCAG AA).
- **Konsistensi**: Seluruh komponen baru dilarang menuliskan `Color(0xFF...)` sembarangan jika warna tersebut mewakili token tema, wajib merujuk ke `AppColors` atau `MaterialTheme.colorScheme`.

