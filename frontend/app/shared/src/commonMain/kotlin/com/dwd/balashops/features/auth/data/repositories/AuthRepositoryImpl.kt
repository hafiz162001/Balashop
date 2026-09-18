package com.dwd.balashops.features.auth.data.repositories

import com.dwd.balashops.config.env.AppEnv
import com.dwd.balashops.core.error.AppException
import com.dwd.balashops.core.error.Failure
import com.dwd.balashops.core.functional.Either
import com.dwd.balashops.features.auth.data.datasources.AuthLocalDataSource
import com.dwd.balashops.features.auth.data.datasources.AuthRemoteDataSource
import com.dwd.balashops.features.auth.data.models.LoginRequestModel
import com.dwd.balashops.features.auth.data.models.RegisterRequestModel
import com.dwd.balashops.features.auth.domain.entities.AuthResultEntity
import com.dwd.balashops.features.auth.domain.repositories.AuthRepository
import kotlinx.coroutines.CancellationException

class AuthRepositoryImpl(
    private val remoteDataSource: AuthRemoteDataSource,
    private val localDataSource: AuthLocalDataSource,
) : AuthRepository {

    override suspend fun login(
        email: String,
        password: String,
    ): Either<Failure, AuthResultEntity> {
        return try {
            val response = remoteDataSource.login(
                LoginRequestModel(email = email, password = password),
            )
            localDataSource.saveSession(response)
            Either.Right(response.toEntity())
        } catch (e: CancellationException) {
            throw e
        } catch (e: AppException.ServerException) {
            Either.Left(Failure.RemoteFailure(code = e.code, message = e.message))
        } catch (e: AppException.NetworkException) {
            Either.Left(Failure.NoInternetFailure(message = e.message))
        } catch (e: Exception) {
            Either.Left(Failure.UnknownFailure(message = e.message ?: "Terjadi kesalahan saat masuk akun."))
        }
    }

    override suspend fun register(
        name: String,
        email: String,
        phoneNumber: String,
        password: String,
        passwordConfirmation: String,
    ): Either<Failure, AuthResultEntity> {
        return try {
            val response = remoteDataSource.register(
                RegisterRequestModel(
                    name = name,
                    email = email,
                    phoneNumber = phoneNumber,
                    password = password,
                    passwordConfirmation = passwordConfirmation,
                ),
            )
            localDataSource.saveSession(response)
            Either.Right(response.toEntity())
        } catch (e: CancellationException) {
            throw e
        } catch (e: AppException.ServerException) {
            Either.Left(Failure.RemoteFailure(code = e.code, message = e.message))
        } catch (e: AppException.NetworkException) {
            Either.Left(Failure.NoInternetFailure(message = e.message))
        } catch (e: Exception) {
            Either.Left(Failure.UnknownFailure(message = e.message ?: "Terjadi kesalahan saat pendaftaran akun."))
        }
    }

    override suspend fun getCurrentSession(): Either<Failure, AuthResultEntity?> {
        return try {
            val session = localDataSource.getSession()
            if (session != null) {
                Either.Right(session.toEntity())
            } else if (AppEnv.bypassLogin) {
                // Skenario bypassLogin untuk mempercepat development
                val bypassResponse = remoteDataSource.login(
                    LoginRequestModel(email = "customer@ecommerce.com", password = "password123"),
                )
                Either.Right(bypassResponse.toEntity())
            } else {
                Either.Right(null)
            }
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            Either.Left(Failure.LocalFailure(message = e.message ?: "Gagal memuat sesi pengguna."))
        }
    }

    override suspend fun logout(): Either<Failure, Unit> {
        return try {
            localDataSource.clearSession()
            Either.Right(Unit)
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            Either.Left(Failure.LocalFailure(message = e.message ?: "Gagal keluar akun."))
        }
    }
}
