<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Payment extends Model
{
    protected $fillable = [
        'order_id',
        'provider',
        'method_type',
        'status',
        'amount_minor',
        'currency',
        'transaction_ref',
        'idempotency_key',
        'gateway_payload_json',
        'verified_by',
        'verified_at',
    ];

    protected function casts(): array
    {
        return [
            'gateway_payload_json' => 'array',
            'verified_at' => 'datetime',
        ];
    }

    public function order(): BelongsTo
    {
        return $this->belongsTo(Order::class);
    }
}
