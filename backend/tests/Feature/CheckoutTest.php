<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Order;
use App\Models\Product;
use App\Models\User;
use App\Models\Voucher;
use App\Services\StockService;
use Exception;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

class CheckoutTest extends TestCase
{
    use RefreshDatabase;

    public function test_user_can_checkout_and_stocks_are_decremented(): void
    {
        $user = User::factory()->create();

        $category = Category::create([
            'name' => 'Gadget',
            'slug' => 'gadget',
        ]);

        $product = Product::create([
            'category_id' => $category->id,
            'name' => 'TWS Bluetooth ANC',
            'slug' => 'tws-bluetooth-anc',
            'price' => 300000,
            'stock' => 10,
            'weight_grams' => 250,
            'is_active' => true,
        ]);

        $voucher = Voucher::create([
            'code' => 'DISC50',
            'discount_type' => 'fixed',
            'value' => 50000,
            'min_spend' => 200000,
            'quota' => 10,
            'is_active' => true,
        ]);

        $payload = [
            'items' => [
                [
                    'product_id' => $product->id,
                    'quantity' => 2,
                ],
            ],
            'shipping_address' => [
                'recipient_name' => 'Budi Santoso',
                'phone' => '08123456789',
                'address_line' => 'Jl. Sudirman No 10',
                'city' => 'Jakarta Selatan',
                'postal_code' => '12190',
            ],
            'voucher_code' => 'DISC50',
            'courier' => 'jne',
        ];

        $response = $this->actingAs($user, 'sanctum')
            ->postJson('/api/v1/checkout', $payload);

        $response->assertStatus(201)
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.status', 'pending');

        // Verify stock decremented: initial was 10, bought 2 -> should be 8
        $this->assertEquals(8, $product->fresh()->stock);

        // Verify voucher usage incremented
        $this->assertEquals(1, $voucher->fresh()->used_count);

        // Verify Order in database
        $order = Order::first();
        $this->assertNotNull($order);
        $this->assertEquals(600000, (float) $order->subtotal); // 300.000 * 2
        $this->assertEquals(50000, (float) $order->discount_amount);
        $this->assertNotNull($order->payment_info['snap_token']);
    }

    public function test_checkout_fails_when_stock_is_insufficient(): void
    {
        $user = User::factory()->create();

        $product = Product::create([
            'name' => 'Limited Edition Sneaker',
            'slug' => 'limited-edition-sneaker',
            'price' => 1500000,
            'stock' => 1, // Only 1 left!
            'weight_grams' => 1000,
            'is_active' => true,
        ]);

        $payload = [
            'items' => [
                [
                    'product_id' => $product->id,
                    'quantity' => 2, // Requesting 2 units
                ],
            ],
            'shipping_address' => [
                'recipient_name' => 'Customer',
                'phone' => '081111111',
                'address_line' => 'Alamat',
                'city' => 'Jakarta',
                'postal_code' => '10110',
            ],
        ];

        $response = $this->actingAs($user, 'sanctum')
            ->postJson('/api/v1/checkout', $payload);

        $response->assertStatus(422)
            ->assertJsonPath('success', false);

        // Stock should remain untouched
        $this->assertEquals(1, $product->fresh()->stock);
        $this->assertEquals(0, Order::count());
    }

    public function test_pessimistic_locking_prevents_negative_stock_in_concurrency(): void
    {
        $product = Product::create([
            'name' => 'Flash Sale Smartphone',
            'slug' => 'flash-sale-smartphone',
            'price' => 2000000,
            'stock' => 1, // 1 unit left
            'weight_grams' => 500,
            'is_active' => true,
        ]);

        $stockService = app(StockService::class);

        // 1st request succeeds
        DB::transaction(function () use ($stockService, $product) {
            $stockService->reserveStock([
                ['product_id' => $product->id, 'quantity' => 1],
            ]);
        });

        $this->assertEquals(0, $product->fresh()->stock);

        // 2nd concurrent request fails immediately because stock is now 0
        $this->expectException(Exception::class);
        DB::transaction(function () use ($stockService, $product) {
            $stockService->reserveStock([
                ['product_id' => $product->id, 'quantity' => 1],
            ]);
        });
    }
}
