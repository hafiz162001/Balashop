package com.dwd.balashops.features.auth.data.models

import kotlinx.serialization.SerialName
import kotlinx.serialization.Serializable

/**
 * Request payload untuk endpoint POST /auth/register.
 */
@Serializable
data class RegisterRequestModel(
    val name: String,
    val email: String,
    @SerialName("phone_number") val phoneNumber: String,
    val password: String,
    @SerialName("password_confirmation") val passwordConfirmation: String,
)
