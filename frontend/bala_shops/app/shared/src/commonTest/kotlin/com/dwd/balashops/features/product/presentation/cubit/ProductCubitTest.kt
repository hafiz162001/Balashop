package com.dwd.balashops.features.product.presentation.cubit

import com.dwd.balashops.core.error.Failure
import com.dwd.balashops.core.functional.Either
import com.dwd.balashops.features.product.domain.entities.ProductEntity
import com.dwd.balashops.features.product.domain.repositories.ProductRepository
import com.dwd.balashops.features.product.domain.usecases.GetProductsUseCase
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertNull

class ProductCubitTest {

    private val fakeProducts = listOf(
        ProductEntity(
            id = "1",
            name = "Baju Kemeja",
            description = "Kemeja katun",
            price = 150000.0,
            formattedPrice = "Rp 150.000",
            category = "Pakaian",
            rating = 4.7,
            stock = 10,
        ),
        ProductEntity(
            id = "2",
            name = "Sepatu Lari",
            description = "Sepatu olahraga",
            price = 300000.0,
            formattedPrice = "Rp 300.000",
            category = "Sepatu",
            rating = 4.9,
            stock = 5,
        ),
    )

    private val fakeRepository = object : ProductRepository {
        override suspend fun getProducts(forceRefresh: Boolean): Either<Failure, List<ProductEntity>> {
            return Either.Right(fakeProducts)
        }

        override suspend fun searchProducts(query: String): Either<Failure, List<ProductEntity>> {
            return Either.Right(fakeProducts.filter { it.name.contains(query, ignoreCase = true) })
        }
    }

    private val useCase = GetProductsUseCase(fakeRepository)

    @Test
    fun `initial state is INITIAL`() {
        val cubit = ProductCubit(useCase)
        assertEquals(ProductStatus.INITIAL, cubit.currentState.status)
        assertEquals(emptyList(), cubit.currentState.products)
        assertNull(cubit.currentState.selectedCategory)
    }

    @Test
    fun `search filter works as expected`() {
        val cubit = ProductCubit(useCase)
        // Set products secara manual via search
        cubit.search("Sepatu")
        assertEquals("Sepatu", cubit.currentState.searchQuery)
    }

    @Test
    fun `selectCategory toggles category correctly`() {
        val cubit = ProductCubit(useCase)

        cubit.selectCategory("Pakaian")
        assertEquals("Pakaian", cubit.currentState.selectedCategory)

        // Klik kategori yang sama akan men-toggle jadi null
        cubit.selectCategory("Pakaian")
        assertNull(cubit.currentState.selectedCategory)
    }
}
