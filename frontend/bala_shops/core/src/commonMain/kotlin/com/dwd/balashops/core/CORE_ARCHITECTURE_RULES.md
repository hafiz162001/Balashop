# ATURAN & ARSITEKTUR LAPISAN CORE KOTLIN MULTIPLATFORM

Dokumen ini menjelaskan fondasi dasar Clean Architecture yang digunakan di dalam modul `:core` pada proyek Kotlin Multiplatform ini, mengadopsi pola yang sama dengan arsitektur Flutter yang telah terstandarisasi.

## Berkas yang Terkait
- `functional/Either.kt` (Struktur tipe fungsional untuk menangani Success atau Failure)
- `error/Failure.kt` (Hirarki kelas kegagalan/error yang dipahami oleh Domain dan UI layer)
- `error/AppException.kt` (Hirarki exception teknis dari DataSource/Network)
- `usecase/UseCase.kt` (Kontrak dasar abstraksi use case dengan pemanggilan `invoke`)

## Alur Kerja Logika Core

1. **Penanganan Error Terkendali (Functional Error Handling):**
   - Berbeda dengan pendekatan melempar `throw Exception` secara bebas yang rentan menyebabkan *crash* pada aplikasi, arsitektur ini mewajibkan setiap operasi bisnis di repository dan use case mengembalikan tipe `Either<Failure, T>`.
   - `Either.Left` membungkus objek turunan dari `Failure`.
   - `Either.Right` membungkus data hasil yang sukses bertipe `T`.

2. **Penerjemahan Exception ke Failure:**
   - Ketika data source mengalami kegagalan (misalnya server mengembalikan 500 atau koneksi internet mati), data source akan melempar `AppException`.
   - Lapisan `RepositoryImpl` menangkap `AppException` tersebut dan memetakannya menjadi representasi `Failure` yang sesuai (`RemoteFailure`, `NoInternetFailure`, dll.) sebelum dibungkus ke dalam `Either.Left`.

3. **Eksekusi UseCase:**
   - Semua use case mengimplementasikan kelas abstrak `UseCase<Type, Params>`.
   - Menggunakan Kotlin `operator fun invoke`, use case dapat dipanggil secara langsung layaknya fungsi reguler.
   - Jika tidak membutuhkan parameter, gunakan objek `NoParams`.

## Contoh Penggunaan Konkret

### 1. Mendefinisikan Use Case
```kotlin
class GetProfileUseCase(
    private val repository: ProfileRepository
) : UseCase<ProfileEntity, NoParams>() {
    override suspend operator fun invoke(params: NoParams): Either<Failure, ProfileEntity> {
        return repository.getProfile()
    }
}
```

### 2. Mengonsumsi di Cubit / ViewModel
```kotlin
cubitScope.launch {
    emit(state.copyWith(status = ProfileStatus.Loading))
    
    val result = getProfileUseCase(NoParams)
    result.fold(
        onLeft = { failure ->
            emit(state.copyWith(
                status = ProfileStatus.Error,
                errorMessage = failure.message
            ))
        },
        onRight = { profile ->
            emit(state.copyWith(
                status = ProfileStatus.Success,
                data = profile
            ))
        }
    )
}
```

## Catatan & Penanganan Kasus Khusus (Edge Cases)
- **Kompatibilitas Multiplatform:** Seluruh kode di dalam modul `:core` ini ditulis murni menggunakan Kotlin Standard Library dan Kotlinx Coroutines, tanpa ketergantungan pada Android SDK atau Compose UI. Ini menjamin kompatibilitas 100% pada semua target (Android, iOS, Desktop JVM, Web JS/Wasm, serta Ktor Server).
- **Pembatalan Coroutine:** Ketika coroutine dibatalkan (`CancellationException`), pastikan tidak menangkap `Exception` secara membabi-buta tanpa melempar kembali `CancellationException`, agar siklus hidup coroutine tetap sinkron.
