package com.dwd.balashops.config.api

/**
 * Kontrak konfigurasi API aplikasi Bala Shops.
 *
 * Mengadopsi pola konfigurasi API dari project Islamic Kit (`IslamicApi`).
 */
interface BalaShopApi {
    val baseUrl: String
    val environment: String
    val timeoutMs: Long get() = DEFAULT_TIMEOUT_MS

    companion object {
        const val APP_NAME = "Bala Shops Mobile"
        const val DEFAULT_TIMEOUT_MS = 30000L
        const val DEFAULT_FETCH_LIMIT = 10
    }
}
