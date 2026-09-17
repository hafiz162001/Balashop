package com.dwd.balashops.core.theme

import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color

private val BalaLightColorScheme = lightColorScheme(
    primary = AppColors.Primary,
    onPrimary = AppColors.White,
    primaryContainer = AppColors.PrimarySoft,
    onPrimaryContainer = AppColors.PrimaryDeep,
    secondary = AppColors.Accent,
    onSecondary = AppColors.White,
    secondaryContainer = AppColors.AccentSoft,
    onSecondaryContainer = AppColors.AccentDeep,
    tertiary = AppColors.Accent,
    onTertiary = AppColors.White,
    background = AppColors.Background,
    onBackground = AppColors.TextPrimary,
    surface = AppColors.White,
    onSurface = AppColors.TextPrimary,
    surfaceVariant = AppColors.SurfaceLight,
    onSurfaceVariant = AppColors.TextSecondary,
    outline = AppColors.Border,
    error = AppColors.Error,
    onError = AppColors.White,
)

private val BalaDarkColorScheme = darkColorScheme(
    primary = AppColors.PrimaryLight,
    onPrimary = AppColors.White,
    primaryContainer = AppColors.PrimaryDeep,
    onPrimaryContainer = AppColors.PrimarySoft,
    secondary = AppColors.Accent,
    onSecondary = AppColors.White,
    background = AppColors.TextPrimary,
    onBackground = AppColors.White,
    surface = Color(0xFF1E293B),
    onSurface = AppColors.White,
    surfaceVariant = Color(0xFF334155),
    onSurfaceVariant = Color(0xFFCBD5E1),
    outline = Color(0xFF475569),
    error = AppColors.Error,
    onError = AppColors.White,
)

/**
 * Tema kustom terpusat untuk aplikasi Bala Shops.
 * Menyediakan palet warna Material 3 berbasis Electric Purple & Warm Amber.
 */
@Composable
fun BalaShopsTheme(
    darkTheme: Boolean = isSystemInDarkTheme(),
    content: @Composable () -> Unit,
) {
    val colorScheme = if (darkTheme) BalaDarkColorScheme else BalaLightColorScheme

    MaterialTheme(
        colorScheme = colorScheme,
        content = content,
    )
}
