package com.dwd.balashops.features.product.data.repositories

import com.dwd.balashops.core.error.AppException
import com.dwd.balashops.core.error.Failure
import com.dwd.balashops.core.functional.Either
import com.dwd.balashops.features.product.data.datasources.ProductLocalDataSource
import com.dwd.balashops.features.product.data.datasources.ProductRemoteDataSource
import com.dwd.balashops.features.product.domain.entities.ProductEntity
import com.dwd.balashops.features.product.domain.repositories.ProductRepository
import kotlinx.coroutines.CancellationException

class ProductRepositoryImpl(
    private val remoteDataSource: ProductRemoteDataSource,
    private val localDataSource: ProductLocalDataSource,
) : ProductRepository {

    override suspend fun getProducts(forceRefresh: Boolean): Either<Failure, List<ProductEntity>> {
        return try {
            // Cek cache jika tidak dipaksa refresh
            if (!forceRefresh) {
                val cached = localDataSource.getCachedProducts()
                if (cached.isNotEmpty()) {
                    return Either.Right(cached.map { it.toEntity() })
                }
            }

            // Ambil data terbaru dari remote
            val remoteProducts = remoteDataSource.fetchProducts()
            localDataSource.cacheProducts(remoteProducts)

            Either.Right(remoteProducts.map { it.toEntity() })
        } catch (e: CancellationException) {
            throw e
        } catch (e: AppException.ServerException) {
            Either.Left(Failure.RemoteFailure(code = e.code, message = e.message))
        } catch (e: AppException.NetworkException) {
            Either.Left(Failure.NoInternetFailure(message = e.message))
        } catch (e: Exception) {
            Either.Left(Failure.UnknownFailure(message = e.message ?: "Gagal mengambil data produk"))
        }
    }

    override suspend fun searchProducts(query: String): Either<Failure, List<ProductEntity>> {
        return try {
            val all = localDataSource.getCachedProducts().ifEmpty {
                remoteDataSource.fetchProducts().also { localDataSource.cacheProducts(it) }
            }

            val filtered = if (query.isBlank()) {
                all
            } else {
                val lowerQuery = query.lowercase()
                all.filter {
                    it.name.lowercase().contains(lowerQuery) ||
                        (it.category?.name ?: "").lowercase().contains(lowerQuery) ||
                        it.description.lowercase().contains(lowerQuery)
                }
            }

            Either.Right(filtered.map { it.toEntity() })
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            Either.Left(Failure.UnknownFailure(message = e.message ?: "Gagal mencari produk"))
        }
    }
}
