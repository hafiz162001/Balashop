<?php

namespace App\Services;

use App\Models\Order;
use App\Models\Product;
use Exception;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;

class StockService
{
    /**
     * Reserves stock using PostgreSQL row-level pessimistic locking (SELECT FOR UPDATE).
     * Must be executed inside an active DB::transaction().
     *
     * @param array<array{product_id: int, quantity: int}> $items
     * @return Collection<int, Product> Keyed by product id
     * @throws Exception
     */
    public function reserveStock(array $items): Collection
    {
        $productIds = array_column($items, 'product_id');

        // Pessimistic Row-Locking: Prevents race conditions during concurrent checkouts / flash sales
        $products = Product::whereIn('id', $productIds)
            ->where('is_active', true)
            ->lockForUpdate()
            ->get()
            ->keyBy('id');

        foreach ($items as $item) {
            $productId = $item['product_id'];
            $qtyNeeded = (int) $item['quantity'];

            if (!$products->has($productId)) {
                throw new Exception("Produk dengan ID {$productId} tidak ditemukan atau sudah tidak aktif.");
            }

            /** @var Product $product */
            $product = $products->get($productId);

            if ($product->stock < $qtyNeeded) {
                throw new Exception("Stok untuk '{$product->name}' tidak mencukupi. Tersedia: {$product->stock}, diminta: {$qtyNeeded}.");
            }
        }

        // All stock checks passed, atomically decrement stock
        foreach ($items as $item) {
            $productId = $item['product_id'];
            $qtyNeeded = (int) $item['quantity'];

            /** @var Product $product */
            $product = $products->get($productId);
            $product->decrement('stock', $qtyNeeded);
            $product->refresh();
        }

        return $products;
    }

    /**
     * Releases (restores) stock back to inventory when an order is cancelled or expires.
     */
    public function releaseStock(Order $order): void
    {
        DB::transaction(function () use ($order) {
            $order->loadMissing('items');
            $productIds = $order->items->pluck('product_id')->filter()->toArray();

            if (empty($productIds)) {
                return;
            }

            $products = Product::whereIn('id', $productIds)
                ->lockForUpdate()
                ->get()
                ->keyBy('id');

            foreach ($order->items as $item) {
                if ($item->product_id && $products->has($item->product_id)) {
                    $products->get($item->product_id)->increment('stock', $item->quantity);
                }
            }
        });
    }
}
