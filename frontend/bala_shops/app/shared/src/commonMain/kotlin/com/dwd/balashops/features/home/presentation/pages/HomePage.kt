package com.dwd.balashops.features.home.presentation.pages

import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Scaffold
import androidx.compose.material3.SnackbarHost
import androidx.compose.material3.SnackbarHostState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import com.dwd.balashops.core.components.AppBottomNavBar
import com.dwd.balashops.core.components.BottomNavTab
import com.dwd.balashops.core.components.ErrorDisplayView
import com.dwd.balashops.core.components.ResponsiveContainer
import com.dwd.balashops.core.cubit.CubitBuilder
import com.dwd.balashops.core.cubit.rememberCubit
import com.dwd.balashops.core.di.inject
import com.dwd.balashops.core.localization.AppLocale
import com.dwd.balashops.features.auth.domain.entities.UserEntity
import com.dwd.balashops.features.home.presentation.pages.views.CartTabView
import com.dwd.balashops.features.home.presentation.pages.views.CategoryTabView
import com.dwd.balashops.features.home.presentation.pages.views.HomeCategoryChipsView
import com.dwd.balashops.features.home.presentation.pages.views.HomeHeaderSearchView
import com.dwd.balashops.features.home.presentation.pages.views.HomeProductGridView
import com.dwd.balashops.features.home.presentation.pages.views.HomePromoBannerView
import com.dwd.balashops.features.home.presentation.pages.views.OrdersTabView
import com.dwd.balashops.features.home.presentation.pages.views.ProfileTabView
import com.dwd.balashops.features.product.domain.entities.ProductEntity
import com.dwd.balashops.features.product.presentation.cubit.ProductCubit
import com.dwd.balashops.features.product.presentation.cubit.ProductStatus
import com.dwd.balashops.features.product.presentation.pages.views.ProductEmptyView
import com.dwd.balashops.features.product.presentation.pages.views.ProductShimmerView
import kotlinx.coroutines.launch

/**
 * Halaman utama Home / Dashboard (Thin Composition Root).
 * Mengorkestrasi tampilan e-commerce bergaya Shopee/Tokopedia dengan Bottom Navigation Bar.
 */
@Composable
fun HomePage(
    onLogout: () -> Unit,
    modifier: Modifier = Modifier,
    currentUser: UserEntity? = null,
    onProductClick: (ProductEntity) -> Unit = {},
    cubit: ProductCubit = rememberCubit { inject<ProductCubit>() },
) {
    var selectedTab by remember { mutableStateOf(BottomNavTab.HOME) }
    var cartCount by remember { mutableStateOf(2) }
    val snackbarHostState = remember { SnackbarHostState() }
    val coroutineScope = rememberCoroutineScope()

    LaunchedEffect(Unit) {
        cubit.fetchProducts()
    }

    Scaffold(
        modifier = modifier.fillMaxSize(),
        snackbarHost = { SnackbarHost(snackbarHostState) },
        bottomBar = {
            AppBottomNavBar(
                selectedTab = selectedTab,
                onTabSelected = { selectedTab = it },
                cartItemCount = cartCount,
            )
        },
    ) { innerPadding ->
        ResponsiveContainer {
            when (selectedTab) {
                BottomNavTab.HOME -> {
                    CubitBuilder(cubit) { state ->
                        Column(
                            modifier = Modifier
                                .fillMaxSize()
                                .padding(innerPadding),
                        ) {
                            // Bilah Pencarian & Notifikasi
                            HomeHeaderSearchView(
                                searchQuery = state.searchQuery,
                                onSearchChange = { cubit.search(it) },
                                onCartClick = { selectedTab = BottomNavTab.CART },
                                onNotificationClick = {
                                    coroutineScope.launch {
                                        snackbarHostState.showSnackbar(AppLocale.tr("home_no_notifications"))
                                    }
                                },
                                cartItemCount = cartCount,
                            )

                            Column(
                                modifier = Modifier
                                    .fillMaxSize()
                                    .verticalScroll(rememberScrollState()),
                            ) {
                                // Banner Promosi
                                HomePromoBannerView(
                                    onClaimVoucher = { voucherCode ->
                                        coroutineScope.launch {
                                            snackbarHostState.showSnackbar(
                                                AppLocale.tr("home_voucher_claimed", "code" to voucherCode),
                                            )
                                        }
                                    },
                                )

                                // Pilihan Kategori Cepat
                                HomeCategoryChipsView(
                                    categories = state.categories,
                                    selectedCategory = state.selectedCategory,
                                    onCategorySelect = { cubit.selectCategory(it) },
                                )

                                // Status Konten Produk
                                when (state.status) {
                                    ProductStatus.INITIAL, ProductStatus.LOADING -> {
                                        ProductShimmerView(count = 4)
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
                                            HomeProductGridView(
                                                products = state.filteredProducts,
                                                onProductClick = onProductClick,
                                                onAddToCart = { product ->
                                                    cartCount += 1
                                                    coroutineScope.launch {
                                                        snackbarHostState.showSnackbar(
                                                            AppLocale.tr("product_added_to_cart", "name" to product.name),
                                                        )
                                                    }
                                                },
                                            )
                                        }
                                    }
                                }

                                Spacer(modifier = Modifier.height(16.dp))
                            }
                        }
                    }
                }

                BottomNavTab.CATEGORY -> {
                    Column(
                        modifier = Modifier
                            .fillMaxSize()
                            .padding(innerPadding),
                    ) {
                        CategoryTabView(
                            onSelectCategory = { categoryName ->
                                cubit.selectCategory(categoryName)
                                selectedTab = BottomNavTab.HOME
                            },
                        )
                    }
                }

                BottomNavTab.CART -> {
                    Column(
                        modifier = Modifier
                            .fillMaxSize()
                            .padding(innerPadding),
                    ) {
                        CartTabView(
                            onCheckoutClick = {
                                coroutineScope.launch {
                                    snackbarHostState.showSnackbar(AppLocale.tr("cart_redirect_checkout"))
                                }
                            },
                        )
                    }
                }

                BottomNavTab.ORDERS -> {
                    Column(
                        modifier = Modifier
                            .fillMaxSize()
                            .padding(innerPadding),
                    ) {
                        OrdersTabView()
                    }
                }

                BottomNavTab.PROFILE -> {
                    Column(
                        modifier = Modifier
                            .fillMaxSize()
                            .padding(innerPadding),
                    ) {
                        ProfileTabView(
                            user = currentUser,
                            onLogoutClick = onLogout,
                        )
                    }
                }
            }
        }
    }
}
