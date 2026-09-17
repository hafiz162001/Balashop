package com.dwd.balashops.core.error

/**
 * Hirarki Exception untuk Data Sources.
 * Exception ini ditangkap oleh Repository Implementation dan dikonversi menjadi [Failure].
 */
sealed class AppException(
    val code: Int = 0,
    override val message: String,
) : Exception(message) {

    class ServerException(
        code: Int,
        message: String,
    ) : AppException(code = code, message = message)

    class NetworkException(
        message: String = "Gangguan jaringan / koneksi.",
    ) : AppException(code = -1, message = message)

    class CacheException(
        message: String = "Kegagalan membaca/menulis database lokal.",
    ) : AppException(code = -3, message = message)
}
