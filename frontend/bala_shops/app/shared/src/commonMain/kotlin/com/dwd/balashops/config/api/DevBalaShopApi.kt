package com.dwd.balashops.config.api

/**
 * Konfigurasi API Development untuk Bala Shops.
 * Mengarah ke development server / staging: http://192.168.18.90:8000/api/v1
 */
object DevBalaShopApi : BalaShopApi {
    override val baseUrl: String = "http://192.168.18.90:8000/api/v1"
    override val environment: String = "Development"
    override val timeoutMs: Long = 20000L
}
