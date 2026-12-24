<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class FreeShippingRule extends Model
{
    protected $fillable = ['scope', 'target_id', 'note', 'is_active'];

    protected function casts(): array
    {
        return ['is_active' => 'boolean'];
    }
}
