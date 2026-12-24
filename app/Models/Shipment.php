<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Shipment extends Model
{
    protected $fillable = [
        'order_id',
        'courier_name',
        'tracking_code',
        'consignment_id',
        'status',
        'cod_amount_minor',
        'cod_collected_minor',
        'settled_at',
        'dispatched_at',
        'delivered_at',
        'meta_json',
    ];

    protected function casts(): array
    {
        return [
            'settled_at' => 'datetime',
            'dispatched_at' => 'datetime',
            'delivered_at' => 'datetime',
            'meta_json' => 'array',
        ];
    }

    public function order(): BelongsTo
    {
        return $this->belongsTo(Order::class);
    }
}
