<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Cache;

class Setting extends Model
{
    protected $fillable = ['group', 'key', 'value', 'type', 'updated_by'];

    public static function getValue(string $group, string $key, mixed $default = null): mixed
    {
        $cacheKey = "setting.{$group}.{$key}";

        return Cache::remember($cacheKey, 300, function () use ($group, $key, $default) {
            $row = static::query()->where('group', $group)->where('key', $key)->first();
            if (! $row) {
                return $default;
            }

            return match ($row->type) {
                'bool', 'boolean' => filter_var($row->value, FILTER_VALIDATE_BOOLEAN),
                'int', 'integer' => (int) $row->value,
                'json' => json_decode((string) $row->value, true) ?? $default,
                default => $row->value,
            };
        });
    }

    public static function setValue(string $group, string $key, mixed $value, string $type = 'string', ?int $userId = null): self
    {
        $stored = $type === 'json' ? json_encode($value) : (is_bool($value) ? ($value ? '1' : '0') : (string) $value);

        $setting = static::query()->updateOrCreate(
            ['group' => $group, 'key' => $key],
            ['value' => $stored, 'type' => $type, 'updated_by' => $userId]
        );

        Cache::forget("setting.{$group}.{$key}");

        return $setting;
    }
}
