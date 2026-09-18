package com.dwd.balashops.features.auth.data.datasources

import com.dwd.balashops.features.auth.data.models.AuthResponseModel

interface AuthLocalDataSource {
    suspend fun saveSession(authResponse: AuthResponseModel)
    suspend fun getSession(): AuthResponseModel?
    suspend fun clearSession()
}

class AuthLocalDataSourceImpl : AuthLocalDataSource {
    private var activeSession: AuthResponseModel? = null

    override suspend fun saveSession(authResponse: AuthResponseModel) {
        activeSession = authResponse
    }

    override suspend fun getSession(): AuthResponseModel? {
        return activeSession
    }

    override suspend fun clearSession() {
        activeSession = null
    }
}
