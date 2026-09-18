package com.dwd.balashops.core.theme

import androidx.compose.ui.graphics.Color

/**
 * Token warna resmi aplikasi Bala Shops.
 * Mengadopsi Opsi 1: Electric Royal Purple & Warm Amber Flash
 * sebagai ciri khas unik yang membedakan dari kompetitor (Shopee: Oranye, Tokopedia: Hijau).
 */
object AppColors {
    // Warna Utama: Electric Purple / Violet (Ciri Khas Bala Shops)
    val Primary = Color(0xFF7C3AED)          // Violet 600 - Warna tombol & aksi utama
    val PrimaryDark = Color(0xFF6D28D9)      // Violet 700 - Header & status bar
    val PrimaryDeep = Color(0xFF4C1D95)      // Violet 900 - Latar gradien banner promosi
    val PrimaryLight = Color(0xFF8B5CF6)     // Violet 500 - Status aktif sekunder
    val PrimarySoft = Color(0xFFEDE9FE)      // Violet 100 - Container aktif & chip
    val PrimaryContainer = Color(0xFFF5F3FF) // Violet 50 - Pill nav bar & badge lembut

    // Warna Aksen: Warm Amber Flash (Focal Point & Diskon)
    val Accent = Color(0xFFF59E0B)           // Amber 500 - Badge diskon, bintang rating, voucher
    val AccentDark = Color(0xFFD97706)       // Amber 600 - Teks harga & teks penekanan
    val AccentSoft = Color(0xFFFEF3C7)       // Amber 100 - Latar status badge
    val AccentDeep = Color(0xFFB45309)       // Amber 700 - Teks di atas latar amber muda

    // Netral & Latar Belakang (Slate Spectrum)
    val TextPrimary = Color(0xFF0F172A)      // Slate 900 - Teks judul & teks utama
    val TextSecondary = Color(0xFF64748B)    // Slate 500 - Teks sekunder, deskripsi, placeholder
    val TextMuted = Color(0xFF94A3B8)        // Slate 400 - Teks hint & ikon tidak aktif
    val Border = Color(0xFFE2E8F0)           // Slate 200 - Garis pembatas kartu & input
    val SurfaceLight = Color(0xFFF1F5F9)     // Slate 100 - Latar wadah gambar & badge netral
    val Background = Color(0xFFF8FAFC)       // Slate 50 - Latar belakang layar aplikasi
    val White = Color(0xFFFFFFFF)            // Putih bersih untuk kartu & permukaan

    // Status Fungsional
    val Success = Color(0xFF10B981)          // Hijau Emerald
    val Error = Color(0xFFEF4444)            // Merah Kirmizi
    val Warning = Color(0xFFF59E0B)          // Amber
    val Info = Color(0xFF3B82F6)             // Biru Informasi
}
