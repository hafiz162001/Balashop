<?php

namespace App\Jobs;

use App\Models\Order;
use App\Models\Payment;
use App\Services\StockService;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class ProcessMidtransNotificationJob implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public int $tries = 3;

    public function __construct(public array $payload) {}

    public function handle(StockService $stockService): void
    {
        $orderNumber = $this->payload['order_id'] ?? null;
        $transactionStatus = $this->payload['transaction_status'] ?? null;
        $fraudStatus = $this->payload['fraud_status'] ?? null;
        $paymentType = $this->payload['payment_type'] ?? null;
        $transactionId = $this->payload['transaction_id'] ?? null;
        $grossAmount = (float) ($this->payload['gross_amount'] ?? 0);
        $statusCode = $this->payload['status_code'] ?? null;
        $signatureKey = $this->payload['signature_key'] ?? null;

        if (!$orderNumber) {
            Log::warning('Midtrans webhook notification missing order_id', $this->payload);
            return;
        }

        DB::transaction(function () use (
            $orderNumber,
            $transactionStatus,
            $fraudStatus,
            $paymentType,
            $transactionId,
            $grossAmount,
            $statusCode,
            $signatureKey,
            $stockService
        ) {
            /** @var Order|null $order */
            $order = Order::where('order_number', $orderNumber)->lockForUpdate()->first();

            if (!$order) {
                Log::error("Order {$orderNumber} not found for Midtrans notification");
                return;
            }

            // Record payment log
            Payment::create([
                'order_id' => $order->id,
                'transaction_id' => $transactionId,
                'payment_type' => $paymentType,
                'transaction_status' => $transactionStatus,
                'fraud_status' => $fraudStatus,
                'gross_amount' => $grossAmount,
                'status_code' => $statusCode,
                'signature_key' => $signatureKey,
                'raw_payload' => $this->payload,
            ]);

            // Determine status transitions based on Midtrans spec
            if ($transactionStatus === 'capture') {
                if ($fraudStatus === 'accept') {
                    $order->update([
                        'status' => Order::STATUS_PAID,
                        'paid_at' => now(),
                    ]);
                }
            } elseif ($transactionStatus === 'settlement') {
                $order->update([
                    'status' => Order::STATUS_PAID,
                    'paid_at' => now(),
                ]);
            } elseif ($transactionStatus === 'pending') {
                if ($order->status !== Order::STATUS_PAID) {
                    $order->update(['status' => Order::STATUS_PENDING]);
                }
            } elseif (in_array($transactionStatus, ['deny', 'expire', 'cancel'], true)) {
                $newStatus = ($transactionStatus === 'expire') ? Order::STATUS_EXPIRED : Order::STATUS_CANCELLED;

                if ($order->status !== Order::STATUS_PAID && $order->status !== $newStatus) {
                    $order->update([
                        'status' => $newStatus,
                        'cancelled_at' => now(),
                    ]);

                    // Automatically restore stock in queue
                    $stockService->releaseStock($order);
                }
            }

            Log::info("Order {$order->order_number} processed from Midtrans: status {$order->status}");
        });
    }
}
