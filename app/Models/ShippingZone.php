<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class ShippingZone extends Model
{
    protected $fillable = [
        'name',
        'name_bn',
        'region_type',
        'districts_json',
        'postcodes_json',
        'priority',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'districts_json' => 'array',
            'postcodes_json' => 'array',
            'is_active' => 'boolean',
        ];
    }

    public function methods(): HasMany
    {
        return $this->hasMany(ShippingMethod::class, 'zone_id')->orderBy('sort_order');
    }

    public function matchesDistrict(string $district): bool
    {
        if ($this->region_type === 'fallback') {
            return true;
        }
        $districts = array_map('strtolower', $this->districts_json ?? []);

        return in_array(strtolower(trim($district)), $districts, true);
    }
}
