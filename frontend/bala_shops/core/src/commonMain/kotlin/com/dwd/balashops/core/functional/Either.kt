package com.dwd.balashops.core.functional

/**
 * Representasi tipe fungsional Either yang menampung dua kemungkinan nilai:
 * [Left] biasanya digunakan untuk Failure / Error.
 * [Right] digunakan untuk nilai Sukses (Success value).
 *
 * Pola ini mengadaptasi penggunaan Either (dari dartz/fpdart) pada arsitektur Flutter.
 */
sealed interface Either<out L, out R> {
    data class Left<out L>(val value: L) : Either<L, Nothing>
    data class Right<out R>(val value: R) : Either<Nothing, R>

    val isLeft: Boolean get() = this is Left<L>
    val isRight: Boolean get() = this is Right<R>

    fun getLeftOrNull(): L? = when (this) {
        is Left -> value
        is Right -> null
    }

    fun getRightOrNull(): R? = when (this) {
        is Left -> null
        is Right -> value
    }
}

/**
 * Menjalankan [onLeft] jika bernilai [Either.Left], atau [onRight] jika [Either.Right].
 */
inline fun <L, R, T> Either<L, R>.fold(
    onLeft: (L) -> T,
    onRight: (R) -> T,
): T = when (this) {
    is Either.Left -> onLeft(value)
    is Either.Right -> onRight(value)
}

/**
 * Melakukan transformasi nilai [Either.Right] jika berhasil.
 */
inline fun <L, R, T> Either<L, R>.map(transform: (R) -> T): Either<L, T> = when (this) {
    is Either.Left -> this
    is Either.Right -> Either.Right(transform(value))
}

/**
 * Mengambil nilai Right atau nilai cadangan [default] jika bernilai Left.
 */
inline fun <L, R> Either<L, R>.getOrElse(default: (L) -> R): R = when (this) {
    is Either.Left -> default(value)
    is Either.Right -> value
}
