package com.dwd.balashops.features.auth.data.models

import kotlinx.serialization.SerialName
import kotlinx.serialization.Serializable

/**
 * Model DTO representasi paket data sukses autentikasi (user, token, tokenType).
 * Field "data" dari respons backend: { user, token, token_type }.
 */
@Serializable
data class AuthResponseModel(
    val user: UserModel,
    val token: String,
    @SerialName("token_type") val tokenType: String = "Bearer",
) {
    fun toEntity(): com.dwd.balashops.features.auth.domain.entities.AuthResultEntity =
        com.dwd.balashops.features.auth.domain.entities.AuthResultEntity(
            user = user.toEntity(),
            token = token,
            tokenType = tokenType,
        )
}
