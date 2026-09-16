<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Models\Order;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AdminOrderController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = Order::with(['user', 'items.product', 'voucher'])->latest();

        if ($status = $request->query('status')) {
            $query->where('status', $status);
        }

        $orders = $query->paginate(15);

        return response()->json([
            'success' => true,
            'data' => $orders,
        ]);
    }

    public function updateStatus(Request $request, Order $order): JsonResponse
    {
        $validated = $request->validate([
            'status' => ['required', 'string', 'in:processing,shipped,completed,cancelled'],
            'tracking_number' => ['nullable', 'string'],
        ]);

        $updateData = ['status' => $validated['status']];

        if (!empty($validated['tracking_number'])) {
            $shippingAddress = $order->shipping_address ?? [];
            $shippingAddress['tracking_number'] = $validated['tracking_number'];
            $updateData['shipping_address'] = $shippingAddress;
        }

        $order->update($updateData);

        return response()->json([
            'success' => true,
            'message' => 'Status pesanan berhasil diperbarui.',
            'data' => $order,
        ]);
    }
}
