package com.dwd.balashops.core.cubit

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow

/**
 * Base Cubit class untuk Kotlin Multiplatform (Compose Multiplatform).
 *
 * Mengadopsi pola Cubit dari Flutter BLoC:
 * - Mengelola stream [State] tunggal melalui [StateFlow].
 * - Terintegrasi dengan lifecycle ViewModel melalui [androidx.lifecycle.ViewModel].
 * - Memberikan akses coroutine scope otomatis melalui [cubitScope] ([viewModelScope]).
 *
 * @param State Tipe state yang dikelola oleh Cubit ini.
 * @param initialState Keadaan awal state saat Cubit diinisialisasi.
 */
abstract class Cubit<State>(initialState: State) : ViewModel() {

    private val _state = MutableStateFlow(initialState)

    /**
     * Aliran [StateFlow] publik yang dapat diobservasi oleh UI / Composable.
     */
    val state: StateFlow<State> = _state.asStateFlow()

    /**
     * Mengambil nilai state terkini secara sinkron.
     */
    val currentState: State
        get() = _state.value

    /**
     * Memancarkan state baru ke seluruh pengamat ([StateFlow]).
     */
    protected fun emit(newState: State) {
        _state.value = newState
    }

    /**
     * [CoroutineScope] yang terikat pada siklus hidup Cubit (ViewModel).
     * Coroutine yang dijalankan di scope ini akan otomatis dibatalkan ketika Cubit di-clear.
     */
    protected val cubitScope: CoroutineScope
        get() = viewModelScope
}
