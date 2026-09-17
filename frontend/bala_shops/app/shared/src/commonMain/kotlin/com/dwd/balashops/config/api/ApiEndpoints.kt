package com.dwd.balashops.config.api

/**
 * Kumpulan endpoint lengkap untuk Bala Shops REST API.
 */
object ApiEndpoints {
    // Autentikasi
    const val AUTH_REGISTER = "/auth/register"
    const val AUTH_LOGIN = "/auth/login"
    const val AUTH_PROFILE = "/auth/profile"

    // Produk & Kategori
    const val PRODUCTS = "/products"
    const val CATEGORIES = "/categories"

    // Checkout & Order
    const val CHECKOUT_CALCULATE = "/checkout/calculate"
    const val CHECKOUT = "/checkout"
    const val ORDERS = "/orders"

    fun productDetail(idOrSlug: String): String = "$PRODUCTS/$idOrSlug"
    fun orderDetail(orderNumber: String): String = "$ORDERS/$orderNumber"
}
