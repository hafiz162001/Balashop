package com.dwd.balashops

import com.dwd.balashops.core.theme.BalaShopsTheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.tooling.preview.Preview
import com.dwd.balashops.core.di.initAppDependencies
import com.dwd.balashops.core.localization.AppLocale
import com.dwd.balashops.features.auth.domain.entities.UserEntity
import com.dwd.balashops.features.auth.presentation.pages.LoginPage
import com.dwd.balashops.features.auth.presentation.pages.RegisterPage
import com.dwd.balashops.features.home.presentation.pages.HomePage

/**
 * Daftar layar navigasi dasar untuk aplikasi Bala Shops.
 */
enum class AppScreen {
    Home,
    Login,
    Register,
}

@Composable
@Preview
fun App() {
    remember {
        initAppDependencies()
    }

    LaunchedEffect(Unit) {
        AppLocale.loadAvailableLanguages()
    }

    var currentScreen by remember { mutableStateOf(AppScreen.Home) }
    var currentUser by remember {
        mutableStateOf<UserEntity?>(
            UserEntity(
                id = 2L,
                name = "Budi Santoso",
                email = "customer@ecommerce.com",
                phoneNumber = "081234567890",
                role = "customer",
                createdAt = "2026-09-17T02:10:36.031Z",
            ),
        )
    }

    BalaShopsTheme {
        when (currentScreen) {
            AppScreen.Home -> {
                HomePage(
                    currentUser = currentUser,
                    onLogout = {
                        currentUser = null
                        currentScreen = AppScreen.Login
                    },
                )
            }

            AppScreen.Login -> {
                LoginPage(
                    onNavigateToRegister = { currentScreen = AppScreen.Register },
                    onLoginSuccess = {
                        currentUser = UserEntity(
                            id = 2L,
                            name = "Budi Santoso",
                            email = "customer@ecommerce.com",
                            phoneNumber = "081234567890",
                            role = "customer",
                            createdAt = "2026-09-17T02:10:36.031Z",
                        )
                        currentScreen = AppScreen.Home
                    },
                )
            }

            AppScreen.Register -> {
                RegisterPage(
                    onNavigateToLogin = { currentScreen = AppScreen.Login },
                    onRegisterSuccess = {
                        currentUser = UserEntity(
                            id = 3L,
                            name = "Budi Pratama",
                            email = "budi@example.com",
                            phoneNumber = "081234567890",
                            role = "customer",
                            createdAt = "2026-09-17T04:14:35.285Z",
                        )
                        currentScreen = AppScreen.Home
                    },
                )
            }
        }
    }
}