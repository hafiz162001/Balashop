# PENJELASAN ARSITEKTUR CUBIT DI KOTLIN MULTIPLATFORM

Dokumen ini menjelaskan alur *State Management* menggunakan pola `Cubit` (yang diadopsi dari `flutter_bloc`) pada proyek Kotlin Multiplatform ini.

## Berkas yang Terkait
- `Cubit.kt` (Kelas dasar penampung state dan pemancar perubahan menggunakan `StateFlow`)
- `CubitBuilder.kt` (Komponen Composable pembungkus yang merefleksikan perilaku `BlocBuilder` di Flutter)

## Alur State Management (Cubit Flow)

1. **Inisialisasi Cubit:**
   - Setiap turunan `Cubit` menginisialisasi state awal melalui konstruktor `super(initialState)`.
   - Cubit mewarisi `androidx.lifecycle.ViewModel`, sehingga terintegrasi secara bawaan dengan siklus hidup tampilan (Android, iOS, Desktop, Web).

2. **Memancarkan State (`emit`):**
   - Perubahan state hanya dapat dipicu dari dalam Cubit melalui fungsi `protected fun emit(newState: State)`.
   - State baru dialirkan melalui `MutableStateFlow` dan dapat diobservasi sebagai `StateFlow<State>` read-only oleh lapisan presentasi (UI).

3. **Konsumsi di UI (Compose Multiplatform):**
   - Lapisan UI (`*Page.kt` atau `*View.kt`) menggunakan `CubitBuilder(cubit) { state -> ... }` atau ekstensi `.state.collectAsState()`.
   - Setiap kali `emit` dipanggil dengan objek state baru, Compose secara otomatis merekomposisi (*recompose*) bagian UI yang bergantung pada data tersebut.

4. **Eksekusi Asinkron & Scope:**
   - Pemanggilan UseCase dilakukan di dalam `cubitScope.launch { ... }`.
   - Jika halaman UI ditutup atau dihancurkan, seluruh coroutine asinkron di dalam `cubitScope` akan otomatis dibatalkan, mencegah kebocoran memori (*memory leak*).

## Contoh Implementasi

### Definisi State & Cubit
```kotlin
data class CounterState(val count: Int = 0)

class CounterCubit : Cubit<CounterState>(CounterState()) {
    fun increment() {
        emit(state.value.copy(count = currentState.count + 1))
    }
}
```

### Penggunaan di Composable
```kotlin
@Composable
fun CounterPage(cubit: CounterCubit = rememberCubit { CounterCubit() }) {
    CubitBuilder(cubit) { state ->
        Button(onClick = { cubit.increment() }) {
            Text("Count: ${state.count}")
        }
    }
}
```

## Catatan Tambahan & Best Practice
- **Immutability:** State harus selalu berupa objek `data class` yang bersifat *immutable* (menggunakan properti `val`). Gunakan fungsi `.copy(...)` untuk memperbarui sebagian nilai.
- **Pemisahan Logika:** Cubit hanya bertugas mengelola alur bisnis dan state UI. Jangan memasukkan kode UI murni atau referensi Context ke dalam Cubit.
