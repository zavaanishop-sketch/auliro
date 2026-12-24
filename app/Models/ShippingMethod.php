<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ShippingMethod extends Model
{
    protected $fillable = [
        'zone_id',
        'type',
        'title',
        'title_bn',
        'cost_minor',
        'per_kg_minor',
        'base_weight_grams',
        'free_shipping_min_minor',
        'cod_enabled',
        'estimated_days_min',
        'estimated_days_max',
        'sort_order',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'cod_enabled' => 'boolean',
            'is_active' => 'boolean',
        ];
    }

    public function zone(): BelongsTo
    {
        return $this->belongsTo(ShippingZone::class, 'zone_id');
    }
}
