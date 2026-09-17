package com.dwd.balashops.core.cubit

import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember

/**
 * Composable wrapper untuk mengamati state dari [Cubit] secara reaktif.
 *
 * Analog dengan `BlocBuilder<Cubit, State>(builder: (context, state) { ... })` di Flutter:
 * ```kotlin
 * CubitBuilder(cubit = myCubit) { state ->
 *     when (state.status) {
 *         Status.Loading -> LoadingView()
 *         Status.Loaded -> ContentView(state.data)
 *         Status.Error -> ErrorView(state.errorMessage)
 *     }
 * }
 * ```
 */
@Composable
fun <S> CubitBuilder(
    cubit: Cubit<S>,
    content: @Composable (state: S) -> Unit,
) {
    val state by cubit.state.collectAsState()
    content(state)
}

/**
 * Helper untuk mengingat instance Cubit di dalam lifecycle Composable.
 */
@Composable
inline fun <reified C : Cubit<*>> rememberCubit(
    crossinline factory: () -> C,
): C = remember { factory() }
