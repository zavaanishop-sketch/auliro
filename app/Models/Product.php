<?php

namespace App\Models;

use App\Support\Money;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class Product extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'type',
        'status',
        'visibility',
        'title',
        'title_bn',
        'slug',
        'short_description',
        'description',
        'sku',
        'gtin',
        'brand_id',
        'featured_media_id',
        'regular_price_minor',
        'sale_price_minor',
        'sale_starts_at',
        'sale_ends_at',
        'cost_minor',
        'tax_status',
        'tax_class',
        'manage_stock',
        'stock_quantity',
        'low_stock_threshold',
        'stock_status',
        'backorders',
        'sold_individually',
        'weight_grams',
        'length_mm',
        'width_mm',
        'height_mm',
        'shipping_class',
        'is_virtual',
        'is_downloadable',
        'is_featured',
        'purchase_note',
        'external_url',
        'button_text',
        'menu_order',
        'fabric',
        'fit',
        'care',
        'size_guide_json',
        'custom_attributes_json',
        'seo_title',
        'seo_description',
        'published_at',
        'created_by',
    ];

    protected function casts(): array
    {
        return [
            'sale_starts_at' => 'datetime',
            'sale_ends_at' => 'datetime',
            'published_at' => 'datetime',
            'manage_stock' => 'boolean',
            'sold_individually' => 'boolean',
            'is_virtual' => 'boolean',
            'is_downloadable' => 'boolean',
            'is_featured' => 'boolean',
            'size_guide_json' => 'array',
            'custom_attributes_json' => 'array',
        ];
    }

    public function scopePublished(Builder $query): Builder
    {
        return $query->where('status', 'published');
    }

    public function brand(): BelongsTo
    {
        return $this->belongsTo(Brand::class);
    }

    public function featuredMedia(): BelongsTo
    {
        return $this->belongsTo(Media::class, 'featured_media_id');
    }

    public function categories(): BelongsToMany
    {
        return $this->belongsToMany(Category::class, 'category_product');
    }

    public function tags(): BelongsToMany
    {
        return $this->belongsToMany(Tag::class, 'product_tag');
    }

    public function gallery(): BelongsToMany
    {
        return $this->belongsToMany(Media::class, 'product_media')
            ->withPivot('sort_order')
            ->orderByPivot('sort_order');
    }

    public function variants(): HasMany
    {
        return $this->hasMany(ProductVariant::class)->orderBy('sort_order');
    }

    public function reviews(): HasMany
    {
        return $this->hasMany(Review::class);
    }

    public function approvedReviews(): HasMany
    {
        return $this->hasMany(Review::class)->where('status', 'approved');
    }

    public function downloadableFiles(): HasMany
    {
        return $this->hasMany(DownloadableFile::class)->orderBy('sort_order');
    }

    public function isOnSale(): bool
    {
        if ($this->sale_price_minor === null || $this->sale_price_minor >= $this->regular_price_minor) {
            return false;
        }
        $now = now();
        if ($this->sale_starts_at && $now->lt($this->sale_starts_at)) {
            return false;
        }
        if ($this->sale_ends_at && $now->gt($this->sale_ends_at)) {
            return false;
        }

        return true;
    }

    public function activePriceMinor(): int
    {
        return $this->isOnSale() ? (int) $this->sale_price_minor : (int) $this->regular_price_minor;
    }

    public function formattedPrice(): string
    {
        return Money::format($this->activePriceMinor());
    }

    /**
     * Present a compact storefront card payload.
     *
     * @return array<string, mixed>
     */
    public function toCardArray(): array
    {
        $this->loadMissing(['featuredMedia', 'variants.attributeTerms.attribute', 'variants.media']);

        $activeVariants = $this->variants->where('is_active', true);
        if ($this->type === 'variable' && $activeVariants->isNotEmpty()) {
            $prices = $activeVariants->map(fn (ProductVariant $v) => $v->activePriceMinor($this))->all();
            $minPrice = min($prices);
            $maxPrice = max($prices);
            $regularMin = $activeVariants->map(fn (ProductVariant $v) => (int) ($v->regular_price_minor ?? $this->regular_price_minor))->min();
            $inStock = $activeVariants->contains(fn (ProductVariant $v) => $v->isPurchasable());
        } else {
            $minPrice = $this->activePriceMinor();
            $maxPrice = $minPrice;
            $regularMin = (int) $this->regular_price_minor;
            $inStock = $this->isPurchasable();
        }

        $savingsMinor = max(0, $regularMin - $minPrice);

        $swatches = [];
        $attributes = [];
        foreach ($activeVariants as $variant) {
            foreach ($variant->attributeTerms as $term) {
                $attrSlug = $term->attribute?->slug ?? (string) $term->attribute_id;
                if (! isset($attributes[$attrSlug])) {
                    $attributes[$attrSlug] = [
                        'name' => $term->attribute?->name ?? ucfirst($attrSlug),
                        'slug' => $attrSlug,
                        'type' => $term->attribute?->type ?? 'button',
                        'terms' => [],
                    ];
                }
                $attributes[$attrSlug]['terms'][$term->slug] = [
                    'id' => $term->id,
                    'name' => $term->name,
                    'slug' => $term->slug,
                    'swatch_value' => $term->swatch_value,
                ];
                if ($term->attribute?->type === 'color' && $term->swatch_value) {
                    $swatches[$term->slug] = [
                        'name' => $term->name,
                        'slug' => $term->slug,
                        'color' => $term->swatch_value,
                    ];
                }
            }
        }
        $attributesList = array_values(array_map(function ($a) {
            $a['terms'] = array_values($a['terms']);

            return $a;
        }, $attributes));

        return [
            'id' => $this->id,
            'type' => $this->type,
            'title' => $this->title,
            'title_bn' => $this->title_bn,
            'slug' => $this->slug,
            'sku' => $this->sku,
            'image_url' => $this->featuredMedia?->url,
            'price_minor' => $minPrice,
            'max_price_minor' => $maxPrice,
            'regular_price_minor' => $regularMin,
            'savings_minor' => $savingsMinor,
            'on_sale' => $savingsMinor > 0,
            'price_formatted' => $minPrice === $maxPrice
                ? Money::format($minPrice)
                : Money::format($minPrice).' – '.Money::format($maxPrice),
            'regular_price_formatted' => Money::format($regularMin),
            'savings_formatted' => $savingsMinor > 0 ? Money::format($savingsMinor) : null,
            'in_stock' => $inStock,
            'stock_status' => $inStock ? 'instock' : 'outofstock',
            'swatches' => array_values($swatches),
            'attributes' => $attributesList,
            'is_featured' => $this->is_featured,
            'variants' => $this->type === 'variable'
                ? $activeVariants->map(fn (ProductVariant $v) => $v->toStorefrontArray($this))->values()->all()
                : [],
        ];
    }

    public function isPurchasable(): bool
    {
        if ($this->status !== 'published') {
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
}
