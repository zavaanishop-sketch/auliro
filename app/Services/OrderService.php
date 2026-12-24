<?php

namespace App\Services;

use App\Models\Cart;
use App\Models\Coupon;
use App\Models\CouponRedemption;
use App\Models\Order;
use App\Models\OrderEvent;
use App\Models\OrderItem;
use App\Models\Payment;
use App\Models\Product;
use App\Models\ProductVariant;
use App\Models\Refund;
use App\Support\Money;
use App\Support\Phone;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use RuntimeException;

class OrderService
{
    public function __construct(
        private readonly PricingService $pricingService,
        private readonly InventoryService $inventoryService,
    ) {}

    /**
     * Place an order atomically from a cart with deterministic row locking and idempotency.
     *
     * @param  array<string, mixed>  $customer
     */
    public function placeOrder(Cart $cart, array $customer, ?string $idempotencyKey = null, ?int $userId = null): Order
    {
        if ($idempotencyKey) {
            $existing = Order::query()->where('idempotency_key', $idempotencyKey)->first();
            if ($existing) {
                return $existing;
            }
        }

        $normalizedPhone = Phone::normalizeBangladesh($customer['phone'] ?? '');
        if (! $normalizedPhone) {
            throw new RuntimeException('Please provide a valid Bangladesh mobile number (e.g. 017XXXXXXXX).');
        }

        $pricing = $this->pricingService->calculateCart(
            $cart,
            $customer['district'] ?? null,
            $customer['coupon_code'] ?? $cart->coupon_code,
            $customer['email'] ?? null,
            $normalizedPhone,
            $userId,
        );

        if (empty($pricing['lines'])) {
            throw new RuntimeException('Your bag is empty.');
        }

        return DB::transaction(function () use ($cart, $customer, $normalizedPhone, $pricing, $idempotencyKey, $userId) {
            // Lock variants & products in deterministic ascending ID order to prevent deadlocks and overselling
            $variantIds = collect($pricing['lines'])->pluck('variant_id')->filter()->unique()->sort()->values()->all();
            $productIds = collect($pricing['lines'])->pluck('product_id')->filter()->unique()->sort()->values()->all();

            $lockedVariants = empty($variantIds)
                ? collect()
                : ProductVariant::query()->whereIn('id', $variantIds)->orderBy('id')->lockForUpdate()->get()->keyBy('id');
            $lockedProducts = empty($productIds)
                ? collect()
                : Product::query()->whereIn('id', $productIds)->orderBy('id')->lockForUpdate()->get()->keyBy('id');

            foreach ($pricing['lines'] as $line) {
                if ($line['variant_id']) {
                    $variant = $lockedVariants->get($line['variant_id']);
                    if (! $variant || ! $variant->is_active) {
                        throw new RuntimeException("SKU {$line['sku']} is no longer available.");
                    }
                    if ($variant->manage_stock && $variant->backorders === 'no' && $variant->stock_quantity < $line['quantity']) {
                        throw new RuntimeException("Sorry, {$line['title']} ({$line['variant_label']}) just sold out or has insufficient stock.");
                    }
                } else {
                    $product = $lockedProducts->get($line['product_id']);
                    if (! $product || $product->status !== 'published') {
                        throw new RuntimeException("{$line['title']} is no longer available.");
                    }
                    if ($product->manage_stock && $product->backorders === 'no' && $product->stock_quantity < $line['quantity']) {
                        throw new RuntimeException("Sorry, {$line['title']} has insufficient stock.");
                    }
                }
            }

            $paymentMethod = $customer['payment_method'] ?? 'cod';
            $isCod = $paymentMethod === 'cod';
            $isOffline = in_array($paymentMethod, ['cod', 'bank_transfer', 'cheque'], true);
            $initialStatus = $isCod ? 'processing' : ($paymentMethod === 'bank_transfer' ? 'on_hold' : 'pending_payment');

            $paymentTitle = match ($paymentMethod) {
                'cod' => 'Cash on Delivery',
                'bank_transfer' => 'Bank Transfer',
                'bkash_sandbox' => 'bKash (Sandbox)',
                'nagad_sandbox' => 'Nagad (Sandbox)',
                'sslcommerz_sandbox' => 'SSLCommerz (Sandbox)',
                default => ucfirst(str_replace('_', ' ', $paymentMethod)),
            };

            $orderNumber = $this->generateOrderNumber();

            $order = Order::query()->create([
                'order_number' => $orderNumber,
                'idempotency_key' => $idempotencyKey,
                'user_id' => $userId,
                'status' => $initialStatus,
                'payment_status' => 'unpaid',
                'fulfillment_status' => 'unfulfilled',
                'currency' => 'BDT',
                'subtotal_minor' => $pricing['subtotal_minor'],
                'discount_minor' => $pricing['discount_minor'],
                'shipping_minor' => $pricing['shipping_minor'],
                'tax_minor' => $pricing['tax_minor'],
                'total_minor' => $pricing['total_minor'],
                'paid_minor' => 0,
                'refunded_minor' => 0,
                'payment_method' => $paymentMethod,
                'payment_method_title' => $paymentTitle,
                'shipping_zone_id' => $pricing['shipping_zone']['id'] ?? null,
                'shipping_method_title' => $pricing['shipping_method_title'],
                'coupon_code' => $pricing['coupon']['code'] ?? null,
                'customer_name' => trim((string) $customer['name']),
                'customer_phone' => trim((string) $customer['phone']),
                'customer_phone_normalized' => $normalizedPhone,
                'customer_email' => $customer['email'] ?? null,
                'district' => trim((string) $customer['district']),
                'area' => trim((string) $customer['area']),
                'shipping_address' => trim((string) $customer['address']),
                'customer_note' => $customer['note'] ?? null,
                'placed_from' => $cart->intent === 'buy_now' ? 'buy_now' : 'storefront',
                'tracking_token' => Str::random(32),
            ]);

            foreach ($pricing['lines'] as $line) {
                OrderItem::query()->create([
                    'order_id' => $order->id,
                    'product_id' => $line['product_id'],
                    'variant_id' => $line['variant_id'],
                    'sku' => $line['sku'],
                    'title' => $line['title'],
                    'variant_label' => $line['variant_label'],
                    'image_url' => $line['image_url'],
                    'quantity' => $line['quantity'],
                    'unit_price_minor' => $line['unit_price_minor'],
                    'subtotal_minor' => $line['subtotal_minor'],
                    'discount_minor' => $line['discount_minor'],
                    'tax_minor' => $line['tax_minor'],
                    'total_minor' => $line['total_minor'],
                ]);

                $product = $lockedProducts->get($line['product_id']);
                $variant = $line['variant_id'] ? $lockedVariants->get($line['variant_id']) : null;

                if (($variant && $variant->manage_stock) || (! $variant && $product && $product->manage_stock)) {
                    $this->inventoryService->adjust(
                        $product,
                        $variant,
                        -$line['quantity'],
                        'sale',
                        "Order {$order->order_number}",
                        'order',
                        $order->id,
                        "order:{$order->id}:line:{$line['product_id']}:".($line['variant_id'] ?? 0),
                        $userId,
                    );
                }
            }

            if ($pricing['coupon']) {
                $coupon = Coupon::query()->whereKey($pricing['coupon']['id'])->lockForUpdate()->first();
                if ($coupon) {
                    $coupon->increment('usage_count');
                    CouponRedemption::query()->create([
                        'coupon_id' => $coupon->id,
                        'order_id' => $order->id,
                        'user_id' => $userId,
                        'customer_phone_normalized' => $normalizedPhone,
                        'discount_minor' => $pricing['discount_minor'],
                        'created_at' => now(),
                    ]);
                }
            }

            Payment::query()->create([
                'order_id' => $order->id,
                'provider' => $paymentMethod,
                'method_type' => $isOffline ? 'offline' : 'sandbox',
                'status' => 'pending',
                'amount_minor' => $order->total_minor,
                'currency' => 'BDT',
                'idempotency_key' => "order:{$order->id}:initial_payment",
            ]);

            OrderEvent::query()->create([
                'order_id' => $order->id,
                'user_id' => $userId,
                'event_type' => 'order_created',
                'description' => "Order {$order->order_number} placed via {$paymentTitle} for ".Money::format($order->total_minor).'.',
                'created_at' => now(),
            ]);

            // Clear only the cart used for this order (Buy Now leaves main cart intact!)
            $cart->items()->delete();
            $cart->coupon_code = null;
            $cart->save();

            return $order->load('items');
        });
    }

