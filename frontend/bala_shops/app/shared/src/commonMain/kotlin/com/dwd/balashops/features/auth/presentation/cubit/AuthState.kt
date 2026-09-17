package com.dwd.balashops.features.auth.presentation.cubit

import com.dwd.balashops.features.auth.domain.entities.AuthResultEntity

enum class AuthStatus {
    INITIAL,
    LOADING,
    SUCCESS,
    ERROR,
}

data class AuthState(
    val status: AuthStatus = AuthStatus.INITIAL,
    val session: AuthResultEntity? = null,
    val errorMessage: String = "",
    val successMessage: String = "",
    val isPasswordVisible: Boolean = false,
    val isConfirmationVisible: Boolean = false,
    val rememberMe: Boolean = true,
) {
    val isAuthenticated: Boolean get() = session != null
    val isLoading: Boolean get() = status == AuthStatus.LOADING

    companion object {
        fun initial(): AuthState = AuthState()
    }
}
