package com.dwd.balashops.features.product.domain.entities

/**
 * Entitas domain untuk kategori produk e-commerce.
 */
data class CategoryEntity(
    val id: Long,
    val name: String,
    val slug: String,
    val description: String,
    val iconUrl: String,
    val productsCount: Int = 0,
)
