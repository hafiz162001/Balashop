package com.dwd.balashops.config.env

/**
 * Flag konfigurasi environment & runtime toggles untuk Bala Shops.
 * Mengadopsi pola AppEnv dari project Islamic Kit.
 */
object AppEnv {
    /**
     * Bypass login untuk mempermudah development UI / flow checkout tanpa login berulang.
     * Harus diset ke false saat rilis production.
     */
    var bypassLogin: Boolean = false

    /**
     * Menggunakan mock offline response jika jaringan tidak tersedia.
     */
    var useMockFallback: Boolean = true

    /**
     * Menampilkan log debugging jaringan dan state transitions di console.
     */
    var enableDebugLogs: Boolean = true
}
