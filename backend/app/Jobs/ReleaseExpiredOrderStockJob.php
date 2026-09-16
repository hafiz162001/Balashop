<?php

namespace App\Jobs;

use App\Models\Order;
use App\Services\StockService;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class ReleaseExpiredOrderStockJob implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public function __construct(public int $orderId) {}

    public function handle(StockService $stockService): void
    {
        DB::transaction(function () use ($stockService) {
            $order = Order::where('id', $this->orderId)
                ->where('status', Order::STATUS_PENDING)
                ->lockForUpdate()
                ->first();

            if ($order && $order->expires_at && now()->isAfter($order->expires_at)) {
                $order->update([
                    'status' => Order::STATUS_EXPIRED,
                    'cancelled_at' => now(),
                ]);

                $stockService->releaseStock($order);
                Log::info("Order {$order->order_number} expired, stock successfully released back.");
            }
        });
    }
}
