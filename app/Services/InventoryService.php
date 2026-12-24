<?php

namespace App\Services;

use App\Models\InventoryMovement;
use App\Models\Product;
use App\Models\ProductVariant;
use Illuminate\Support\Facades\DB;
use RuntimeException;

class InventoryService
{
    /**
     * Adjust stock for a product or variant inside an active or new transaction.
     */
    public function adjust(
        Product $product,
        ?ProductVariant $variant,
        int $delta,
        string $type,
        ?string $reason = null,
        ?string $referenceType = null,
        ?int $referenceId = null,
        ?string $operationKey = null,
        ?int $userId = null,
    ): InventoryMovement {
        if ($operationKey !== null) {
            $existing = InventoryMovement::query()->where('operation_key', $operationKey)->first();
            if ($existing) {
                return $existing;
            }
        }

        return DB::transaction(function () use (
            $product,
            $variant,
            $delta,
            $type,
            $reason,
            $referenceType,
            $referenceId,
            $operationKey,
            $userId,
        ) {
            if ($variant) {
                $locked = ProductVariant::query()->whereKey($variant->id)->lockForUpdate()->firstOrFail();
                $newBalance = $locked->stock_quantity + $delta;
                if ($locked->manage_stock && $delta < 0 && $newBalance < 0 && $locked->backorders === 'no') {
                    throw new RuntimeException("Insufficient stock for SKU {$locked->sku}.");
                }
                $locked->stock_quantity = $newBalance;
                if ($locked->manage_stock) {
                    $locked->stock_status = $newBalance > 0
                        ? 'instock'
                        : ($locked->backorders !== 'no' ? 'onbackorder' : 'outofstock');
                }
                $locked->save();
            } else {
                $locked = Product::query()->whereKey($product->id)->lockForUpdate()->firstOrFail();
                $newBalance = $locked->stock_quantity + $delta;
                if ($locked->manage_stock && $delta < 0 && $newBalance < 0 && $locked->backorders === 'no') {
                    throw new RuntimeException("Insufficient stock for product {$locked->title}.");
                }
                $locked->stock_quantity = $newBalance;
                if ($locked->manage_stock) {
                    $locked->stock_status = $newBalance > 0
                        ? 'instock'
                        : ($locked->backorders !== 'no' ? 'onbackorder' : 'outofstock');
                }
                $locked->save();
            }

            return InventoryMovement::query()->create([
                'product_id' => $product->id,
                'variant_id' => $variant?->id,
                'type' => $type,
                'quantity_delta' => $delta,
                'balance_after' => $newBalance,
                'reference_type' => $referenceType,
                'reference_id' => $referenceId,
                'reason' => $reason,
                'operation_key' => $operationKey,
                'created_by' => $userId,
                'created_at' => now(),
            ]);
        });
    }
}
