package com.dwd.balashops.features.auth.domain.usecases

import com.dwd.balashops.core.error.Failure
import com.dwd.balashops.core.functional.Either
import com.dwd.balashops.core.usecase.NoParams
import com.dwd.balashops.core.usecase.UseCase
import com.dwd.balashops.features.auth.domain.entities.AuthResultEntity
import com.dwd.balashops.features.auth.domain.repositories.AuthRepository

class GetCurrentSessionUseCase(
    private val authRepository: AuthRepository,
) : UseCase<AuthResultEntity?, NoParams>() {

    override suspend operator fun invoke(params: NoParams): Either<Failure, AuthResultEntity?> {
        return authRepository.getCurrentSession()
    }
}
