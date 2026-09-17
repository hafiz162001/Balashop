package com.dwd.balashops.core.security

import android.content.Context
import android.content.pm.PackageManager
import android.os.Build
import android.os.Debug
import java.io.File
import java.security.MessageDigest

/**
 * Hasil audit integritas dan keamanan aplikasi pada saat runtime.
 */
data class SecurityAuditResult(
    val isRooted: Boolean,
    val isDebuggerAttached: Boolean,
    val activeSignatureSha256: String,
    val isSignatureVerified: Boolean,
) {
    val isSecure: Boolean
        get() = !isRooted && !isDebuggerAttached && isSignatureVerified
}

/**
 * Manajer keamanan dan integritas aplikasi (Anti-Tamper & Anti-Reverse Engineering).
 * Bertanggung jawab mendeteksi re-packaging, rooting, hooking, dan debugging ilegal.
 */
object AppSecurityManager {

    private val KNOWN_ROOT_PATHS = listOf(
        "/system/app/Superuser.apk",
        "/sbin/su",
        "/system/bin/su",
        "/system/xbin/su",
        "/data/local/xbin/su",
        "/data/local/bin/su",
        "/system/sd/xbin/su",
        "/system/bin/failsafe/su",
        "/data/local/su",
        "/su/bin/su",
    )

    /**
     * Mengambil sidik jari (SHA-256 fingerprint) dari sertifikat penandatangan APK aktif.
     */
    fun getActiveSignatureSha256(context: Context): String {
        return try {
            val signatures = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
                val packageInfo = context.packageManager.getPackageInfo(
                    context.packageName,
                    PackageManager.GET_SIGNING_CERTIFICATES,
                )
                packageInfo.signingInfo?.apkContentsSigners
            } else {
                @Suppress("DEPRECATION")
                val packageInfo = context.packageManager.getPackageInfo(
                    context.packageName,
                    PackageManager.GET_SIGNATURES,
                )
                @Suppress("DEPRECATION")
                packageInfo.signatures
            }

            val rawBytes = signatures?.firstOrNull()?.toByteArray() ?: return ""
            val messageDigest = MessageDigest.getInstance("SHA-256")
            val digestBytes = messageDigest.digest(rawBytes)

            digestBytes.joinToString(":") { "%02X".format(it) }
        } catch (e: Exception) {
            ""
        }
    }

    /**
     * Memeriksa apakah signature sertifikat APK sesuai dengan signature resmi yang diharapkan.
     * Jika APK dibongkar lalu di-rebuild oleh pihak ketiga, signature dipastikan berbeda.
     */
    fun verifySignature(context: Context, expectedSha256: String): Boolean {
        if (expectedSha256.isBlank()) return true
        val active = getActiveSignatureSha256(context)
        return active.equals(expectedSha256.trim(), ignoreCase = true)
    }

    /**
     * Mendeteksi apakah perangkat dalam kondisi telah di-root.
     */
    fun isDeviceRooted(): Boolean {
        // Cek Build tags (biasanya 'test-keys' pada custom ROM / rooted build)
        val buildTags = Build.TAGS
        if (buildTags != null && buildTags.contains("test-keys")) {
            return true
        }

        // Cek keberadaan binary 'su' di direktori sistem standar
        for (path in KNOWN_ROOT_PATHS) {
            try {
                if (File(path).exists()) {
                    return true
                }
            } catch (_: Exception) {
                // Ignore security exception
            }
        }

        // Cek eksekusi perintah 'which su'
        return try {
            val process = Runtime.getRuntime().exec(arrayOf("/system/xbin/which", "su"))
            val exitCode = process.waitFor()
            exitCode == 0
        } catch (_: Exception) {
            false
        }
    }

    /**
     * Mendeteksi apakah debugger eksternal sedang terpasang pada proses aplikasi.
     */
    fun isDebuggerAttached(): Boolean {
        return Debug.isDebuggerConnected() || Debug.waitingForDebugger()
    }

    /**
     * Menjalankan audit menyeluruh terhadap status keamanan perangkat dan APK.
     */
    fun performSecurityAudit(
        context: Context,
        expectedReleaseSha256: String? = null,
    ): SecurityAuditResult {
        val activeSignature = getActiveSignatureSha256(context)
        val isSignatureValid = if (expectedReleaseSha256 != null && expectedReleaseSha256.isNotBlank()) {
            activeSignature.equals(expectedReleaseSha256.trim(), ignoreCase = true)
        } else {
            true // Mode toleran untuk debugging lokal
        }

        return SecurityAuditResult(
            isRooted = isDeviceRooted(),
            isDebuggerAttached = isDebuggerAttached(),
            activeSignatureSha256 = activeSignature,
            isSignatureVerified = isSignatureValid,
        )
    }
}
