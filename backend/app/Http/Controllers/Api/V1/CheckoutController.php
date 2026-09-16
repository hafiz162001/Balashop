<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Product;
use App\Models\Voucher;
use App\Services\CheckoutService;
use App\Services\ShippingService;
use Exception;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class CheckoutController extends Controller
{
    public function __construct(
        protected CheckoutService $checkoutService,
        protected ShippingService $shippingService
    ) {}

    /**
     * Preview calculation before placing order.
     */
    public function calculate(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'items' => ['required', 'array', 'min:1'],
            'items.*.product_id' => ['required', 'integer', 'exists:products,id'],
            'items.*.quantity' => ['required', 'integer', 'min:1'],
            'city' => ['nullable', 'string'],
            'voucher_code' => ['nullable', 'string'],
            'courier' => ['nullable', 'string'],
        ]);

        $productIds = array_column($validated['items'], 'product_id');
        $products = Product::whereIn('id', $productIds)->where('is_active', true)->get()->keyBy('id');

        $subtotal = 0;
        $totalWeight = 0;

        foreach ($validated['items'] as $item) {
            $product = $products->get($item['product_id']);
            if (!$product) {
                return response()->json([
                    'success' => false,
                    'message' => "Produk ID {$item['product_id']} tidak ditemukan.",
                ], 404);
            }
            $qty = (int) $item['quantity'];
            $subtotal += ((float) $product->price * $qty);
            $totalWeight += ((int) $product->weight_grams * $qty);
        }

        // Calculate shipping
        $city = $validated['city'] ?? 'Jakarta';
        $courier = $validated['courier'] ?? 'jne';
        $shipping = $this->shippingService->calculateShippingCost($city, $totalWeight, $courier);

        // Calculate discount
        $discountAmount = 0;
        if (!empty($validated['voucher_code'])) {
            $voucher = Voucher::where('code', strtoupper(trim($validated['voucher_code'])))->first();
            if ($voucher && $voucher->isValidFor($subtotal)) {
                $discountAmount = $voucher->calculateDiscount($subtotal);
            }
        }

        $totalAmount = max(0, ($subtotal - $discountAmount) + (float) $shipping['cost']);

        return response()->json([
            'success' => true,
            'data' => [
                'subtotal' => round($subtotal, 2),
                'discount_amount' => round($discountAmount, 2),
                'shipping' => $shipping,
                'total_amount' => round($totalAmount, 2),
            ],
        ]);
    }

    /**
     * Process checkout and generate Snap Token.
     */
    public function checkout(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'items' => ['required', 'array', 'min:1'],
            'items.*.product_id' => ['required', 'integer', 'exists:products,id'],
            'items.*.quantity' => ['required', 'integer', 'min:1'],
            'shipping_address' => ['required', 'array'],
            'shipping_address.recipient_name' => ['required', 'string', 'max:255'],
            'shipping_address.phone' => ['required', 'string', 'max:20'],
            'shipping_address.address_line' => ['required', 'string'],
            'shipping_address.city' => ['required', 'string'],
            'shipping_address.postal_code' => ['required', 'string', 'max:10'],
            'voucher_code' => ['nullable', 'string'],
            'courier' => ['nullable', 'string'],
        ]);

        try {
            $order = $this->checkoutService->checkout(
                user: $request->user(),
                items: $validated['items'],
                shippingAddress: $validated['shipping_address'],
                voucherCode: $validated['voucher_code'] ?? null,
                courier: $validated['courier'] ?? 'jne'
            );

            return response()->json([
                'success' => true,
                'message' => 'Pesanan berhasil dibuat. Silakan lanjutkan pembayaran.',
                'data' => $order,
            ], 201);
        } catch (Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage(),
            ], 422);
        }
    }
}
