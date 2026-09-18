package com.dwd.balashops.features.product.presentation.cubit

import com.dwd.balashops.features.product.domain.entities.ProductEntity

enum class ProductStatus {
    INITIAL,
    LOADING,
    LOADED,
    ERROR,
}

/**
 * State untuk layar Product, merefleksikan pola DoaState / QuizState di Flutter.
 */
data class ProductState(
    val status: ProductStatus = ProductStatus.INITIAL,
    val products: List<ProductEntity> = emptyList(),
    val filteredProducts: List<ProductEntity> = emptyList(),
    val searchQuery: String = "",
    val selectedCategory: String? = null,
    val errorMessage: String = "",
) {
    val categories: List<String>
        get() = products.map { it.category }.distinct()

    companion object {
        fun initial(): ProductState = ProductState()
    }
}
