package com.dwd.balashops.features.product.data.datasources

import com.dwd.balashops.features.product.data.models.ProductModel

interface ProductLocalDataSource {
    suspend fun getCachedProducts(): List<ProductModel>
    suspend fun cacheProducts(products: List<ProductModel>)
    suspend fun clearCache()
}

class ProductLocalDataSourceImpl : ProductLocalDataSource {

    private val cachedList = mutableListOf<ProductModel>()

    override suspend fun getCachedProducts(): List<ProductModel> {
        return cachedList.toList()
    }

    override suspend fun cacheProducts(products: List<ProductModel>) {
        cachedList.clear()
        cachedList.addAll(products)
    }

    override suspend fun clearCache() {
        cachedList.clear()
    }
}
