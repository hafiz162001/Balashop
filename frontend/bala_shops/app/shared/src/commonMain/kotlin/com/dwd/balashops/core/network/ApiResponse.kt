package com.dwd.balashops.core.network

import kotlinx.serialization.SerialName
import kotlinx.serialization.Serializable

/**
 * Pembungkus generik untuk seluruh respons API Bala Shops.
 * Struktur: { "success": true, "message": "...", "data": {...} }
 */
@Serializable
data class ApiResponse<T>(
    val success: Boolean,
    val message: String? = null,
    val data: T? = null,
)

/**
 * Pembungkus data paginasi untuk endpoint produk.
 * Struktur: { "current_page": 1, "per_page": 12, "total": 4, "last_page": 1, "data": [...] }
 */
@Serializable
data class PaginatedData<T>(
    @SerialName("current_page") val currentPage: Int = 1,
    @SerialName("per_page") val perPage: Int = 12,
    val total: Int = 0,
    @SerialName("last_page") val lastPage: Int = 1,
    val data: List<T> = emptyList(),
)
