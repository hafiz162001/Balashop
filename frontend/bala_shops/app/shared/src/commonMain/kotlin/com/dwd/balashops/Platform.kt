package com.dwd.balashops

interface Platform {
    val name: String
}

expect fun getPlatform(): Platform