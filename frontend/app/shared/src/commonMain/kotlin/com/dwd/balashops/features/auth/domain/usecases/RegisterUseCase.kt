package com.dwd.balashops.features.auth.domain.usecases

import com.dwd.balashops.core.error.Failure
import com.dwd.balashops.core.functional.Either
import com.dwd.balashops.core.usecase.UseCase
import com.dwd.balashops.features.auth.domain.entities.AuthResultEntity
import com.dwd.balashops.features.auth.domain.repositories.AuthRepository

data class RegisterParams(
    val name: String,
    val email: String,
    val phoneNumber: String,
    val password: String,
    val passwordConfirmation: String,
)

class RegisterUseCase(
    private val authRepository: AuthRepository,
) : UseCase<AuthResultEntity, RegisterParams>() {

    override suspend operator fun invoke(params: RegisterParams): Either<Failure, AuthResultEntity> {
        if (params.name.isBlank()) {
            return Either.Left(Failure.ValidationFailure(message = "Nama lengkap wajib diisi."))
        }
        if (params.email.isBlank()) {
            return Either.Left(Failure.ValidationFailure(message = "Alamat email wajib diisi."))
        }
        if (params.password.length < 6) {
            return Either.Left(Failure.ValidationFailure(message = "Kata sandi minimal terdiri dari 6 karakter."))
        }
        if (params.password != params.passwordConfirmation) {
            return Either.Left(Failure.ValidationFailure(message = "Konfirmasi kata sandi tidak cocok."))
        }

        return authRepository.register(
            name = params.name.trim(),
            email = params.email.trim(),
            phoneNumber = params.phoneNumber.trim(),
            password = params.password,
            passwordConfirmation = params.passwordConfirmation,
        )
    }
}
