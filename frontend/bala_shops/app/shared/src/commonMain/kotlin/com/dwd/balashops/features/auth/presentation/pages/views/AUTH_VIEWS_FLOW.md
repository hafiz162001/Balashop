# ALUR KOMPONEN TAMPILAN AUTENTIKASI (`presentation/pages/views`)

Dokumen ini menjelaskan struktur dekomposisi antarmuka pengguna pada halaman Login dan Register di aplikasi **Bala Shops**, dirancang dengan mematuhi pedoman Anti-Slop (Anti-Kaku & Anti-Steril).

---

## 📌 Berkas Terkait

- **`AuthHeaderView.kt`**: Komponen header yang menyajikan logo toko Bala Shops, judul layar, dan sub-judul penyambutan.
- **`LoginFormView.kt`**: Kartu form login berisi input email, kata sandi, opsi ingat saya, tombol masuk, dan jalan pintas akun demo pengujian.
- **`RegisterFormView.kt`**: Kartu form registrasi akun baru dengan verifikasi kecocokan kata sandi dan indikator validasi real-time.
- **`AuthFooterPromptView.kt`**: Komponen baris navigasi bawah untuk berpindah antar mode Login dan Register.

---

## 🎨 Penerapan Prinsip Anti-Slop

1. **Titik Fokus (Focal Point):**
   - Menggunakan kartu surface elevasi lembut dengan radius 20dp di tengah layar responsif.
   - Ikon logo keranjang belanja beraksen warna warm amber (`#F59E0B`) dengan latar belakang deep slate (`#0F172A`).

2. **Ketiadaan AI Slop:**
   - Tidak menggunakan gradien ungu-biru murahan.
   - Tidak menggunakan emoji mentah (`🔑`, `🛍️`) sebagai icon input. Seluruh icon bersumber dari Material Vector (`AppIcons`).

3. **Kelengkapan State:**
   - **Loading**: Animasi `CircularProgressIndicator` berada tepat di dalam tombol utama dengan ukuran terukur (20dp) sehingga tidak mengubah tinggi tombol atau memicu lonjakan layout.
   - **Error**: Banner error di bagian atas kartu form jika server menolak kredensial, serta teks peringatan kontekstual merah di bawah tiap field.
   - **Interaktivitas**: Input kata sandi memiliki tombol toggle visibilitas yang responsif.
