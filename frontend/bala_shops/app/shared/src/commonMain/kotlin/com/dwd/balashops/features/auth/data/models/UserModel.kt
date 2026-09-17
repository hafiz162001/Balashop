package com.dwd.balashops.features.auth.data.models

import com.dwd.balashops.features.auth.domain.entities.UserEntity
import kotlinx.serialization.SerialName
import kotlinx.serialization.Serializable

/**
 * Model DTO representasi objek user dari respons JSON backend.
 */
@Serializable
data class UserModel(
    val id: Long,
    val name: String,
    val email: String,
    @SerialName("phone_number") val phoneNumber: String = "",
    @SerialName("avatar_url") val avatarUrl: String = "",
    val role: String = "customer",
    @SerialName("created_at") val createdAt: String = "",
) {
    fun toEntity(): UserEntity = UserEntity(
        id = id,
        name = name,
        email = email,
        phoneNumber = phoneNumber,
        role = role,
        createdAt = createdAt,
    )

    companion object {
        fun fromEntity(entity: UserEntity): UserModel = UserModel(
            id = entity.id,
            name = entity.name,
            email = entity.email,
            phoneNumber = entity.phoneNumber,
            role = entity.role,
            createdAt = entity.createdAt,
        )
    }
}
