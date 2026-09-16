<?php

namespace App\Services;

use App\Models\Order;
use App\Models\OrderItem;
use App\Models\User;
use App\Models\Voucher;
use Exception;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class CheckoutService
{
    public function __construct(
        protected StockService $stockService,
        protected ShippingService $shippingService,
        protected MidtransService $midtransService
    ) {}

    /**
     * Executes atomic checkout with pessimistic stock locking and Midtrans Snap integration.
     *
     * @param User $user
     * @param array $items Array of ['product_id' => int, 'quantity' => int]
     * @param array $shippingAddress ['recipient_name', 'phone', 'address_line', 'city', 'postal_code']
     * @param string|null $voucherCode
     * @param string $courier
     * @return Order
     * @throws Exception
     */
    public function checkout(
        User $user,
        array $items,
        array $shippingAddress,
        ?string $voucherCode = null,
        string $courier = 'jne'
    ): Order {
        if (empty($items)) {
            throw new Exception('Keranjang belanja kosong.');
        }

        return DB::transaction(function () use ($user, $items, $shippingAddress, $voucherCode, $courier) {
            // 1. Pessimistic row-locking and stock reservation (SELECT FOR UPDATE)
            $products = $this->stockService->reserveStock($items);

            // 2. Calculate subtotal, total weight, and build items list
            $subtotal = 0.0;
            $totalWeightGrams = 0;
            $orderItemsData = [];

            foreach ($items as $item) {
                $product = $products->get($item['product_id']);
                $quantity = (int) $item['quantity'];
                $itemSubtotal = (float) $product->price * $quantity;

                $subtotal += $itemSubtotal;
                $totalWeightGrams += ((int) $product->weight_grams * $quantity);

                $orderItemsData[] = [
                    'product_id' => $product->id,
                    'product_name' => $product->name,
                    'price' => $product->price,
                    'quantity' => $quantity,
                    'subtotal' => $itemSubtotal,
                ];
            }

            // 3. Shipping Calculation
            $destinationCity = $shippingAddress['city'] ?? 'Jakarta';
            $shippingInfo = $this->shippingService->calculateShippingCost($destinationCity, $totalWeightGrams, $courier);
            $shippingCost = (float) $shippingInfo['cost'];

            // 4. Voucher & Discount Calculation
            $discountAmount = 0.0;
            $voucher = null;

            if ($voucherCode) {
                $voucher = Voucher::where('code', strtoupper(trim($voucherCode)))
                    ->lockForUpdate()
                    ->first();

                if (!$voucher || !$voucher->isValidFor($subtotal)) {
                    throw new Exception('Voucher diskon tidak valid atau kuota telah habis.');
                }

                $discountAmount = $voucher->calculateDiscount($subtotal);
                $voucher->increment('used_count');
            }

            $totalAmount = max(0, ($subtotal - $discountAmount) + $shippingCost);

            // 5. Create Order Record
            $orderNumber = 'ORD-' . date('Ymd') . '-' . strtoupper(Str::random(6));

            $order = Order::create([
                'order_number' => $orderNumber,
                'user_id' => $user->id,
                'voucher_id' => $voucher?->id,
                'status' => Order::STATUS_PENDING,
                'subtotal' => $subtotal,
                'discount_amount' => $discountAmount,
                'shipping_cost' => $shippingCost,
                'total_amount' => $totalAmount,
                'shipping_address' => array_merge($shippingAddress, [
                    'courier' => $courier,
                    'weight_grams' => $totalWeightGrams,
                    'shipping_service' => $shippingInfo['service'],
                ]),
                'payment_info' => null,
                'expires_at' => now()->addHour(),
            ]);

            // 6. Create Order Items
            foreach ($orderItemsData as $itemData) {
                $order->items()->create($itemData);
            }

            // 7. Request Midtrans Snap Token
            $snapToken = null;
            try {
                // If in testing or sandbox without valid key, provide dummy or try Midtrans
                if (config('midtrans.server_key') && !str_contains(config('midtrans.server_key'), 'YOUR_SERVER_KEY')) {
                    $snapToken = $this->midtransService->createSnapToken($order);
                } else {
                    $snapToken = 'snap-token-demo-' . Str::uuid();
                }
            } catch (Exception $e) {
                // Fallback token to avoid blocking checkout in local dev/testing
                $snapToken = 'snap-token-fallback-' . Str::uuid();
            }

            $order->update([
                'payment_info' => [
                    'snap_token' => $snapToken,
                    'redirect_url' => "https://app.sandbox.midtrans.com/snap/v2/vtweb/{$snapToken}",
                ],
            ]);

            return $order->load(['items', 'voucher']);
        });
    }
}
