<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Coupon extends Model
{
    protected $fillable = [
        'code',
        'type',
        'amount_minor',
        'percent_bps',
        'description',
        'min_spend_minor',
        'max_spend_minor',
        'individual_use',
        'exclude_sale_items',
        'free_shipping',
        'usage_limit',
        'usage_limit_per_user',
        'usage_count',
        'product_ids_json',
        'excluded_product_ids_json',
        'category_ids_json',
        'excluded_category_ids_json',
        'email_restrictions_json',
        'starts_at',
        'expires_at',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'individual_use' => 'boolean',
            'exclude_sale_items' => 'boolean',
            'free_shipping' => 'boolean',
            'is_active' => 'boolean',
            'product_ids_json' => 'array',
            'excluded_product_ids_json' => 'array',
            'category_ids_json' => 'array',
            'excluded_category_ids_json' => 'array',
            'email_restrictions_json' => 'array',
            'starts_at' => 'datetime',
            'expires_at' => 'datetime',
        ];
    }

    public function redemptions(): HasMany
    {
        return $this->hasMany(CouponRedemption::class);
    }

    public function isValidNow(): bool
    {
        if (! $this->is_active) {
            return false;
        }
        $now = now();
        if ($this->starts_at && $now->lt($this->starts_at)) {
            return false;
        }
        if ($this->expires_at && $now->gt($this->expires_at)) {
            return false;
        }
        if ($this->usage_limit !== null && $this->usage_count >= $this->usage_limit) {
            return false;
        }

        return true;
    }
}
