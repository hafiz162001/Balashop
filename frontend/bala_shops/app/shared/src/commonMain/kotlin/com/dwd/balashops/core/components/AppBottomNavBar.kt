package com.dwd.balashops.core.components

import androidx.compose.animation.animateColorAsState
import androidx.compose.animation.core.tween
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.ripple
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.dwd.balashops.core.localization.tr
import com.dwd.balashops.core.theme.AppColors

/**
 * Pilihan item tab navigasi bawah untuk aplikasi e-commerce Bala Shops.
 */
enum class BottomNavTab(
    val titleKey: String,
    val icon: ImageVector,
) {
    HOME("nav_home", AppIcons.Home),
    CATEGORY("nav_category", AppIcons.Category),
    CART("nav_cart", AppIcons.ShoppingCart),
    ORDERS("nav_orders", AppIcons.Receipt),
    PROFILE("nav_account", AppIcons.Person);

    /**
     * Fallback title string untuk kompatibilitas.
     */
    val title: String get() = com.dwd.balashops.core.localization.AppLocale.tr(titleKey)
}

/**
 * Komponen Bottom Navigation Bar bergaya modern e-commerce (Shopee & Tokopedia).
 * Mematuhi prinsip Anti-Slop: Tidak kaku, visual focal point jelas, ripple interaction, dan badge terintegrasi.
 * Menggunakan ResponsiveContainer agar posisinya simetris dengan kartu konten pada layar lebar / fullscreen.
 */
@Composable
fun AppBottomNavBar(
    selectedTab: BottomNavTab,
    onTabSelected: (BottomNavTab) -> Unit,
    modifier: Modifier = Modifier,
    cartItemCount: Int = 2,
    maxWidth: Dp = 840.dp,
) {
    Surface(
        modifier = modifier.fillMaxWidth(),
        color = MaterialTheme.colorScheme.surface,
        tonalElevation = 8.dp,
        shadowElevation = 8.dp,
    ) {
        Column(modifier = Modifier.fillMaxWidth()) {
            // Garis pembatas atas halus (subtle border)
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .height(1.dp)
                    .background(AppColors.Border),
            )

            ResponsiveContainer(maxWidth = maxWidth) {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(horizontal = 16.dp, vertical = 6.dp),
                    horizontalArrangement = Arrangement.SpaceAround,
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                BottomNavTab.entries.forEach { tab ->
                    val isSelected = tab == selectedTab

                    val activeColor by animateColorAsState(
                        targetValue = if (isSelected) AppColors.Primary else AppColors.TextSecondary,
                        animationSpec = tween(durationMillis = 200),
                    )

                    val pillBgColor by animateColorAsState(
                        targetValue = if (isSelected) AppColors.PrimaryContainer else Color.Transparent,
                        animationSpec = tween(durationMillis = 200),
                    )

                    Column(
                        modifier = Modifier
                            .clip(RoundedCornerShape(12.dp))
                            .clickable(
                                interactionSource = remember { MutableInteractionSource() },
                                indication = ripple(bounded = true, color = AppColors.Primary.copy(alpha = 0.15f)),
                                onClick = { onTabSelected(tab) },
                            )
                            .background(pillBgColor)
                            .padding(horizontal = 12.dp, vertical = 6.dp),
                        horizontalAlignment = Alignment.CenterHorizontally,
                        verticalArrangement = Arrangement.Center,
                    ) {
                        Box(contentAlignment = Alignment.TopEnd) {
                            Icon(
                                imageVector = tab.icon,
                                contentDescription = tr(tab.titleKey),
                                tint = activeColor,
                                modifier = Modifier.size(24.dp),
                            )

                            // Badge angka pada tab Keranjang
                            if (tab == BottomNavTab.CART && cartItemCount > 0) {
                                Box(
                                    modifier = Modifier
                                        .offset(x = 8.dp, y = (-4).dp)
                                        .size(16.dp)
                                        .clip(CircleShape)
                                        .background(AppColors.Accent), // Warm Amber Accent Badge
                                    contentAlignment = Alignment.Center,
                                ) {
                                    Text(
                                        text = if (cartItemCount > 99) "99+" else cartItemCount.toString(),
                                        color = Color.White,
                                        fontSize = 10.sp,
                                        fontWeight = FontWeight.Bold,
                                    )
                                }
                            }
                        }

                        Spacer(modifier = Modifier.height(4.dp))

                        Text(
                            text = tr(tab.titleKey),
                            fontSize = 11.sp,
                            fontWeight = if (isSelected) FontWeight.Bold else FontWeight.Medium,
                            color = activeColor,
                        )
                    }
                }
            }
        }
    }
}
}
