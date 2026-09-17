package com.dwd.balashops.features.auth.presentation.cubit

import com.dwd.balashops.core.cubit.Cubit
import com.dwd.balashops.core.functional.fold
import com.dwd.balashops.core.usecase.NoParams
import com.dwd.balashops.features.auth.domain.usecases.GetCurrentSessionUseCase
import com.dwd.balashops.features.auth.domain.usecases.LoginParams
import com.dwd.balashops.features.auth.domain.usecases.LoginUseCase
import com.dwd.balashops.features.auth.domain.usecases.LogoutUseCase
import com.dwd.balashops.features.auth.domain.usecases.RegisterParams
import com.dwd.balashops.features.auth.domain.usecases.RegisterUseCase
import kotlinx.coroutines.launch

class AuthCubit(
    private val loginUseCase: LoginUseCase,
    private val registerUseCase: RegisterUseCase,
    private val getCurrentSessionUseCase: GetCurrentSessionUseCase,
    private val logoutUseCase: LogoutUseCase,
) : Cubit<AuthState>(AuthState.initial()) {

    fun checkSession() {
        cubitScope.launch {
            val result = getCurrentSessionUseCase(NoParams)
            result.fold(
                onLeft = {
                    emit(currentState.copy(session = null))
                },
                onRight = { session ->
                    emit(currentState.copy(session = session))
                },
            )
        }
    }

    fun login(email: String, password: String) {
        cubitScope.launch {
            emit(
                currentState.copy(
                    status = AuthStatus.LOADING,
                    errorMessage = "",
                    successMessage = "",
                ),
            )

            val result = loginUseCase(LoginParams(email = email, password = password))

            result.fold(
                onLeft = { failure ->
                    emit(
                        currentState.copy(
                            status = AuthStatus.ERROR,
                            errorMessage = failure.message,
                        ),
                    )
                },
                onRight = { session ->
                    emit(
                        currentState.copy(
                            status = AuthStatus.SUCCESS,
                            session = session,
                            successMessage = "Login berhasil. Selamat datang kembali, ${session.user.name}!",
                            errorMessage = "",
                        ),
                    )
                },
            )
        }
    }

    fun register(
        name: String,
        email: String,
        phoneNumber: String,
        password: String,
        passwordConfirmation: String,
    ) {
        cubitScope.launch {
            emit(
                currentState.copy(
                    status = AuthStatus.LOADING,
                    errorMessage = "",
                    successMessage = "",
                ),
            )

            val result = registerUseCase(
                RegisterParams(
                    name = name,
                    email = email,
                    phoneNumber = phoneNumber,
                    password = password,
                    passwordConfirmation = passwordConfirmation,
                ),
            )

            result.fold(
                onLeft = { failure ->
                    emit(
                        currentState.copy(
                            status = AuthStatus.ERROR,
                            errorMessage = failure.message,
                        ),
                    )
                },
                onRight = { session ->
                    emit(
                        currentState.copy(
                            status = AuthStatus.SUCCESS,
                            session = session,
                            successMessage = "Registrasi berhasil! Selamat bergabung, ${session.user.name}.",
                            errorMessage = "",
                        ),
                    )
                },
            )
        }
    }

    fun logout() {
        cubitScope.launch {
            emit(currentState.copy(status = AuthStatus.LOADING))
            val result = logoutUseCase(NoParams)
            result.fold(
                onLeft = { failure ->
                    emit(currentState.copy(status = AuthStatus.ERROR, errorMessage = failure.message))
                },
                onRight = {
                    emit(
                        AuthState.initial().copy(
                            status = AuthStatus.INITIAL,
                            successMessage = "Anda telah berhasil keluar.",
                        ),
                    )
                },
            )
        }
    }

    fun togglePasswordVisibility() {
        emit(currentState.copy(isPasswordVisible = !currentState.isPasswordVisible))
    }

    fun toggleConfirmationVisibility() {
        emit(currentState.copy(isConfirmationVisible = !currentState.isConfirmationVisible))
    }

    fun toggleRememberMe(value: Boolean) {
        emit(currentState.copy(rememberMe = value))
    }

    fun clearMessages() {
        emit(currentState.copy(errorMessage = "", successMessage = ""))
    }
}
