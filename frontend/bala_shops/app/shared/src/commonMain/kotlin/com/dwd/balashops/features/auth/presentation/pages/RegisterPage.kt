package com.dwd.balashops.features.auth.presentation.pages

import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Scaffold
import androidx.compose.material3.SnackbarHost
import androidx.compose.material3.SnackbarHostState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.remember
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import com.dwd.balashops.core.components.ResponsiveContainer
import com.dwd.balashops.core.cubit.CubitBuilder
import com.dwd.balashops.core.cubit.rememberCubit
import com.dwd.balashops.core.di.inject
import com.dwd.balashops.features.auth.presentation.cubit.AuthCubit
import com.dwd.balashops.features.auth.presentation.cubit.AuthStatus
import com.dwd.balashops.features.auth.presentation.pages.views.AuthFooterPromptView
import com.dwd.balashops.features.auth.presentation.pages.views.AuthHeaderView
import com.dwd.balashops.features.auth.presentation.pages.views.RegisterFormView

/**
 * Halaman utama Registrasi Akun Baru (Thin Composition Root).
 * Mengatur komposisi header, form pendaftaran, dan navigasi balik ke login.
 */
@Composable
fun RegisterPage(
    onNavigateToLogin: () -> Unit,
    onRegisterSuccess: () -> Unit,
    modifier: Modifier = Modifier,
    cubit: AuthCubit = rememberCubit { inject<AuthCubit>() },
) {
    val snackbarHostState = remember { SnackbarHostState() }

    Scaffold(
        modifier = modifier.fillMaxSize(),
        snackbarHost = { SnackbarHost(snackbarHostState) },
    ) { innerPadding ->
        ResponsiveContainer {
            CubitBuilder(cubit) { state ->
                LaunchedEffect(state.status, state.successMessage) {
                    if (state.status == AuthStatus.SUCCESS) {
                        if (state.successMessage.isNotBlank()) {
                            snackbarHostState.showSnackbar(state.successMessage)
                        }
                        onRegisterSuccess()
                    }
                }

                Column(
                    modifier = Modifier
                        .fillMaxSize()
                        .padding(innerPadding)
                        .verticalScroll(rememberScrollState()),
                ) {
                    Spacer(modifier = Modifier.height(24.dp))

                    AuthHeaderView(
                        title = "Buat Akun Baru",
                        subtitle = "Daftar sekarang untuk menikmati penawaran eksklusif dan kemudahan bertransaksi.",
                    )

                    Spacer(modifier = Modifier.height(16.dp))

                    RegisterFormView(
                        isLoading = state.isLoading,
                        errorMessage = state.errorMessage,
                        isPasswordVisible = state.isPasswordVisible,
                        isConfirmationVisible = state.isConfirmationVisible,
                        onTogglePasswordVisibility = { cubit.togglePasswordVisibility() },
                        onToggleConfirmationVisibility = { cubit.toggleConfirmationVisibility() },
                        onSubmit = { name, email, phone, password, confirmation ->
                            cubit.register(
                                name = name,
                                email = email,
                                phoneNumber = phone,
                                password = password,
                                passwordConfirmation = confirmation,
                            )
                        },
                    )

                    Spacer(modifier = Modifier.height(8.dp))

                    AuthFooterPromptView(
                        promptText = "Sudah memiliki akun?",
                        actionText = "Masuk di Sini",
                        onActionClick = onNavigateToLogin,
                    )

                    Spacer(modifier = Modifier.height(24.dp))
                }
            }
        }
    }
}
