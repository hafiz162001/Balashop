package com.dwd.balashops.core.usecase

import com.dwd.balashops.core.error.Failure
import com.dwd.balashops.core.functional.Either

/**
 * Kontrak dasar UseCase untuk Domain Layer.
 *
 * Menggunakan `operator fun invoke` sehingga use case dapat dipanggil langsung seperti fungsi:
 * Contoh:
 * ```kotlin
 * val result = getProductsUseCase(NoParams)
 * ```
 *
 * @param Type Tipe data kembalian saat operasi sukses.
 * @param Params Parameter input yang dibutuhkan saat mengeksekusi UseCase.
 */
abstract class UseCase<out Type, in Params> {
    abstract suspend operator fun invoke(params: Params): Either<Failure, Type>
}

/**
 * Parameter kosong jika UseCase tidak membutuhkan argumen.
 */
object NoParams
