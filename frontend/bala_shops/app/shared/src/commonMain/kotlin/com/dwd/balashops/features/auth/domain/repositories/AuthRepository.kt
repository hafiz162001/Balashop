package com.dwd.balashops.features.auth.domain.repositories

import com.dwd.balashops.core.error.Failure
import com.dwd.balashops.core.functional.Either
import com.dwd.balashops.features.auth.domain.entities.AuthResultEntity

/**
 * Kontrak domain repository untuk operasi autentikasi pengguna.
 */
interface AuthRepository {
    suspend fun login(
        email: String,
        password: String,
    ): Either<Failure, AuthResultEntity>

    suspend fun register(
        name: String,
        email: String,
        phoneNumber: String,
        password: String,
        passwordConfirmation: String,
    ): Either<Failure, AuthResultEntity>

    suspend fun getCurrentSession(): Either<Failure, AuthResultEntity?>

    suspend fun logout(): Either<Failure, Unit>
}
