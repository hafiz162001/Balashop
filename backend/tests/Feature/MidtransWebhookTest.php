<?php

namespace Tests\Feature;

use App\Jobs\ProcessMidtransNotificationJob;
use App\Models\Order;
use App\Models\Payment;
use App\Models\Product;
use App\Models\User;
use App\Services\StockService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class MidtransWebhookTest extends TestCase
{
    use RefreshDatabase;

    public function test_midtrans_webhook_processes_settlement_and_marks_order_paid(): void
    {
        $user = User::factory()->create();

        $order = Order::create([
            'order_number' => 'ORD-20260916-TEST01',
            'user_id' => $user->id,
            'status' => Order::STATUS_PENDING,
            'subtotal' => 500000,
            'discount_amount' => 0,
            'shipping_cost' => 15000,
            'total_amount' => 515000,
            'shipping_address' => ['city' => 'Jakarta'],
            'expires_at' => now()->addHour(),
        ]);

        $serverKey = config('midtrans.server_key');
        $statusCode = '200';
        $grossAmount = '515000.00';
        $signature = hash('sha512', $order->order_number . $statusCode . $grossAmount . $serverKey);

        $payload = [
            'order_id' => $order->order_number,
            'status_code' => $statusCode,
            'gross_amount' => $grossAmount,
            'signature_key' => $signature,
            'transaction_status' => 'settlement',
            'payment_type' => 'qris',
            'transaction_id' => 'midtrans-trx-123456',
        ];

        // Execute Job directly to test end-to-end logic
        $job = new ProcessMidtransNotificationJob($payload);
        $job->handle(app(StockService::class));

        $order->refresh();
        $this->assertEquals(Order::STATUS_PAID, $order->status);
        $this->assertNotNull($order->paid_at);

        $this->assertDatabaseHas('payments', [
            'order_id' => $order->id,
            'transaction_status' => 'settlement',
            'payment_type' => 'qris',
        ]);
    }

    public function test_midtrans_webhook_cancel_or_expire_restores_product_stock(): void
    {
        $user = User::factory()->create();

        $product = Product::create([
            'name' => 'Smartwatch Pro',
            'slug' => 'smartwatch-pro',
            'price' => 1000000,
            'stock' => 5, // Initially 5
            'weight_grams' => 200,
            'is_active' => true,
        ]);

        $order = Order::create([
            'order_number' => 'ORD-20260916-EXP01',
            'user_id' => $user->id,
            'status' => Order::STATUS_PENDING,
            'subtotal' => 1000000,
            'discount_amount' => 0,
            'shipping_cost' => 10000,
            'total_amount' => 1010000,
            'shipping_address' => ['city' => 'Jakarta'],
            'expires_at' => now()->subMinute(),
        ]);

        $order->items()->create([
            'product_id' => $product->id,
            'product_name' => $product->name,
            'price' => $product->price,
            'quantity' => 2, // 2 items were reserved
            'subtotal' => 2000000,
        ]);

        $payload = [
            'order_id' => $order->order_number,
            'status_code' => '202',
            'gross_amount' => '1010000.00',
            'transaction_status' => 'expire',
            'payment_type' => 'bank_transfer',
            'transaction_id' => 'midtrans-trx-expired',
        ];

        $job = new ProcessMidtransNotificationJob($payload);
        $job->handle(app(StockService::class));

        $order->refresh();
        $this->assertEquals(Order::STATUS_EXPIRED, $order->status);
        $this->assertNotNull($order->cancelled_at);

        // Verify stock is restored: 5 + 2 = 7!
        $this->assertEquals(7, $product->fresh()->stock);
    }
}
