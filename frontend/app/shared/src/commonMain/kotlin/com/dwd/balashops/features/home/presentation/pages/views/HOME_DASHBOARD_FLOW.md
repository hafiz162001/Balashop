# ALUR KERJA DASHBOARD HOME & BOTTOM NAVIGATION BAR (`features/home`)

Dokumen ini menjelaskan rancangan tata kelola antarmuka **Home Dashboard** bergaya aplikasi e-commerce modern (Shopee & Tokopedia) pada aplikasi **Bala Shops**, dirancang dengan mematuhi prinsip Clean Architecture + Cubit serta standar Anti-Slop (Anti-Kaku & Anti-Steril).

---

## 📌 Berkas Terkait

- **`HomePage.kt`**: *Thin composition root* yang mengatur `Scaffold`, integrasi `AppBottomNavBar`, dan pertukaran tampilan tab aktif.
- **`HomeHeaderSearchView.kt`**: Header bilah pencarian interaktif yang dilengkapi dengan ikon notifikasi dan keranjang belanja beserta badge counter.
- **`HomePromoBannerView.kt`**: Banner promosi belanja dengan visual elegan dan tombol klaim voucher instan (`FLASHDEAL`).
- **`HomeCategoryChipsView.kt`**: Filter kategori horizontal yang responsif terhadap seleksi aktif.
- **`HomeProductGridView.kt`**: Grid 2-kolom kartu produk e-commerce dengan gambar, harga Rupiah terformat, indikator rating, badge sisa stok, dan tombol cepat beli.
- **`CategoryTabView.kt`**: Tampilan khusus untuk menjelajahi katalog per kategori.
- **`CartTabView.kt`**: Tampilan ringkasan keranjang belanja siap checkout.
- **`OrdersTabView.kt`**: Tampilan riwayat pesanan belanja dan pelacakan transaksi.
- **`ProfileTabView.kt`**: Tampilan profil pengguna dan tombol keluar (*Logout*).

---

## 🎨 Penerapan Prinsip Anti-Slop

1. **Titik Fokus (Focal Point):**
   - Header pencarian tetap terlihat jelas saat pertama kali membuka aplikasi.
   - Banner penawaran promo memiliki aksen warm amber yang berpadu dengan deep slate `#0F172A`, menghindari gradien ungu-biru murahan.
2. **Kelengkapan State:**
   - Halaman produk mengimplementasikan status Shimmer saat memuat data, status Kosong (*Empty View*) jika pencarian tidak ditemukan, dan pesan Error dengan tombol coba lagi.
3. **Micro-interactions:**
   - Navigasi tab bawah (*Bottom Navigation Bar*) memiliki umpan balik sentuhan (*ripple effect*) dan animasi transisi warna halus saat tab dipilih.
   - Kartu produk memiliki border halus 1dp (`#E2E8F0`) dengan elevasi lembut, mencegah tampilan kotak datar yang steril dan membosankan.
4. **Tata Letak Responsif Simetris (Symmetrical Responsive Layout):**
   - Menggunakan `ResponsiveContainer(maxWidth = 840.dp)` pada seluruh konten halaman dan navigasi bawah (`AppBottomNavBar`).
   - Pada layar lebar atau desktop (fullscreen), item navigasi bawah tidak meregang tak terbatas ke ujung layar monitor, melainkan terpusat secara konsisten dan sejajar dengan batas kartu pencarian, banner promo, dan kartu katalog produk di atasnya.

