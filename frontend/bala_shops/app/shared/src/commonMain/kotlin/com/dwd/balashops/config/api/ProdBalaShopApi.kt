package com.dwd.balashops.config.api

/**
 * Konfigurasi API Production untuk Bala Shops.
 * Mengarah ke server Vercel aktif: https://e-comerce-combo.vercel.app/api/v1
 */
object ProdBalaShopApi : BalaShopApi {
    override val baseUrl: String = "https://e-comerce-combo.vercel.app/api/v1"
    override val environment: String = "Production"
    override val timeoutMs: Long = 30000L
}
