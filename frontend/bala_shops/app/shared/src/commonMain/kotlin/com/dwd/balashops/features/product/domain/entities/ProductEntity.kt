package com.dwd.balashops.features.product.domain.entities

/**
 * Entitas domain murni untuk Produk e-commerce.
 */
data class ProductEntity(
    val id: String,
    val categoryId: Long = 0L,
    val name: String,
    val slug: String = "",
    val description: String,
    val price: Double,
    val formattedPrice: String,
    val category: String,
    val rating: Double = 4.8,
    val stock: Int,
    val weightGrams: Int = 250,
    val imageUrl: String = "",
    val images: List<String> = emptyList(),
    val metadataInfo: Map<String, String>? = null,
    val isActive: Boolean = true,
)
