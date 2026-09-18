package com.dwd.balashops.features.auth.domain.usecases

import com.dwd.balashops.core.error.Failure
import com.dwd.balashops.core.functional.Either
import com.dwd.balashops.core.usecase.UseCase
import com.dwd.balashops.features.auth.domain.entities.AuthResultEntity
import com.dwd.balashops.features.auth.domain.repositories.AuthRepository

data class LoginParams(
    val email: String,
    val password: String,
)

class LoginUseCase(
    private val authRepository: AuthRepository,
) : UseCase<AuthResultEntity, LoginParams>() {

    override suspend operator fun invoke(params: LoginParams): Either<Failure, AuthResultEntity> {
        if (params.email.isBlank()) {
            return Either.Left(Failure.ValidationFailure(message = "Email tidak boleh kosong."))
        }
        if (params.password.isBlank()) {
            return Either.Left(Failure.ValidationFailure(message = "Kata sandi tidak boleh kosong."))
        }
        return authRepository.login(
            email = params.email.trim(),
            password = params.password,
        )
    }
}
