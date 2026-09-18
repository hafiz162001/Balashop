# ============================================================================
# Bala Shops E-Commerce - Aturan ProGuard & R8 Obfuscation
# ============================================================================

# 1. Atribut Umum & Metadata
-keepattributes *Annotation*,Signature,InnerClasses,EnclosingMethod
-repackageclasses 'com.dwd.balashops.obf'
-allowaccessmodification

# 2. Pemeliharaan Line Number untuk Crash Reporting (Mapping File)
-keepattributes SourceFile,LineNumberTable
-renamesourcefileattribute SourceFile

# 3. Model Data & Entitas E-Commerce (Cegah kerusakan JSON Serialization)
-keep class com.dwd.balashops.features.**.data.models.** { *; }
-keepclassmembers class com.dwd.balashops.features.**.data.models.** {
    <fields>;
    <init>(...);
}
-keep class com.dwd.balashops.features.**.domain.entities.** { *; }
-keepclassmembers class com.dwd.balashops.features.**.domain.entities.** {
    <fields>;
    <init>(...);
}

# 4. Kotlin Multiplatform & Coroutines
-dontwarn kotlinx.coroutines.**
-keepnames class kotlinx.coroutines.** { *; }
-keepclassmembernames class kotlinx.coroutines.** { *; }

# 5. Compose Multiplatform & UI Runtime
-keep class androidx.compose.** { *; }
-dontwarn androidx.compose.**
-keepclassmembers class androidx.compose.** { *; }

# 6. Lifecycle & ViewModel
-keep class androidx.lifecycle.** { *; }
-dontwarn androidx.lifecycle.**

# 7. Pemangkasan Logcat Debug di Build Rilis (Cegah Kebocoran Token/Parameter)
-assumenosideeffects class android.util.Log {
    public static boolean isLoggable(java.lang.String, int);
    public static int v(...);
    public static int d(...);
    public static int i(...);
}

# 8. Modul Keamanan Aplikasi (Jaga metode integritas)
-keep class com.dwd.balashops.core.security.** { *; }
-keepclassmembers class com.dwd.balashops.core.security.** {
    public *;
}