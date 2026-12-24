<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Refund extends Model
{
    protected $fillable = [
        'order_id',
        'amount_minor',
        'shipping_amount_minor',
        'tax_amount_minor',
        'reason',
        'status',
        'restock_items',
        'restocked_at',
        'idempotency_key',
        'provider_ref',
        'items_json',
        'created_by',
    ];

    protected function casts(): array
    {
        return [
            'restock_items' => 'boolean',
            'restocked_at' => 'datetime',
            'items_json' => 'array',
        ];
    }

    public function order(): BelongsTo
    {
        return $this->belongsTo(Order::class);
    }
}
