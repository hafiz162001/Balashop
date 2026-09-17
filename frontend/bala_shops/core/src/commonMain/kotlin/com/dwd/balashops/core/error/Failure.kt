package com.dwd.balashops.core.error

/**
 * Base Failure class untuk domain layer.
 * Memetakan kegagalan operasi data ke tipe yang dipahami oleh domain & presentation.
 * Mengikuti pola Failure dari Clean Architecture (seperti di islam_kit_mobile).
 */
sealed class Failure(
    val code: Int = 0,
    val message: String,
) {
    class RemoteFailure(
        code: Int,
        message: String,
    ) : Failure(code = code, message = message)

    class NoInternetFailure(
        message: String = "Tidak ada koneksi internet. Periksa jaringan Anda.",
    ) : Failure(code = -1, message = message)

    class TimeoutFailure(
        message: String = "Koneksi terputus karena batas waktu habis.",
    ) : Failure(code = -2, message = message)

    class LocalFailure(
        code: Int = -3,
        message: String = "Gagal memproses data lokal / cache.",
    ) : Failure(code = code, message = message)

    class ValidationFailure(
        message: String,
        code: Int = -4,
    ) : Failure(code = code, message = message)

    class UnknownFailure(
        message: String = "Terjadi kesalahan yang tidak diketahui.",
    ) : Failure(code = -99, message = message)

    override fun toString(): String = "${this::class.simpleName}(code=$code, message='$message')"
}
