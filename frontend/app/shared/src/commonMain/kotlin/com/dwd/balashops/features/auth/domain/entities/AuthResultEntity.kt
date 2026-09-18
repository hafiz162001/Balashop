package com.dwd.balashops.features.auth.domain.entities

/**
 * Entitas hasil autentikasi (Login / Register) yang menyimpan token sesi dan data profil user.
 */
data class AuthResultEntity(
    val user: UserEntity,
    val token: String,
    val tokenType: String,
)
