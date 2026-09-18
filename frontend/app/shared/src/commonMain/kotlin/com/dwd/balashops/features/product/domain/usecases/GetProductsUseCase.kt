package com.dwd.balashops.features.product.domain.usecases

import com.dwd.balashops.core.error.Failure
import com.dwd.balashops.core.functional.Either
import com.dwd.balashops.core.usecase.UseCase
import com.dwd.balashops.features.product.domain.entities.ProductEntity
import com.dwd.balashops.features.product.domain.repositories.ProductRepository

data class GetProductsParams(val forceRefresh: Boolean = false)

/**
 * UseCase untuk mengambil daftar produk dari repositori.
 */
class GetProductsUseCase(
    private val repository: ProductRepository,
) : UseCase<List<ProductEntity>, GetProductsParams>() {
    override suspend operator fun invoke(params: GetProductsParams): Either<Failure, List<ProductEntity>> {
        return repository.getProducts(forceRefresh = params.forceRefresh)
    }
}
