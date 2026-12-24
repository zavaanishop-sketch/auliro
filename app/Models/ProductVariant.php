<?php

namespace App\Models;

use App\Support\Money;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class ProductVariant extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'product_id',
        'sku',
        'gtin',
        'title',
        'regular_price_minor',
        'sale_price_minor',
        'sale_starts_at',
        'sale_ends_at',
        'cost_minor',
        'manage_stock',
        'stock_quantity',
        'low_stock_threshold',
        'stock_status',
        'backorders',
        'weight_grams',
        'media_id',
        'is_active',
        'is_default',
        'sort_order',
    ];

    protected function casts(): array
    {
        return [
            'sale_starts_at' => 'datetime',
            'sale_ends_at' => 'datetime',
            'manage_stock' => 'boolean',
            'is_active' => 'boolean',
            'is_default' => 'boolean',
        ];
    }

    public function product(): BelongsTo
    {
        return $this->belongsTo(Product::class);
    }

    public function media(): BelongsTo
    {
        return $this->belongsTo(Media::class);
    }

    public function attributeTerms(): BelongsToMany
    {
        return $this->belongsToMany(AttributeTerm::class, 'variant_attribute_values', 'variant_id', 'attribute_term_id')
            ->withPivot('attribute_id');
    }

    public function activePriceMinor(?Product $parent = null): int
    {
        $parent ??= $this->product;
        $regular = (int) ($this->regular_price_minor ?? $parent?->regular_price_minor ?? 0);
        $sale = $this->sale_price_minor;

        if ($sale !== null && $sale < $regular) {
            $now = now();
            $startsOk = ! $this->sale_starts_at || $now->gte($this->sale_starts_at);
            $endsOk = ! $this->sale_ends_at || $now->lte($this->sale_ends_at);
            if ($startsOk && $endsOk) {
                return (int) $sale;
            }
        }

        if ($this->regular_price_minor === null && $parent?->isOnSale()) {
            return (int) $parent->sale_price_minor;
        }

        return $regular;
    }

    public function isPurchasable(): bool
    {
        if (! $this->is_active) {
            return false;
        }
        if ($this->stock_status === 'outofstock') {
            return false;
        }
        if ($this->manage_stock && $this->stock_quantity <= 0 && $this->backorders === 'no') {
            return false;
        }

        return true;
    }

    public function label(): string
    {
        if ($this->title) {
            return $this->title;
        }
        $this->loadMissing('attributeTerms');

        return $this->attributeTerms->pluck('name')->join(' / ');
    }

    /**
     * @return array<string, mixed>
     */
    public function toStorefrontArray(?Product $parent = null): array
    {
        $parent ??= $this->product;
        $this->loadMissing(['attributeTerms.attribute', 'media']);
        $regular = (int) ($this->regular_price_minor ?? $parent?->regular_price_minor ?? 0);
        $active = $this->activePriceMinor($parent);

        return [
            'id' => $this->id,
            'sku' => $this->sku,
            'title' => $this->label(),
            'price_minor' => $active,
            'price_formatted' => Money::format($active),
            'regular_price_minor' => $regular,
            'regular_price_formatted' => Money::format($regular),
            'on_sale' => $active < $regular,
            'stock_quantity' => $this->stock_quantity,
            'manage_stock' => $this->manage_stock,
            'backorders' => $this->backorders,
            'stock_status' => $this->isPurchasable() ? 'instock' : 'outofstock',
            'in_stock' => $this->isPurchasable(),
            'image_url' => $this->media?->url ?? $parent?->featuredMedia?->url,
            'attributes' => $this->attributeTerms->mapWithKeys(fn (AttributeTerm $term) => [
                $term->attribute?->slug ?? (string) $term->attribute_id => $term->slug,
            ])->all(),
        ];
    }
}
