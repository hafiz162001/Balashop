package com.dwd.balashops.features.product.data.datasources

import com.dwd.balashops.config.api.ApiEndpoints
import com.dwd.balashops.config.api.BalaShopApi
import com.dwd.balashops.core.error.AppException
import com.dwd.balashops.core.network.ApiResponse
import com.dwd.balashops.core.network.PaginatedData
import com.dwd.balashops.core.network.createHttpClient
import com.dwd.balashops.core.network.toAppException
import com.dwd.balashops.features.product.data.models.CategoryModel
import com.dwd.balashops.features.product.data.models.ProductModel
import io.ktor.client.HttpClient
import io.ktor.client.call.body
import io.ktor.client.request.get
import io.ktor.client.request.parameter
import io.ktor.http.isSuccess

interface ProductRemoteDataSource {
    suspend fun fetchProducts(category: String? = null, search: String? = null): List<ProductModel>
    suspend fun fetchCategories(): List<CategoryModel>
    suspend fun fetchProductDetail(slugOrId: String): ProductModel?
}

class ProductRemoteDataSourceImpl(
    private val api: BalaShopApi? = null,
    private val httpClient: HttpClient = createHttpClient(),
) : ProductRemoteDataSource {

    private val baseUrl get() = api?.baseUrl ?: "https://e-comerce-combo.vercel.app/api/v1"

    override suspend fun fetchProducts(category: String?, search: String?): List<ProductModel> {
        return try {
            val response = httpClient.get("$baseUrl${ApiEndpoints.PRODUCTS}") {
                if (!category.isNullOrBlank()) parameter("category", category)
                if (!search.isNullOrBlank()) parameter("search", search)
            }

            if (!response.status.isSuccess()) {
                throw response.toAppException()
            }

            val apiResponse = response.body<ApiResponse<PaginatedData<ProductModel>>>()
            apiResponse.data?.data ?: emptyList()
        } catch (e: AppException) {
            throw e
        } catch (e: Exception) {
            throw AppException.NetworkException(
                message = "Gagal memuat produk: ${e.message ?: "Periksa koneksi internet Anda."}",
            )
        }
    }

    override suspend fun fetchCategories(): List<CategoryModel> {
        return try {
            val response = httpClient.get("$baseUrl${ApiEndpoints.CATEGORIES}")

            if (!response.status.isSuccess()) {
                throw response.toAppException()
            }

            val apiResponse = response.body<ApiResponse<List<CategoryModel>>>()
            apiResponse.data ?: emptyList()
        } catch (e: AppException) {
            throw e
        } catch (e: Exception) {
            throw AppException.NetworkException(
                message = "Gagal memuat kategori: ${e.message ?: "Periksa koneksi internet Anda."}",
            )
        }
    }

    override suspend fun fetchProductDetail(slugOrId: String): ProductModel? {
        return try {
            val response = httpClient.get("$baseUrl${ApiEndpoints.productDetail(slugOrId)}")

            if (!response.status.isSuccess()) {
                throw response.toAppException()
            }

            val apiResponse = response.body<ApiResponse<ProductModel>>()
            apiResponse.data
        } catch (e: AppException) {
            throw e
        } catch (e: Exception) {
            throw AppException.NetworkException(
                message = "Gagal memuat detail produk: ${e.message ?: "Periksa koneksi internet Anda."}",
            )
        }
    }
}
