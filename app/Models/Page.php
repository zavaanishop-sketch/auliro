<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Page extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'title',
        'slug',
        'content',
        'builder_json',
        'status',
        'template',
        'seo_title',
        'seo_description',
        'published_at',
        'created_by',
    ];

    protected function casts(): array
    {
        return [
            'builder_json' => 'array',
            'published_at' => 'datetime',
        ];
    }
}
