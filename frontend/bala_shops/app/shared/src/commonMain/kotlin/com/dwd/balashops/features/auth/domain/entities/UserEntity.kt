package com.dwd.balashops.features.auth.domain.entities

/**
 * Entitas domain yang merepresentasikan profil pengguna terautentikasi.
 */
data class UserEntity(
    val id: Long,
    val name: String,
    val email: String,
    val phoneNumber: String,
    val role: String,
    val createdAt: String,
)
