package com.dwd.balashops.features.product.data.models

import com.dwd.balashops.features.product.domain.entities.CategoryEntity
import kotlinx.serialization.SerialName
import kotlinx.serialization.Serializable

/**
 * Model DTO kategori dari backend API.
 */
@Serializable
data class CategoryModel(
    val id: Long,
    val name: String,
    val slug: String,
    val description: String = "",
    @SerialName("icon_url") val iconUrl: String = "",
    @SerialName("products_count") val productsCount: Int = 0,
) {
    fun toEntity(): CategoryEntity = CategoryEntity(
        id = id,
        name = name,
        slug = slug,
        description = description,
        iconUrl = iconUrl,
        productsCount = productsCount,
    )
}
