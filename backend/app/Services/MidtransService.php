<?php

namespace App\Services;

use App\Models\Order;
use Exception;
use Midtrans\Config;
use Midtrans\Snap;

class MidtransService
{
    public function __construct()
    {
        Config::$serverKey = config('midtrans.server_key');
        Config::$isProduction = config('midtrans.is_production');
        Config::$isSanitized = config('midtrans.is_sanitized');
        Config::$is3ds = config('midtrans.is_3ds');
    }

    /**
     * Generate Midtrans Snap Token for an Order.
     *
     * @throws Exception
     */
    public function createSnapToken(Order $order): string
    {
        $order->loadMissing(['items', 'user']);

        $itemDetails = [];
        foreach ($order->items as $item) {
            $itemDetails[] = [
                'id' => (string) ($item->product_id ?? $item->id),
                'price' => (int) round((float) $item->price),
                'quantity' => (int) $item->quantity,
                'name' => mb_substr($item->product_name, 0, 50),
            ];
        }

        // Add shipping fee if present
        if ((float) $order->shipping_cost > 0) {
            $itemDetails[] = [
                'id' => 'SHIPPING',
                'price' => (int) round((float) $order->shipping_cost),
                'quantity' => 1,
                'name' => 'Ongkos Kirim',
            ];
        }

        // Add discount if present (as negative item)
        if ((float) $order->discount_amount > 0) {
            $itemDetails[] = [
                'id' => 'DISCOUNT',
                'price' => -(int) round((float) $order->discount_amount),
                'quantity' => 1,
                'name' => 'Diskon Voucher',
            ];
        }

        $address = $order->shipping_address ?? [];

        $params = [
            'transaction_details' => [
                'order_id' => $order->order_number,
                'gross_amount' => (int) round((float) $order->total_amount),
            ],
            'item_details' => $itemDetails,
            'customer_details' => [
                'first_name' => $order->user->name ?? 'Customer',
                'email' => $order->user->email ?? 'customer@example.com',
                'phone' => $order->user->phone_number ?? ($address['phone'] ?? ''),
                'billing_address' => [
                    'first_name' => $order->user->name ?? 'Customer',
                    'phone' => $address['phone'] ?? '',
                    'address' => $address['address_line'] ?? '',
                    'city' => $address['city'] ?? '',
                    'postal_code' => $address['postal_code'] ?? '',
                ],
                'shipping_address' => [
                    'first_name' => $address['recipient_name'] ?? ($order->user->name ?? 'Customer'),
                    'phone' => $address['phone'] ?? '',
                    'address' => $address['address_line'] ?? '',
                    'city' => $address['city'] ?? '',
                    'postal_code' => $address['postal_code'] ?? '',
                ],
            ],
            'expiry' => [
                'start_time' => now()->format('Y-m-d H:i:s O'),
                'unit' => 'minute',
                'duration' => 60, // 1 hour expiry
            ],
        ];

        return Snap::getSnapToken($params);
    }

    /**
     * Verify Midtrans Webhook SHA-512 signature hash.
     */
    public function verifySignature(array $payload): bool
    {
        if (empty($payload['order_id']) || empty($payload['status_code']) || empty($payload['gross_amount']) || empty($payload['signature_key'])) {
            return false;
        }

        $serverKey = config('midtrans.server_key');
        $signatureString = $payload['order_id'] . $payload['status_code'] . $payload['gross_amount'] . $serverKey;
        $expectedSignature = hash('sha512', $signatureString);

        return hash_equals($expectedSignature, (string) $payload['signature_key']);
    }
}
