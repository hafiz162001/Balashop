package com.dwd.balashops.features.product.presentation.pages

import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.Scaffold
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.ui.Modifier
import com.dwd.balashops.core.components.ErrorDisplayView
import com.dwd.balashops.core.components.ResponsiveContainer
import com.dwd.balashops.core.cubit.CubitBuilder
import com.dwd.balashops.core.cubit.rememberCubit
import com.dwd.balashops.core.di.inject
import com.dwd.balashops.features.product.presentation.cubit.ProductCubit
import com.dwd.balashops.features.product.presentation.cubit.ProductStatus
import com.dwd.balashops.features.product.presentation.pages.views.ProductEmptyView
import com.dwd.balashops.features.product.presentation.pages.views.ProductItemView
import com.dwd.balashops.features.product.presentation.pages.views.ProductShimmerView
import com.dwd.balashops.features.product.presentation.pages.views.ProductTopBarView

/**
 * Orchestrator halaman utama Produk (Composition Root).
 *
 * Mengikuti aturan File Length & Decomposition Rules:
 * - Halaman ini bertindak sebagai thin orchestrator / composition root saja.
 * - Seluruh sub-tampilan didekomposisi ke dalam folder `views/`.
 */
@Composable
fun ProductPage(
    modifier: Modifier = Modifier,
    cubit: ProductCubit = rememberCubit { inject<ProductCubit>() },
) {
    LaunchedEffect(Unit) {
        cubit.fetchProducts()
    }

    Scaffold(
        modifier = modifier.fillMaxSize(),
        topBar = {
            CubitBuilder(cubit) { state ->
                ProductTopBarView(
                    searchQuery = state.searchQuery,
                    onSearchChange = { cubit.search(it) },
                    categories = state.categories,
                    selectedCategory = state.selectedCategory,
                    onCategorySelect = { cubit.selectCategory(it) },
                )
            }
        },
    ) { innerPadding ->
        ResponsiveContainer {
            CubitBuilder(cubit) { state ->
                when (state.status) {
                    ProductStatus.INITIAL, ProductStatus.LOADING -> {
                        ProductShimmerView(count = 5)
                    }

                    ProductStatus.ERROR -> {
                        ErrorDisplayView(
                            message = state.errorMessage,
                            onRetry = { cubit.fetchProducts(forceRefresh = true) },
                        )
                    }

                    ProductStatus.LOADED -> {
                        if (state.filteredProducts.isEmpty()) {
                            ProductEmptyView(
                                searchQuery = state.searchQuery,
                                onResetFilter = {
                                    cubit.search("")
                                    cubit.selectCategory(null)
                                },
                            )
                        } else {
                            LazyColumn(contentPadding = innerPadding) {
                                items(
                                    items = state.filteredProducts,
                                    key = { it.id },
                                ) { product ->
                                    ProductItemView(
                                        product = product,
                                        onClick = { /* Navigasi ke detail produk jika ada */ },
                                    )
                                }
                            }
                        }
                    }
                }
            }
        }
    }
}
