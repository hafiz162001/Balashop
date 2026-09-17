package com.dwd.balashops.core.di

import com.dwd.balashops.config.api.BalaShopApi
import com.dwd.balashops.config.api.ProdBalaShopApi
import com.dwd.balashops.core.network.createHttpClient
import com.dwd.balashops.features.auth.data.datasources.AuthLocalDataSource
import com.dwd.balashops.features.auth.data.datasources.AuthLocalDataSourceImpl
import com.dwd.balashops.features.auth.data.datasources.AuthRemoteDataSource
import com.dwd.balashops.features.auth.data.datasources.AuthRemoteDataSourceImpl
import com.dwd.balashops.features.auth.data.repositories.AuthRepositoryImpl
import com.dwd.balashops.features.auth.domain.repositories.AuthRepository
import com.dwd.balashops.features.auth.domain.usecases.GetCurrentSessionUseCase
import com.dwd.balashops.features.auth.domain.usecases.LoginUseCase
import com.dwd.balashops.features.auth.domain.usecases.LogoutUseCase
import com.dwd.balashops.features.auth.domain.usecases.RegisterUseCase
import com.dwd.balashops.features.auth.presentation.cubit.AuthCubit
import com.dwd.balashops.features.product.data.datasources.ProductLocalDataSource
import com.dwd.balashops.features.product.data.datasources.ProductLocalDataSourceImpl
import com.dwd.balashops.features.product.data.datasources.ProductRemoteDataSource
import com.dwd.balashops.features.product.data.datasources.ProductRemoteDataSourceImpl
import com.dwd.balashops.features.product.data.repositories.ProductRepositoryImpl
import com.dwd.balashops.features.product.domain.repositories.ProductRepository
import com.dwd.balashops.features.product.domain.usecases.GetProductsUseCase
import com.dwd.balashops.features.product.presentation.cubit.ProductCubit
import io.ktor.client.HttpClient

/**
 * Inisialisasi seluruh dependensi aplikasi (mirip configureInjector di injector.dart).
 */
fun initAppDependencies() {
    // 0. Network & Configuration
    AppInjector.registerSingleton<BalaShopApi> { ProdBalaShopApi }
    AppInjector.registerSingleton<HttpClient> { createHttpClient() }

    // 1. Data Sources
    AppInjector.registerSingleton<ProductRemoteDataSource> {
        ProductRemoteDataSourceImpl(api = inject(), httpClient = inject())
    }
    AppInjector.registerSingleton<ProductLocalDataSource> { ProductLocalDataSourceImpl() }
    AppInjector.registerSingleton<AuthRemoteDataSource> {
        AuthRemoteDataSourceImpl(api = inject(), httpClient = inject())
    }
    AppInjector.registerSingleton<AuthLocalDataSource> { AuthLocalDataSourceImpl() }

    // 2. Repositories
    AppInjector.registerSingleton<ProductRepository> {
        ProductRepositoryImpl(
            remoteDataSource = inject(),
            localDataSource = inject(),
        )
    }
    AppInjector.registerSingleton<AuthRepository> {
        AuthRepositoryImpl(
            remoteDataSource = inject(),
            localDataSource = inject(),
        )
    }

    // 3. Use Cases
    AppInjector.registerFactory {
        GetProductsUseCase(repository = inject())
    }
    AppInjector.registerFactory {
        LoginUseCase(authRepository = inject())
    }
    AppInjector.registerFactory {
        RegisterUseCase(authRepository = inject())
    }
    AppInjector.registerFactory {
        GetCurrentSessionUseCase(authRepository = inject())
    }
    AppInjector.registerFactory {
        LogoutUseCase(authRepository = inject())
    }

    // 4. Cubits / ViewModels
    AppInjector.registerFactory {
        ProductCubit(getProductsUseCase = inject())
    }
    AppInjector.registerFactory {
        AuthCubit(
            loginUseCase = inject(),
            registerUseCase = inject(),
            getCurrentSessionUseCase = inject(),
            logoutUseCase = inject(),
        )
    }
}
