package com.dwd.balashops.features.product.data.models

import com.dwd.balashops.features.product.domain.entities.ProductEntity
import kotlinx.serialization.SerialName
import kotlinx.serialization.Serializable

/**
 * Model representasi data produk dari API / Database.
 * Menyediakan fungsi mapper `toEntity()` untuk konversi ke domain layer.
 */
@Serializable
data class ProductModel(
    val id: Long,
    @SerialName("category_id") val categoryId: Long = 0L,
    val name: String,
    val slug: String = "",
    val description: String = "",
    val price: Double,
    val stock: Int = 0,
    @SerialName("weight_grams") val weightGrams: Int = 0,
    val images: List<String> = emptyList(),
    @SerialName("metadata_info") val metadataInfo: Map<String, String>? = null,
    @SerialName("is_active") val isActive: Boolean = true,
    val category: CategoryModel? = null,
    val rating: Double = 4.8,
) {
    fun toEntity(): ProductEntity {
        val primaryImage = images.firstOrNull() ?: ""
        val categoryName = category?.name ?: "Umum"
        return ProductEntity(
            id = id.toString(),
            categoryId = categoryId,
            name = name,
            slug = slug,
            description = description,
            price = price,
            formattedPrice = formatRupiah(price),
            category = categoryName,
            rating = rating,
            stock = stock,
            weightGrams = weightGrams,
            imageUrl = primaryImage,
            images = images,
            metadataInfo = metadataInfo,
            isActive = isActive,
        )
    }

    private fun formatRupiah(amount: Double): String {
        val longVal = amount.toLong()
        val str = longVal.toString().reversed().chunked(3).joinToString(".").reversed()
        return "Rp $str"
    }
}
