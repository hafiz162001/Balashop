package com.dwd.balashops.features.auth.data.models

import kotlinx.serialization.SerialName
import kotlinx.serialization.Serializable

/**
 * Request payload untuk endpoint POST /auth/login.
 */
@Serializable
data class LoginRequestModel(
    val email: String,
    val password: String,
)
