package com.dwd.balashops.core.localization

import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import bala_shops.app.shared.generated.resources.Res
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch

/**
 * Manajer Lokalisasi Multi-Bahasa Bala Shops.
 * Membaca seluruh data kamus bahasa secara langsung dari berkas:
 * - composeResources/files/lang/id.json
 * - composeResources/files/lang/en.json
 * Tanpa hardcoded JSON dictionary di kode Kotlin, sehingga penambahan ratusan string
 * maupun bahasa baru (seperti ar.json) cukup dilakukan pada file JSON saja.
 */
object AppLocale {

    /**
     * Kode bahasa aktif saat ini (contoh: "id" untuk Bahasa Indonesia, "en" untuk English).
     */
    var currentLanguage by mutableStateOf("id")
        private set

    /**
     * Penanda versi data terjemahan untuk memicu rekomposisi otomatis saat kamus selesai dimuat.
     */
    var translationsVersion by mutableIntStateOf(0)
        private set

    private val translations = mutableMapOf<String, MutableMap<String, String>>()

    init {
        // Muat otomatis kamus bahasa utama saat pertama kali diakses
        CoroutineScope(Dispatchers.Default).launch {
            loadAvailableLanguages()
        }
    }

    /**
     * Memuat berkas JSON bahasa secara asinkron dari direktori composeResources/files/lang/{languageCode}.json
     */
    suspend fun loadLanguage(languageCode: String) {
        try {
            val bytes = Res.readBytes("files/lang/$languageCode.json")
            val jsonString = bytes.decodeToString()
            val parsedMap = parseFlatJson(jsonString)
            val existing = translations.getOrPut(languageCode) { mutableMapOf() }
            existing.putAll(parsedMap)
            translationsVersion++
        } catch (e: Exception) {
            println("AppLocale: Gagal memuat kamus files/lang/$languageCode.json: ${e.message}")
        }
    }

    /**
     * Memuat seluruh kamus bahasa bawaan yang tersedia di aplikasi.
     */
    suspend fun loadAvailableLanguages() {
        loadLanguage("id")
        loadLanguage("en")
    }

    /**
     * Mengubah bahasa aktif aplikasi.
     * Jika berkas bahasa belum pernah dimuat ke memori, akan dimuat secara otomatis.
     */
    fun setLanguage(languageCode: String) {
        currentLanguage = languageCode
        if (!translations.containsKey(languageCode)) {
            CoroutineScope(Dispatchers.Default).launch {
                loadLanguage(languageCode)
            }
        }
    }

    /**
     * Mendaftarkan atau memperbarui kamus bahasa dari konten string JSON mentah.
     */
    fun registerLanguage(languageCode: String, jsonString: String) {
        val parsedMap = parseFlatJson(jsonString)
        val existing = translations.getOrPut(languageCode) { mutableMapOf() }
        existing.putAll(parsedMap)
        translationsVersion++
    }

    /**
     * Menerjemahkan key string ke bahasa aktif saat ini dengan dukungan argumen dinamis.
     * Contoh: tr("home_voucher_claimed", "code" to "HEMAT50RB") atau tr("product_stock_left", "count" to 5).
     */
    fun tr(key: String, vararg args: Pair<String, Any>): String {
        // Cek bahasa aktif, lalu fallback ke Bahasa Indonesia, lalu fallback ke Bahasa Inggris, lalu fallback ke key
        val template = translations[currentLanguage]?.get(key)
            ?: translations["id"]?.get(key)
            ?: translations["en"]?.get(key)
            ?: key

        if (args.isEmpty()) return template

        var result = template
        for ((argKey, argValue) in args) {
            result = result.replace("{$argKey}", argValue.toString())
        }
        return result
    }

    /**
     * Parser JSON flat sederhana dan cepat tanpa dependensi eksternal.
     * Memetakan struktur {"key": "value", ...} secara aman dan efisien di seluruh platform KMP.
     */
    internal fun parseFlatJson(json: String): Map<String, String> {
        val result = mutableMapOf<String, String>()
        val regex = Regex("\"([a-zA-Z0-9_]+)\"\\s*:\\s*\"((?:\\\\\"|[^\"])*)\"")
        for (match in regex.findAll(json)) {
            val key = match.groupValues[1]
            val value = match.groupValues[2]
                .replace("\\\"", "\"")
                .replace("\\n", "\n")
                .replace("\\t", "\t")
            result[key] = value
        }
        return result
    }
}

/**
 * Fungsi helper composable untuk menerjemahkan string berdasarkan key aktif.
 * Reaktif terhadap perubahan [AppLocale.currentLanguage] dan [AppLocale.translationsVersion].
 */
@Composable
fun tr(key: String, vararg args: Pair<String, Any>): String {
    // Membaca state reaktif agar Compose meregister dependensi rekomposisi otomatis
    val currentLang = AppLocale.currentLanguage
    val version = AppLocale.translationsVersion
    return AppLocale.tr(key, *args)
}