    public function recordPayment(Order $order, int $amountMinor, string $provider, ?string $transactionRef = null, ?int $userId = null): Payment
    {
        return DB::transaction(function () use ($order, $amountMinor, $provider, $transactionRef, $userId) {
            $locked = Order::query()->whereKey($order->id)->lockForUpdate()->firstOrFail();
            if ($transactionRef) {
                $existing = Payment::query()->where('transaction_ref', $transactionRef)->first();
                if ($existing) {
                    return $existing;
                }
            }

            $payment = Payment::query()->create([
                'order_id' => $locked->id,
                'provider' => $provider,
                'method_type' => in_array($provider, ['cod', 'bank_transfer', 'cheque'], true) ? 'offline' : 'sandbox',
                'status' => 'paid',
                'amount_minor' => $amountMinor,
                'currency' => $locked->currency,
                'transaction_ref' => $transactionRef ?: 'TXN-'.strtoupper(Str::random(10)),
                'verified_by' => $userId,
                'verified_at' => now(),
            ]);

            $locked->paid_minor += $amountMinor;
            $locked->payment_status = $locked->paid_minor >= $locked->total_minor ? 'paid' : 'partial';
            if ($locked->payment_status === 'paid' && ! $locked->paid_at) {
                $locked->paid_at = now();
            }
            if ($locked->fulfillment_status === 'delivered' && $locked->payment_status === 'paid') {
                $locked->status = 'completed';
            }
            $locked->save();

            OrderEvent::query()->create([
                'order_id' => $locked->id,
                'user_id' => $userId,
                'event_type' => 'payment_recorded',
                'description' => 'Payment of '.Money::format($amountMinor)." recorded via {$provider} (Ref: {$payment->transaction_ref}).",
                'created_at' => now(),
            ]);

            return $payment;
        });
    }

