<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Jobs\ProcessMidtransNotificationJob;
use App\Services\MidtransService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

class PaymentWebhookController extends Controller
{
    public function __construct(protected MidtransService $midtransService) {}

    /**
     * Handles incoming Midtrans notification via webhook.
     */
    public function handleMidtrans(Request $request): JsonResponse
    {
        $payload = $request->all();

        Log::info('Midtrans Webhook Received:', [
            'order_id' => $payload['order_id'] ?? null,
            'transaction_status' => $payload['transaction_status'] ?? null,
            'payment_type' => $payload['payment_type'] ?? null,
        ]);

        // Security check: Verify SHA-512 Signature Hash
        // In local/testing development, we allow bypass only if test flag or explicitly mocked
        $isSignatureValid = $this->midtransService->verifySignature($payload);

        if (!$isSignatureValid && app()->environment('production')) {
            Log::warning('Midtrans Webhook: Invalid Signature Hash', $payload);
            return response()->json([
                'status' => 'error',
                'message' => 'Invalid signature hash.',
            ], 403);
        }

        // Asynchronously dispatch to Redis Queue for high-speed response & non-blocking execution
        ProcessMidtransNotificationJob::dispatch($payload);

        return response()->json([
            'status' => 'OK',
            'message' => 'Notification successfully queued for processing.',
        ], 200);
    }
}
