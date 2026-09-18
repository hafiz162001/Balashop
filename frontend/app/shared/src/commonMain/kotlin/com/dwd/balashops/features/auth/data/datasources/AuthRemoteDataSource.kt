package com.dwd.balashops.features.auth.data.datasources

import com.dwd.balashops.config.api.ApiEndpoints
import com.dwd.balashops.config.api.BalaShopApi
import com.dwd.balashops.core.error.AppException
import com.dwd.balashops.core.network.ApiResponse
import com.dwd.balashops.core.network.createHttpClient
import com.dwd.balashops.core.network.toAppException
import com.dwd.balashops.features.auth.data.models.AuthResponseModel
import com.dwd.balashops.features.auth.data.models.LoginRequestModel
import com.dwd.balashops.features.auth.data.models.RegisterRequestModel
import io.ktor.client.HttpClient
import io.ktor.client.call.body
import io.ktor.client.request.post
import io.ktor.client.request.setBody
import io.ktor.http.isSuccess

interface AuthRemoteDataSource {
    suspend fun login(request: LoginRequestModel): AuthResponseModel
    suspend fun register(request: RegisterRequestModel): AuthResponseModel
}

class AuthRemoteDataSourceImpl(
    private val api: BalaShopApi,
    private val httpClient: HttpClient = createHttpClient(),
) : AuthRemoteDataSource {

    override suspend fun login(request: LoginRequestModel): AuthResponseModel {
        return try {
            val response = httpClient.post("${api.baseUrl}${ApiEndpoints.AUTH_LOGIN}") {
                setBody(request)
            }

            if (!response.status.isSuccess()) {
                throw response.toAppException()
            }

            val apiResponse = response.body<ApiResponse<AuthResponseModel>>()
            apiResponse.data
                ?: throw AppException.ServerException(
                    code = 200,
                    message = "Data autentikasi tidak ditemukan dalam respons server.",
                )
        } catch (e: AppException) {
            throw e
        } catch (e: Exception) {
            throw AppException.NetworkException(
                message = "Gagal terhubung ke server: ${e.message ?: "Periksa koneksi internet Anda."}",
            )
        }
    }

    override suspend fun register(request: RegisterRequestModel): AuthResponseModel {
        return try {
            val response = httpClient.post("${api.baseUrl}${ApiEndpoints.AUTH_REGISTER}") {
                setBody(request)
            }

            if (!response.status.isSuccess()) {
                throw response.toAppException()
            }

            val apiResponse = response.body<ApiResponse<AuthResponseModel>>()
            apiResponse.data
                ?: throw AppException.ServerException(
                    code = 200,
                    message = "Data registrasi tidak ditemukan dalam respons server.",
                )
        } catch (e: AppException) {
            throw e
        } catch (e: Exception) {
            throw AppException.NetworkException(
                message = "Gagal mendaftarkan akun: ${e.message ?: "Periksa koneksi internet Anda."}",
            )
        }
    }
}
