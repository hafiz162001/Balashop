# Workspace Configuration: Bala Shops (Kotlin Multiplatform)

Proyek ini adalah aplikasi e-commerce frontend berbasis **Kotlin Multiplatform (Compose Multiplatform)**. Seluruh pengerjaan fitur, kode, dan antarmuka harus mematuhi panduan arsitektur dan prinsip anti-slop berikut:

---

## 1. Arsitektur: Clean Architecture + Cubit

Ikuti struktur folder baku:
```
app/shared/src/commonMain/kotlin/com/dwd/balashops/features/{feature_name}/
├── data/
│   ├── datasources/ (Remote & Local terpisah)
│   ├── models/
│   └── repositories/
├── domain/
│   ├── entities/
│   ├── repositories/
│   └── usecases/
└── presentation/
    ├── cubit/ (Cubit & State)
    └── pages/
        └── views/ (Subviews hasil dekomposisi)
```

- **State Management**: Gunakan `Cubit<State>` berbasis `ViewModel` dan `StateFlow`.
- **Dekomposisi Berkas**: Berkas `*Page.kt` hanya bertindak sebagai *thin composition root* (< 500 baris). Komponen tampilan diekstrak ke dalam folder `pages/views/`.
- **Dokumentasi Pendamping Mandatori**: Setiap folder logika wajib memiliki berkas pendamping `.md` berbahasa Indonesia (`*_RULES.md`, `*_FLOW.md`, atau `*_EXPLANATION.md`).

---

## 2. Pedoman Anti-Slop (Anti-Kaku & Anti-Steril)

Mengadopsi aturan dari [miqdadbadjuber/anti-slop](https://github.com/miqdadbadjuber/anti-slop) dan [.agents/rules/anti_slop.md](.agents/rules/anti_slop.md):

### A. Liveliness & Visual Craft (UI Tidak Boleh Kaku / Steril)
- **Hindari AI Slop**: Jangan gunakan gradien ungu-biru murah, efek glow berlebihan, atau emoji literal (`⭐`, `🔍`, `🛍️`) sebagai ikon UI. Gunakan vektor ikon resmi Material (`Icons.Default.*`).
- **Hindari Sterile Default**: Jangan membuat UI tampak seperti kotak abu-abu datar yang kaku dan membosankan. Terapkan:
  - **Focal Point**: Setiap layar memiliki titik fokus yang jelas (kartu unggulan, penawaran menarik, visual produk yang menonjol).
  - **Whitespace Terstruktur**: Spacing kelipatan 8dp/16dp untuk ritme visual alami.
  - **Micro-interactions**: Efek umpan balik sentuhan (*ripple*, perubahan elevasi lembut saat interaksi).
  - **Kelengkapan State**: Setiap halaman wajib memiliki status Loading (shimmer), Empty (ilustratif + tombol pemulihan), dan Error (dengan tombol coba lagi).
  - **No Dead Controls**: Semua tombol dan elemen interaktif harus memiliki tujuan dan aksi yang jelas.

### B. Copywriting & Kebersihan Kode
- Hindari penggunaan tanda em dash (`—`), gunakan tanda `-`, `:`, atau `,`.
- Hindari jargon klise AI (*Revolutionary*, *Seamless*, *AI-Powered*).
- Hindari banner dekoratif di komentar (`// ───────────`) dan emoji di dalam komentar kode.
