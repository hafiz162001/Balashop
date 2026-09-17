package com.dwd.balashops.features.product.domain.repositories

import com.dwd.balashops.core.error.Failure
import com.dwd.balashops.core.functional.Either
import com.dwd.balashops.features.product.domain.entities.ProductEntity

/**
 * Kontrak repositori produk untuk lapisan domain.
 */
interface ProductRepository {
    suspend fun getProducts(forceRefresh: Boolean = false): Either<Failure, List<ProductEntity>>
    suspend fun searchProducts(query: String): Either<Failure, List<ProductEntity>>
}
