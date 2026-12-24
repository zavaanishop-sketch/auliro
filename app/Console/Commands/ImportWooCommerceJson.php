<?php

namespace App\Console\Commands;

use App\Models\Attribute;
use App\Models\AttributeTerm;
use App\Models\Category;
use App\Models\Media;
use App\Models\Product;
use App\Models\ProductVariant;
use App\Models\Tag;
use App\Support\Money;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class ImportWooCommerceJson extends Command
{
    protected $signature = 'auliro:import-wc {path=/tmp/auliro_export.json} {--replace-demo}';
    protected $description = 'Import exported WooCommerce categories, attributes, products, variations, and local images into Auliro';

    public function handle(): int
    {
        $path = (string) $this->argument('path');
        if (! is_file($path)) {
            $this->error("Export file not found: {$path}");

            return self::FAILURE;
        }

        $data = json_decode((string) file_get_contents($path), true);
        if (! is_array($data) || empty($data['products'])) {
            $this->error('Invalid or empty export JSON.');

            return self::FAILURE;
        }

        $upsertMedia = function (?array $m): ?Media {
            if (! $m || empty($m['path'])) {
                return null;
            }

            return Media::query()->updateOrCreate(
                ['path' => $m['path']],
                [
                    'disk' => 'public',
                    'filename' => $m['filename'] ?? basename($m['path']),
                    'mime_type' => $m['mime_type'] ?? 'image/jpeg',
                    'size_bytes' => (int) ($m['size_bytes'] ?? 0),
                    'width' => $m['width'] ?? null,
                    'height' => $m['height'] ?? null,
                    'alt_text' => $m['alt_text'] ?? null,
                    'caption' => $m['alt_text'] ?? null,
                ]
            );
        };

        DB::transaction(function () use ($data, $upsertMedia): void {
            if ($this->option('replace-demo')) {
                $this->info('Replacing demo placeholder products and categories...');
                DB::table('category_product')->truncate();
                DB::table('product_tag')->truncate();
                DB::table('product_media')->truncate();
                DB::table('variant_attribute_values')->truncate();
                ProductVariant::query()->withTrashed()->forceDelete();
                Product::query()->withTrashed()->forceDelete();
                Category::query()->update(['is_active' => false]);
            }

            // 1. Categories
            $catBySlug = [];
            $catByWpId = [];
            foreach ($data['categories'] ?? [] as $c) {
                $media = $upsertMedia($c['image'] ?? null);
                $cat = Category::query()->updateOrCreate(
                    ['slug' => $c['slug']],
                    [
                        'name' => $c['name'],
                        'description' => $c['description'] ?? null,
                        'image_id' => $media?->id,
                        'sort_order' => (int) ($c['sort_order'] ?? 0),
                        'is_active' => ($c['count'] ?? 0) > 0 && ! in_array($c['slug'], ['uncategorized', 'related-product'], true),
                    ]
                );
                $catBySlug[$cat->slug] = $cat;
                if (! empty($c['wp_id'])) {
                    $catByWpId[$c['wp_id']] = $cat;
                }
            }
            foreach ($data['categories'] ?? [] as $c) {
                if (! empty($c['parent_wp_id']) && isset($catByWpId[$c['wp_id']], $catByWpId[$c['parent_wp_id']])) {
                    $catByWpId[$c['wp_id']]->update(['parent_id' => $catByWpId[$c['parent_wp_id']]->id]);
                }
            }

            // 2. Tags
            $tagBySlug = [];
            foreach ($data['tags'] ?? [] as $t) {
                $tag = Tag::query()->updateOrCreate(['slug' => $t['slug']], ['name' => $t['name']]);
                $tagBySlug[$tag->slug] = $tag;
            }

            // 3. Attributes & Terms
            $attrBySlug = [];
            $termByAttrAndSlug = [];
            foreach ($data['attributes'] ?? [] as $a) {
                $attr = Attribute::query()->updateOrCreate(
                    ['slug' => Str::slug($a['slug'])],
                    [
                        'name' => $a['name'],
                        'type' => $a['type'] ?? 'button',
                    ]
                );
                $attrBySlug[$attr->slug] = $attr;
                foreach ($a['terms'] ?? [] as $t) {
                    $term = AttributeTerm::query()->updateOrCreate(
                        ['attribute_id' => $attr->id, 'slug' => Str::slug($t['slug'])],
                        [
                            'name' => $t['name'],
                            'swatch_value' => $t['swatch_value'] ?? null,
                            'sort_order' => (int) ($t['sort_order'] ?? 0),
                        ]
                    );
                    $termByAttrAndSlug[$attr->slug][$term->slug] = $term;
                }
            }

            // 4. Products & Variations
            $usedSkus = [];
            $importedProducts = 0;
            $importedVariants = 0;

            foreach ($data['products'] as $p) {
                $featured = $upsertMedia($p['featured_image'] ?? null);
                $regMinor = Money::toMinor($p['regular_price'] !== '' && $p['regular_price'] !== null ? $p['regular_price'] : ($p['price'] ?? 0));
                $saleMinor = ($p['sale_price'] !== '' && $p['sale_price'] !== null) ? Money::toMinor($p['sale_price']) : null;
                if ($saleMinor !== null && $saleMinor >= $regMinor) {
                    $saleMinor = null;
                }

                $baseSku = trim((string) ($p['sku'] ?? ''));
                if ($baseSku === '' || isset($usedSkus[$baseSku])) {
                    $baseSku = 'WC-'.$p['wp_id'];
                }
                $usedSkus[$baseSku] = true;

                $slug = Str::slug($p['slug'] ?: $p['title']);
                if ($slug === '') {
                    $slug = 'product-'.$p['wp_id'];
                }

                $shortDesc = $p['short_description'] ? strip_tags($p['short_description']) : null;
                $desc = $p['description'] ? strip_tags($p['description']) : null;

                $product = Product::query()->updateOrCreate(
                    ['slug' => $slug],
                    [
                        'type' => $p['type'] ?? 'simple',
                        'status' => 'published',
                        'visibility' => 'visible',
                        'title' => $p['title'],
                        'short_description' => $shortDesc,
                        'description' => $desc,
                        'sku' => $baseSku,
                        'featured_media_id' => $featured?->id,
                        'regular_price_minor' => $regMinor,
                        'sale_price_minor' => $saleMinor,
                        'manage_stock' => (bool) ($p['manage_stock'] ?? false),
                        'stock_quantity' => (int) ($p['stock_quantity'] ?? 10),
                        'stock_status' => ($p['stock_status'] ?? 'instock') === 'outofstock' ? 'outofstock' : 'instock',
                        'backorders' => in_array($p['backorders'] ?? 'no', ['no', 'notify', 'yes'], true) ? $p['backorders'] : 'no',
                        'is_featured' => (bool) ($p['is_featured'] ?? false),
                        'is_virtual' => (bool) ($p['is_virtual'] ?? false),
                        'is_downloadable' => (bool) ($p['is_downloadable'] ?? false),
                        'published_at' => $p['published_at'] ?? now(),
                    ]
                );

                // Gallery
                $gallerySync = [];
                foreach ($p['gallery'] ?? [] as $gIdx => $gm) {
                    $media = $upsertMedia($gm);
                    if ($media) {
                        $gallerySync[$media->id] = ['sort_order' => $gIdx];
                    }
                }
                $product->gallery()->sync($gallerySync);

                // Categories
                $catIds = [];
                foreach ($p['categories'] ?? [] as $cs) {
                    if (isset($catBySlug[$cs])) {
                        $catIds[] = $catBySlug[$cs]->id;
                    }
                }
                if (! empty($catIds)) {
                    $product->categories()->sync($catIds);
                }

                // Tags
                $tagIds = [];
                foreach ($p['tags'] ?? [] as $ts) {
                    if (isset($tagBySlug[$ts])) {
                        $tagIds[] = $tagBySlug[$ts]->id;
                    }
                }
                if (! empty($tagIds)) {
                    $product->tags()->sync($tagIds);
                }

                // Variations
                $vPrices = [];
                foreach ($p['variants'] ?? [] as $v) {
                    $vImg = $upsertMedia($v['image'] ?? null);
                    $vReg = Money::toMinor($v['regular_price'] !== '' && $v['regular_price'] !== null ? $v['regular_price'] : ($v['price'] ?? 0));
                    $vSale = ($v['sale_price'] !== '' && $v['sale_price'] !== null) ? Money::toMinor($v['sale_price']) : null;
                    if ($vSale !== null && $vSale >= $vReg) {
                        $vSale = null;
                    }
                    if ($vReg > 0) {
                        $vPrices[] = $vReg;
                    }

                    $vSku = trim((string) ($v['sku'] ?? ''));
                    if ($vSku === '' || isset($usedSkus[$vSku])) {
                        $vSku = 'WCV-'.$v['wp_id'];
                    }
                    $usedSkus[$vSku] = true;

                    $variant = ProductVariant::query()->updateOrCreate(
                        ['sku' => $vSku],
                        [
                            'product_id' => $product->id,
                            'title' => $v['title'] ?? null,
                            'regular_price_minor' => $vReg ?: $regMinor,
                            'sale_price_minor' => $vSale,
                            'manage_stock' => (bool) ($v['manage_stock'] ?? false),
                            'stock_quantity' => (int) ($v['stock_quantity'] ?? 10),
                            'stock_status' => ($v['stock_status'] ?? 'instock') === 'outofstock' ? 'outofstock' : 'instock',
                            'backorders' => in_array($v['backorders'] ?? 'no', ['no', 'notify', 'yes'], true) ? $v['backorders'] : 'no',
                            'media_id' => $vImg?->id ?? $featured?->id,
                            'is_active' => true,
                            'is_default' => ($v['sort_order'] ?? 0) === 0,
                            'sort_order' => (int) ($v['sort_order'] ?? 0),
                        ]
                    );

                    $termSync = [];
                    foreach ($v['attributes'] ?? [] as $attrKey => $attrInfo) {
                        $aSlug = Str::slug($attrKey);
                        if (! isset($attrBySlug[$aSlug])) {
                            $attrBySlug[$aSlug] = Attribute::query()->updateOrCreate(
                                ['slug' => $aSlug],
                                [
                                    'name' => Str::headline($attrKey),
                                    'type' => str_contains($aSlug, 'color') ? 'color' : 'button',
                                ]
                            );
                        }
                        $attr = $attrBySlug[$aSlug];
                        $tSlug = Str::slug($attrInfo['slug'] ?? $attrInfo['name'] ?? '');
                        if ($tSlug === '') {
                            continue;
                        }
                        if (! isset($termByAttrAndSlug[$aSlug][$tSlug])) {
                            $termByAttrAndSlug[$aSlug][$tSlug] = AttributeTerm::query()->updateOrCreate(
                                ['attribute_id' => $attr->id, 'slug' => $tSlug],
                                ['name' => $attrInfo['name'] ?? Str::headline($tSlug)]
                            );
                        }
                        $termSync[$termByAttrAndSlug[$aSlug][$tSlug]->id] = ['attribute_id' => $attr->id];
                    }
                    $variant->attributeTerms()->sync($termSync);
                    $importedVariants++;
                }

                if ($product->regular_price_minor === 0 && ! empty($vPrices)) {
                    $product->update(['regular_price_minor' => min($vPrices)]);
                }

                $importedProducts++;
            }

            $this->info("Imported {$importedProducts} products, {$importedVariants} variations, ".count($catBySlug).' categories.');
        });

        return self::SUCCESS;
    }
}
