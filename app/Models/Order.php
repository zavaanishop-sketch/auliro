<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Order extends Model
{
    protected $fillable = [
        'order_number',
        'idempotency_key',
        'user_id',
        'status',
        'payment_status',
        'fulfillment_status',
        'currency',
        'subtotal_minor',
        'discount_minor',
        'shipping_minor',
        'tax_minor',
        'total_minor',
        'paid_minor',
        'refunded_minor',
        'payment_method',
        'payment_method_title',
        'shipping_zone_id',
        'shipping_method_title',
        'coupon_code',
        'customer_name',
        'customer_phone',
        'customer_phone_normalized',
        'customer_email',
        'district',
        'area',
        'shipping_address',
        'billing_address_json',
        'customer_note',
        'placed_from',
        'tracking_token',
        'confirmed_at',
        'dispatched_at',
        'delivered_at',
        'paid_at',
        'cancelled_at',
    ];

    protected function casts(): array
    {
        return [
            'billing_address_json' => 'array',
            'confirmed_at' => 'datetime',
            'dispatched_at' => 'datetime',
            'delivered_at' => 'datetime',
            'paid_at' => 'datetime',
            'cancelled_at' => 'datetime',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function shippingZone(): BelongsTo
    {
        return $this->belongsTo(ShippingZone::class);
    }

    public function items(): HasMany
    {
        return $this->hasMany(OrderItem::class);
    }

    public function notes(): HasMany
    {
        return $this->hasMany(OrderNote::class)->latest('created_at');
    }

    public function events(): HasMany
    {
        return $this->hasMany(OrderEvent::class)->latest('created_at');
    }

    public function payments(): HasMany
    {
        return $this->hasMany(Payment::class);
    }

    public function refunds(): HasMany
    {
        return $this->hasMany(Refund::class);
    }

    public function shipments(): HasMany
    {
        return $this->hasMany(Shipment::class);
    }

    public function remainingPaidMinor(): int
    {
        return max(0, (int) $this->paid_minor - (int) $this->refunded_minor);
    }

    public function balanceDueMinor(): int
    {
        return max(0, (int) $this->total_minor - (int) $this->paid_minor);
    }
}