    /**
     * Issue a full or partial refund capped at remaining paid value, with optional restock-once.
     *
     * @param  array<int, array{order_item_id: int, quantity: int}>  $lineItems
     */
    public function refund(
        Order $order,
        int $amountMinor,
        bool $restockItems = false,
        ?string $reason = null,
        array $lineItems = [],
        ?int $userId = null,
        ?string $idempotencyKey = null,
    ): Refund {
        if ($idempotencyKey) {
            $existing = Refund::query()->where('idempotency_key', $idempotencyKey)->first();
            if ($existing) {
                return $existing;
            }
        }

        return DB::transaction(function () use ($order, $amountMinor, $restockItems, $reason, $lineItems, $userId, $idempotencyKey) {
            $locked = Order::query()->whereKey($order->id)->lockForUpdate()->with('items')->firstOrFail();
            $remaining = $locked->remainingPaidMinor();

            if ($amountMinor <= 0 || $amountMinor > $remaining) {
                throw new RuntimeException('Refund amount must be between ৳0.01 and '.Money::format($remaining).'.');
            }

            $refund = Refund::query()->create([
                'order_id' => $locked->id,
                'amount_minor' => $amountMinor,
                'reason' => $reason,
                'status' => 'completed',
                'restock_items' => $restockItems,
                'restocked_at' => $restockItems ? now() : null,
                'idempotency_key' => $idempotencyKey,
                'items_json' => $lineItems,
                'created_by' => $userId,
            ]);

            if ($restockItems && ! empty($lineItems)) {
                foreach ($lineItems as $entry) {
                    $item = $locked->items->firstWhere('id', $entry['order_item_id'] ?? null);
                    $qty = (int) ($entry['quantity'] ?? 0);
                    if (! $item || $qty <= 0) {
                        continue;
                    }
                    $refundableQty = $item->quantity - $item->refunded_quantity;
                    $actualQty = min($qty, $refundableQty);
                    if ($actualQty <= 0) {
                        continue;
                    }
                    $item->refunded_quantity += $actualQty;
                    $item->save();

                    $product = $item->product_id ? Product::query()->find($item->product_id) : null;
                    $variant = $item->variant_id ? ProductVariant::query()->find($item->variant_id) : null;
                    if ($product) {
                        $this->inventoryService->adjust(
                            $product,
                            $variant,
                            $actualQty,
                            'refund_restock',
                            "Refund #{$refund->id} for {$locked->order_number}",
                            'refund',
                            $refund->id,
                            "refund:{$refund->id}:item:{$item->id}",
                            $userId,
                        );
                    }
                }
            }

            $locked->refunded_minor += $amountMinor;
            if ($locked->refunded_minor >= $locked->paid_minor) {
                $locked->payment_status = 'refunded';
                $locked->status = 'refunded';
            } else {
                $locked->payment_status = 'partially_refunded';
            }
            $locked->save();

            OrderEvent::query()->create([
                'order_id' => $locked->id,
                'user_id' => $userId,
                'event_type' => 'refund_issued',
                'description' => 'Refund of '.Money::format($amountMinor).' issued.'.($reason ? " Reason: {$reason}" : ''),
                'created_at' => now(),
            ]);

            return $refund;
        });
    }

    private function generateOrderNumber(): string
    {
        $prefix = 'AUL-'.now('Asia/Dhaka')->format('ymd');
        $seq = Order::query()->where('order_number', 'like', $prefix.'-%')->count() + 1;

        return $prefix.'-'.str_pad((string) $seq, 4, '0', STR_PAD_LEFT).strtoupper(Str::random(2));
    }
}
