<?php

use App\Http\Controllers\Api\V1\Admin\AdminOrderController;
use App\Http\Controllers\Api\V1\Admin\AdminProductController;
use App\Http\Controllers\Api\V1\AuthController;
use App\Http\Controllers\Api\V1\CheckoutController;
use App\Http\Controllers\Api\V1\OrderController;
use App\Http\Controllers\Api\V1\PaymentWebhookController;
use App\Http\Controllers\Api\V1\ProductController;
use App\Http\Middleware\EnsureUserIsAdmin;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->group(function () {
    // ----------------------------------------------------
    // Public Endpoints
    // ----------------------------------------------------
    Route::prefix('auth')->group(function () {
        Route::post('/register', [AuthController::class, 'register']);
        Route::post('/login', [AuthController::class, 'login']);
    });

    Route::get('/products', [ProductController::class, 'index']);
    Route::get('/products/{slug}', [ProductController::class, 'show']);
    Route::get('/categories', [ProductController::class, 'categories']);
    Route::post('/checkout/calculate', [CheckoutController::class, 'calculate']);

    // Payment Gateway Webhook (Midtrans)
    Route::post('/payments/midtrans/notification', [PaymentWebhookController::class, 'handleMidtrans']);

    // ----------------------------------------------------
    // Authenticated Endpoints (Customer)
    // ----------------------------------------------------
    Route::middleware('auth:sanctum')->group(function () {
        Route::prefix('auth')->group(function () {
            Route::get('/me', [AuthController::class, 'me']);
            Route::post('/logout', [AuthController::class, 'logout']);
        });

        Route::post('/checkout', [CheckoutController::class, 'checkout']);
        Route::get('/orders', [OrderController::class, 'index']);
        Route::get('/orders/{orderNumber}', [OrderController::class, 'show']);

        // ----------------------------------------------------
        // Admin Endpoints
        // ----------------------------------------------------
        Route::prefix('admin')->middleware(EnsureUserIsAdmin::class)->group(function () {
            Route::post('/products', [AdminProductController::class, 'store']);
            Route::put('/products/{product}', [AdminProductController::class, 'update']);
            Route::delete('/products/{product}', [AdminProductController::class, 'destroy']);

            Route::get('/orders', [AdminOrderController::class, 'index']);
            Route::put('/orders/{order}/status', [AdminOrderController::class, 'updateStatus']);
        });
    });
});
