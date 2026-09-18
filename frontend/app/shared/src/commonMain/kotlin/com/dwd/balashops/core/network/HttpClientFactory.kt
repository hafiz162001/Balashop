package com.dwd.balashops.core.network

import com.dwd.balashops.core.error.AppException
import io.ktor.client.HttpClient
import io.ktor.client.statement.HttpResponse
import io.ktor.client.statement.bodyAsText
import io.ktor.http.HttpStatusCode

/**
 * Konfigurasi umum HttpClient yang dibagikan lintas platform.
 * Implementasi actual per-platform menggunakan engine native:
 * - Android: OkHttp (DNS resolution andal, menghindari EAI_NODATA)
 * - JVM: CIO (pure Kotlin coroutine)
 * - iOS: Darwin (NSURLSession native)
 * - JS/WasmJS: Js (fetch API browser)
 */
expect fun createHttpClient(): HttpClient

/**
 * Memetakan status HTTP response ke AppException yang sesuai.
 */
suspend fun HttpResponse.toAppException(): AppException {
    val bodyText = runCatching { bodyAsText() }.getOrElse { "" }
    return when (status) {
        HttpStatusCode.Unauthorized -> AppException.ServerException(
            code = 401,
            message = "Sesi Anda telah berakhir. Silakan login kembali.",
        )
        HttpStatusCode.NotFound -> AppException.ServerException(
            code = 404,
            message = "Data tidak ditemukan.",
        )
        HttpStatusCode.UnprocessableEntity -> AppException.ServerException(
            code = 422,
            message = extractApiMessage(bodyText) ?: "Data yang dikirim tidak valid.",
        )
        HttpStatusCode.InternalServerError -> AppException.ServerException(
            code = 500,
            message = "Terjadi kesalahan pada server. Coba lagi beberapa saat.",
        )
        else -> AppException.ServerException(
            code = status.value,
            message = extractApiMessage(bodyText) ?: "Kesalahan tidak diketahui (${status.value}).",
        )
    }
}

private fun extractApiMessage(body: String): String? {
    val regex = Regex("\"message\"\\s*:\\s*\"([^\"]+)\"")
    return regex.find(body)?.groupValues?.get(1)
}
