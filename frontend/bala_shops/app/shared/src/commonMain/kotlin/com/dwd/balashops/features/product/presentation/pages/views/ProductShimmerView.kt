package com.dwd.balashops.features.product.presentation.pages.views

import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import com.dwd.balashops.core.components.ShimmerPlaceholder

/**
 * Tampilan skeleton / shimmer loading untuk daftar produk.
 */
@Composable
fun ProductShimmerView(
    modifier: Modifier = Modifier,
    count: Int = 4,
) {
    Column(modifier = modifier.fillMaxWidth()) {
        repeat(count) {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 16.dp, vertical = 8.dp),
            ) {
                ShimmerPlaceholder(
                    modifier = Modifier
                        .fillMaxWidth(0.3f)
                        .height(20.dp),
                )
                Spacer(modifier = Modifier.height(8.dp))
                ShimmerPlaceholder(
                    modifier = Modifier
                        .fillMaxWidth(0.8f)
                        .height(24.dp),
                )
                Spacer(modifier = Modifier.height(6.dp))
                ShimmerPlaceholder(
                    modifier = Modifier
                        .fillMaxWidth(0.5f)
                        .height(18.dp),
                )
                Spacer(modifier = Modifier.height(12.dp))
                ShimmerPlaceholder(
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(1.dp),
                )
            }
        }
    }
}
