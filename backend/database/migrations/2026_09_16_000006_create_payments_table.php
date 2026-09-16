<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('payments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('order_id')->constrained('orders')->cascadeOnDelete();
            $table->string('transaction_id')->nullable()->index();
            $table->string('payment_type')->nullable(); // bank_transfer, qris, gopay, cstore, etc.
            $table->string('transaction_status'); // capture, settlement, pending, deny, expire, cancel
            $table->string('fraud_status')->nullable();
            $table->decimal('gross_amount', 14, 2);
            $table->string('status_code', 10)->nullable();
            $table->string('signature_key')->nullable();
            $table->json('raw_payload')->nullable();
            $table->timestamps();

            $table->index(['order_id', 'transaction_status']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('payments');
    }
};
