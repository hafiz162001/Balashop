package com.dwd.balashops.core.network

import io.ktor.client.HttpClient
import io.ktor.client.engine.js.Js

/**
 * Implementasi JS menggunakan Js engine (browser/Node.js fetch API).
 */
actual fun createHttpClient(): HttpClient = HttpClient(Js) {
    install(io.ktor.client.plugins.contentnegotiation.ContentNegotiation) {
        io.ktor.serialization.kotlinx.json.json(
            kotlinx.serialization.json.Json {
                ignoreUnknownKeys = true
                isLenient = true
                coerceInputValues = true
            }
        )
    }
    install(io.ktor.client.plugins.HttpTimeout) {
        requestTimeoutMillis = 30_000L
        connectTimeoutMillis = 15_000L
        socketTimeoutMillis = 30_000L
    }
    io.ktor.client.plugins.defaultRequest {
        io.ktor.http.contentType(io.ktor.http.ContentType.Application.Json)
    }
}
