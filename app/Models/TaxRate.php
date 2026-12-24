<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class TaxRate extends Model
{
    protected $fillable = [
        'tax_class',
        'name',
        'country',
        'state',
        'rate_bps',
        'priority',
        'is_compound',
        'applies_to_shipping',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'is_compound' => 'boolean',
            'applies_to_shipping' => 'boolean',
            'is_active' => 'boolean',
        ];
    }
}
