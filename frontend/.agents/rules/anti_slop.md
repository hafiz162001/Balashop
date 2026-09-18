# Anti-Slop Rules & Guidelines (Bala Shops - Kotlin Multiplatform)

> Berdasarkan filosofi [miqdadbadjuber/anti-slop](https://github.com/miqdadbadjuber/anti-slop).
> Anti-slop adalah **filter**, bukan pembatas kreativitas. Tujuannya adalah memangkas template generik khas AI tanpa membuat UI menjadi kaku (*stiff*) atau steril (*sterile*).

---

## 🎨 1. Menghindari UI Kaku & Steril (Liveliness & UI Design)

AI sering terjebak dalam dua ekstrem:
1. **AI Slop**: Gradien ungu-cyan murahan, glow di mana-mana, emoji bertebaran sebagai ikon, tombol palsu tanpa aksi.
2. **Sterile Default**: Kotak abu-abu datar, tanpa ritme, kaku, membosankan, dan tidak memiliki karakter visual.

Untuk menjaga antarmuka tetap **hidup, dinamis, dan berkarakter**, gunakan prinsip berikut:

### A. Liveliness Dials (Tingkat Energi, Ritme, dan Gerak)
- **ENERGY (Level 2 - Confident & Product-Grade)**:
  - Gunakan palet warna terkurasi (misal: warna brand hangat / terracotta / deep navy / forest emerald dengan aksen tajam, bukan gradien default ungu-biru).
  - Tentukan **satu aksen yang disengaja (*deliberate accent*)**, jangan gunakan warna aksen di semua komponen sekaligus.
  - Sediakan titik fokus visual (*clear focal point*) pada setiap layar (misal: hero banner promosi atau kartu produk unggulan).
- **RHYTHM (Level 2 - Varied Cadence)**:
  - Hindari bagian yang seragam (*uniform cards*). Variasikan hierarki: kartu unggulan dapat memiliki elevasi atau aksen yang berbeda dengan item reguler.
  - Gunakan whitespace terstruktur (kelipatan 8dp / 16dp) untuk membedakan kelompok informasi secara alami, bukan sekadar garis pembatas tipis abu-abu.
- **MOTION & MICRO-INTERACTIONS (Level 2 - Polished & Responsive)**:
  - Berikan umpan balik visual instan saat elemen ditekan (*ripple effect*, perubahan elevasi lembut saat disentuh/hover).
  - Gunakan transisi halus (`AnimatedVisibility`, `animateFloatAsState`, shimmer yang mengalir alami) saat status berubah dari Loading ke Loaded.

### B. Aturan Visual & Komponen
- **DILARANG menggunakan Emoji literal sebagai dekorasi UI**:
  - ❌ Jangan gunakan: `⭐`, `🔍`, `🛍️`, `🛒`, `❤️`, `🔥`, `🚀` langsung sebagai teks di tombol, badge, atau kartu.
  - ✅ Gunakan vektor ikon resmi: `Icons.Default.Star`, `Icons.Default.Search`, `Icons.Default.ShoppingCart`, dsb.
- **Dose Cap pada Glassmorphism & Shadow**:
  - Maksimal 1-2 elemen dengan efek blur/transparan (misal: top bar saat di-scroll). Jangan jadikan semua kartu melayang atau transparan.
  - Elevasi dan bayangan (*shadow*) harus memiliki alasan fungsional (menandakan elemen interaktif yang bisa diklik atau modal di lapisan atas).
- **Variasi Radius & Bentuk**:
  - Jangan buat semua elemen berbentuk kapsul/pill seragam. Bedakan radius kartu (`12.dp - 16.dp`), textfield (`8.dp`), dan chip (`8.dp - 20.dp`).
- **Kelengkapan State Tampilan**:
  - Setiap halaman dan list WAJIB memiliki 3 status komprehensif: **Loading State** (shimmer beranimasi), **Empty State** (ilustratif dengan panduan aksi pemulihan), dan **Error State** (dengan tombol aksi *Retry* yang jelas).
- **Tidak Boleh Ada Tombol Mati (*No Dead Controls*)**:
  - Setiap tombol, tab, atau filter harus memiliki aksi nyata atau minimal penanganan visual yang jelas. Jangan memasang tombol dummy yang tidak merespons sentuhan.

---

## ✍️ 2. Copywriting & Teks
- **DILARANG menggunakan Em Dash (`—`)**:
  - Jangan gunakan `—` pada teks UI, deskripsi, ataupun placeholder. Gunakan tanda hubung biasa `-`, titik dua `:`, atau tanda kurung `()`.
- **Hindari AI Buzzwords**:
  - Hindari jargon klise seperti: *"Revolusioner"*, *"Seamless"*, *"Next-Gen"*, *"Powered by AI"*, *"All-in-one Solution"*.
  - Gunakan salinan bahasa yang ramah, ringkas, kontekstual, dan berfokus pada kebutuhan belanja pengguna (misal: *"Stok Tersisa 5"*, *"Gratis Ongkir Min. Belanja 100rb"*).

---

## 🧼 3. Kebersihan Kode & Komentar (Code Hygiene)
- **DILARANG Banner Komentar Dekoratif**:
  - ❌ Hindari: `// ────────────────────────────` atau `// ==========================`.
  - ✅ Gunakan komentar fungsional singkat atau KDoc murni.
- **DILARANG Emojis di Komentar / Kode**:
  - ❌ Jangan sertakan: `// ✅ TODO`, `// 🔥 FIX`, dsb.
- **Tanpa Komentar Berlebihan (*No AI Slop Comments*)**:
  - Jangan mendikte baris demi baris apa yang sudah jelas terbaca dari nama fungsi atau variabel. Komentar hanya ditulis untuk menjelaskan alasan (*why*) atau alur bisnis non-trivial.
