package com.dwd.balashops.core.di

import kotlin.reflect.KClass

/**
 * Service Locator ringan untuk Kotlin Multiplatform.
 * Mengadaptasi kemudahan penggunaan GetIt (`getIt<T>()`) pada proyek Flutter.
 *
 * Mendukung registrasi Singleton dan Factory tanpa memerlukan refleksi berat atau anotasi khusus.
 */
object AppInjector {

    private val singletons = mutableMapOf<KClass<*>, Any>()
    private val factories = mutableMapOf<KClass<*>, () -> Any>()

    fun registerSingletonInternal(clazz: KClass<*>, instance: Any) {
        singletons[clazz] = instance
    }

    fun registerFactoryInternal(clazz: KClass<*>, provider: () -> Any) {
        factories[clazz] = provider
    }

    fun getInternal(clazz: KClass<*>): Any {
        val singleton = singletons[clazz]
        if (singleton != null) return singleton

        val factory = factories[clazz]
        if (factory != null) return factory()

        throw IllegalStateException("Dependensi untuk tipe ${clazz.simpleName} belum didaftarkan di AppInjector.")
    }

    /**
     * Mendaftarkan dependensi sebagai Singleton (hanya dibuat satu kali).
     */
    inline fun <reified T : Any> registerSingleton(noinline provider: () -> T) {
        registerSingletonInternal(T::class, provider())
    }

    /**
     * Mendaftarkan dependensi sebagai Factory (dibuat instans baru setiap kali diminta).
     */
    inline fun <reified T : Any> registerFactory(noinline provider: () -> T) {
        registerFactoryInternal(T::class, provider)
    }

    /**
     * Mengambil instance dependensi yang telah didaftarkan.
     */
    inline fun <reified T : Any> get(): T {
        @Suppress("UNCHECKED_CAST")
        return getInternal(T::class) as T
    }

    /**
     * Membersihkan seluruh registrasi (biasanya digunakan untuk unit test).
     */
    fun reset() {
        singletons.clear()
        factories.clear()
    }
}

/**
 * Helper fungsi global untuk mengakses dependensi, mirip `getIt<T>()` di Flutter:
 * ```kotlin
 * val cubit = inject<ProductCubit>()
 * ```
 */
inline fun <reified T : Any> inject(): T = AppInjector.get()
