package com.dwd.balashops.features.product.presentation.cubit

import com.dwd.balashops.core.cubit.Cubit
import com.dwd.balashops.core.functional.fold
import com.dwd.balashops.features.product.domain.entities.ProductEntity
import com.dwd.balashops.features.product.domain.usecases.GetProductsParams
import com.dwd.balashops.features.product.domain.usecases.GetProductsUseCase
import kotlinx.coroutines.launch

/**
 * Cubit untuk fitur Produk, mengelola alur state pemuatan, pencarian, dan filter kategori.
 */
class ProductCubit(
    private val getProductsUseCase: GetProductsUseCase,
) : Cubit<ProductState>(ProductState.initial()) {

    fun fetchProducts(forceRefresh: Boolean = false) {
        cubitScope.launch {
            emit(currentState.copy(status = ProductStatus.LOADING, errorMessage = ""))

            val result = getProductsUseCase(GetProductsParams(forceRefresh = forceRefresh))

            result.fold(
                onLeft = { failure ->
                    emit(
                        currentState.copy(
                            status = ProductStatus.ERROR,
                            errorMessage = failure.message,
                        ),
                    )
                },
                onRight = { items ->
                    val filtered = filterItems(items, currentState.searchQuery, currentState.selectedCategory)
                    emit(
                        currentState.copy(
                            status = ProductStatus.LOADED,
                            products = items,
                            filteredProducts = filtered,
                            errorMessage = "",
                        ),
                    )
                },
            )
        }
    }

    fun search(query: String) {
        val filtered = filterItems(currentState.products, query, currentState.selectedCategory)
        emit(
            currentState.copy(
                searchQuery = query,
                filteredProducts = filtered,
            ),
        )
    }

    fun selectCategory(category: String?) {
        val nextCategory = if (currentState.selectedCategory == category) null else category
        val filtered = filterItems(currentState.products, currentState.searchQuery, nextCategory)
        emit(
            currentState.copy(
                selectedCategory = nextCategory,
                filteredProducts = filtered,
            ),
        )
    }

    private fun filterItems(
        items: List<ProductEntity>,
        query: String,
        category: String?,
    ): List<ProductEntity> {
        return items.filter { item ->
            val matchesQuery = query.isBlank() ||
                item.name.contains(query, ignoreCase = true) ||
                item.description.contains(query, ignoreCase = true) ||
                item.category.contains(query, ignoreCase = true)

            val matchesCategory = category == null || item.category.equals(category, ignoreCase = true)

            matchesQuery && matchesCategory
        }
    }
}
