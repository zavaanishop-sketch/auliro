<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Attribute;
use App\Models\Brand;
use App\Models\Category;
use App\Models\Media;
use App\Models\Product;
use App\Models\ProductVariant;
use App\Models\Tag;
use App\Support\Money;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class ProductController extends Controller
{
    public function index(Request $request): Response
    {
        $status = (string) $request->query('status', '');
        $query = $status === 'trash'
            ? Product::onlyTrashed()->with(['featuredMedia', 'categories:id,name', 'variants:id,product_id,stock_quantity,manage_stock'])
            : Product::query()->with(['featuredMedia', 'categories:id,name', 'variants:id,product_id,stock_quantity,manage_stock']);

        if ($status && $status !== 'trash') {
            $query->where('status', $status);
        }
        if ($categoryId = $request->query('category_id')) {
            $query->whereHas('categories', fn ($q) => $q->where('categories.id', (int) $categoryId));
        }
        if ($type = $request->query('type')) {
            $query->where('type', $type);
        }
        if ($stock = $request->query('stock')) {
            $query->where('stock_status', $stock);
        }
        if ($search = trim((string) $request->query('q', ''))) {
            $query->where(function ($q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                    ->orWhere('sku', 'like', "%{$search}%");
            });
        }

        $products = $query->latest()->paginate(20)->withQueryString()->through(fn (Product $p) => [
            'id' => $p->id,
            'title' => $p->title,
            'slug' => $p->slug,
            'sku' => $p->sku,
            'type' => $p->type,
            'status' => $p->status,
            'is_trashed' => $p->trashed(),
            'is_featured' => (bool) $p->is_featured,
            'stock_status' => $p->stock_status,
            'price_formatted' => Money::format((int) ($p->sale_price_minor ?? $p->regular_price_minor)),
            'regular_price_formatted' => Money::format((int) $p->regular_price_minor),
            'image_url' => $p->featuredMedia?->url,
            'categories' => $p->categories->pluck('name')->all(),
            'variant_count' => $p->variants->count(),
            'updated_at' => $p->updated_at?->timezone('Asia/Dhaka')->format('d M Y'),
        ]);

        return Inertia::render('Admin/Products/Index', [
            'products' => $products,
            'categories' => Category::query()->orderBy('name')->get(['id', 'name']),
            'filters' => [
                'status' => $status,
                'q' => (string) $request->query('q', ''),
                'category_id' => (string) $request->query('category_id', ''),
                'type' => (string) $request->query('type', ''),
                'stock' => (string) $request->query('stock', ''),
            ],
            'counts' => [
                'all' => Product::query()->count(),
                'published' => Product::query()->where('status', 'published')->count(),
                'draft' => Product::query()->where('status', 'draft')->count(),
                'trash' => Product::onlyTrashed()->count(),
            ],
        ]);
    }

    public function bulk(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'action' => ['required', 'in:publish,draft,trash,restore,force_delete'],
            'ids' => ['required', 'array', 'min:1'],
            'ids.*' => ['integer'],
        ]);

        $ids = $data['ids'];
        $count = count($ids);

        match ($data['action']) {
            'publish' => Product::query()->whereIn('id', $ids)->update(['status' => 'published', 'published_at' => now()]),
            'draft' => Product::query()->whereIn('id', $ids)->update(['status' => 'draft']),
            'trash' => Product::query()->whereIn('id', $ids)->delete(),
            'restore' => Product::onlyTrashed()->whereIn('id', $ids)->restore(),
            'force_delete' => Product::onlyTrashed()->whereIn('id', $ids)->forceDelete(),
        };

        return back()->with('success', "Bulk action applied to {$count} product(s).");
    }

    public function duplicate(Product $product): RedirectResponse
    {
        $copy = $product->replicate();
        $copy->title = $product->title.' (Copy)';
        $copy->slug = $product->slug.'-copy-'.Str::lower(Str::random(4));
        $copy->sku = ($product->sku ?: 'AUL').'-C'.strtoupper(Str::random(3));
        $copy->status = 'draft';
        $copy->published_at = null;
        $copy->save();
        $copy->categories()->sync($product->categories()->pluck('categories.id'));

        return redirect()->route('admin.products.edit', $copy->id)->with('success', 'Product duplicated as draft.');
    }

    public function restore(int $id): RedirectResponse
    {
        Product::onlyTrashed()->findOrFail($id)->restore();

        return back()->with('success', 'Product restored from Trash.');
    }

    private function editorProps(?Product $product = null): array
    {
        return [
            'product' => $product ? $this->serializeForEditor($product) : null,
            'categories' => Category::query()->orderBy('sort_order')->orderBy('name')->get(['id', 'name', 'parent_id']),
            'brands' => Brand::query()->with('logo')->orderBy('name')->get()->map(fn (Brand $b) => [
                'id' => $b->id,
                'name' => $b->name,
                'slug' => $b->slug,
                'logo_url' => $b->logo?->url,
            ]),
            'attributes' => Attribute::query()->with('terms')->orderBy('sort_order')->get(),
            'mediaList' => Media::query()->latest('id')->take(80)->get()->map(fn (Media $m) => [
                'id' => $m->id,
                'url' => $m->url,
                'filename' => $m->filename,
                'alt_text' => $m->alt_text ?? '',
            ]),
        ];
    }

    private function serializeForEditor(Product $product): array
    {
        $product->load(['categories:id,name', 'tags:id,name', 'gallery', 'variants.media', 'featuredMedia']);

        return [
            'id' => $product->id,
            'title' => $product->title,
            'title_bn' => $product->title_bn ?? '',
            'slug' => $product->slug,
            'type' => $product->type,
            'status' => $product->status,
            'visibility' => $product->visibility ?? 'visible',
            'sku' => $product->sku ?? '',
            'gtin' => $product->gtin ?? '',
            'brand_id' => $product->brand_id ?? '',
            'short_description' => $product->short_description ?? '',
            'description' => $product->description ?? '',
            'regular_price' => number_format($product->regular_price_minor / 100, 2, '.', ''),
            'sale_price' => $product->sale_price_minor !== null ? number_format($product->sale_price_minor / 100, 2, '.', '') : '',
            'sale_starts_at' => $product->sale_starts_at?->format('Y-m-d\TH:i') ?? '',
            'sale_ends_at' => $product->sale_ends_at?->format('Y-m-d\TH:i') ?? '',
            'tax_status' => $product->tax_status ?? 'taxable',
            'tax_class' => $product->tax_class ?? 'standard',
            'manage_stock' => (bool) $product->manage_stock,
            'stock_quantity' => (int) $product->stock_quantity,
            'low_stock_threshold' => (int) ($product->low_stock_threshold ?? 3),
            'stock_status' => $product->stock_status ?? 'instock',
            'backorders' => $product->backorders ?? 'no',
            'sold_individually' => (bool) $product->sold_individually,
            'weight_grams' => $product->weight_grams ?? '',
            'length_mm' => $product->length_mm ?? '',
            'width_mm' => $product->width_mm ?? '',
            'height_mm' => $product->height_mm ?? '',
            'shipping_class' => $product->shipping_class ?? '',
            'is_virtual' => (bool) $product->is_virtual,
            'is_downloadable' => (bool) $product->is_downloadable,
            'is_featured' => (bool) $product->is_featured,
            'purchase_note' => $product->purchase_note ?? '',
            'external_url' => $product->external_url ?? '',
            'button_text' => $product->button_text ?? '',
            'menu_order' => (int) ($product->menu_order ?? 0),
            'fabric' => $product->fabric ?? '',
            'fit' => $product->fit ?? '',
            'care' => $product->care ?? '',
            'custom_attributes' => is_array($product->custom_attributes_json) ? $product->custom_attributes_json : [],
            'featured_media_id' => $product->featured_media_id,
            'featured_image_url' => $product->featuredMedia?->url,
            'gallery_ids' => $product->gallery->pluck('id')->all(),
            'gallery_items' => $product->gallery->map(fn (Media $m) => ['id' => $m->id, 'url' => $m->url, 'filename' => $m->filename])->values()->all(),
            'category_ids' => $product->categories->pluck('id')->all(),
            'tags_text' => $product->tags->pluck('name')->join(', '),
            'variants' => $product->variants->map(fn (ProductVariant $v) => [
                'id' => $v->id,
                'sku' => $v->sku,
                'title' => $v->title,
                'regular_price' => $v->regular_price_minor !== null ? number_format($v->regular_price_minor / 100, 2, '.', '') : '',
                'sale_price' => $v->sale_price_minor !== null ? number_format($v->sale_price_minor / 100, 2, '.', '') : '',
                'manage_stock' => (bool) $v->manage_stock,
                'stock_quantity' => (int) $v->stock_quantity,
                'stock_status' => $v->stock_status ?? 'instock',
                'weight_grams' => $v->weight_grams ?? '',
                'media_id' => $v->media_id,
                'image_url' => $v->media?->url,
                'is_active' => (bool) $v->is_active,
            ])->values()->all(),
        ];
    }

    public function create(): Response
    {
        return Inertia::render('Admin/Products/Edit', $this->editorProps(null));
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $this->validateProduct($request);

        $slug = Str::slug($data['slug'] ?: $data['title']) ?: 'product-'.Str::lower(Str::random(5));
        if (Product::withTrashed()->where('slug', $slug)->exists()) {
            $slug .= '-'.Str::lower(Str::random(4));
        }

        $product = Product::query()->create([
            ...$this->extractAttributes($data),
            'slug' => $slug,
            'sku' => ! empty($data['sku']) ? $data['sku'] : 'AUL-'.strtoupper(Str::random(6)),
            'published_at' => $data['status'] === 'published' ? now() : null,
            'created_by' => $request->user()?->id,
        ]);

        $this->syncRelations($product, $data);

        return redirect()->route('admin.products.edit', $product->id)->with('success', 'Product published successfully.');
    }

    public function edit(Product $product): Response
    {
        return Inertia::render('Admin/Products/Edit', $this->editorProps($product));
    }

    public function update(Request $request, Product $product): RedirectResponse
    {
        $data = $this->validateProduct($request, $product->id);

        $slug = ! empty($data['slug']) ? Str::slug($data['slug']) : $product->slug;
        if ($slug !== $product->slug && Product::withTrashed()->where('slug', $slug)->where('id', '!=', $product->id)->exists()) {
            $slug .= '-'.Str::lower(Str::random(4));
        }

        $product->update([
            ...$this->extractAttributes($data),
            'slug' => $slug,
            'sku' => ! empty($data['sku']) ? $data['sku'] : $product->sku,
            'published_at' => $data['status'] === 'published' && ! $product->published_at ? now() : $product->published_at,
        ]);

        $this->syncRelations($product, $data);

        return back()->with('success', 'Product updated.');
    }

    public function destroy(Product $product): RedirectResponse
    {
        $product->delete();

        return redirect()->route('admin.products.index')->with('success', 'Product moved to Trash.');
    }

    private function validateProduct(Request $request, ?int $ignoreId = null): array
    {
        $skuRule = $ignoreId ? 'unique:products,sku,'.$ignoreId : 'unique:products,sku';

        return $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'title_bn' => ['nullable', 'string', 'max:255'],
            'slug' => ['nullable', 'string', 'max:255'],
            'type' => ['required', 'in:simple,variable,grouped,external'],
            'status' => ['required', 'in:draft,pending,private,published'],
            'visibility' => ['nullable', 'in:visible,catalog,search,hidden'],
            'sku' => ['nullable', 'string', 'max:100', $skuRule],
            'gtin' => ['nullable', 'string', 'max:64'],
            'brand_id' => ['nullable', 'integer', 'exists:brands,id'],
            'short_description' => ['nullable', 'string'],
            'description' => ['nullable', 'string'],
            'regular_price' => ['required', 'numeric', 'min:0'],
            'sale_price' => ['nullable', 'numeric', 'min:0'],
            'sale_starts_at' => ['nullable', 'date'],
            'sale_ends_at' => ['nullable', 'date'],
            'tax_status' => ['nullable', 'in:taxable,shipping,none'],
            'tax_class' => ['nullable', 'string', 'max:32'],
            'manage_stock' => ['boolean'],
            'stock_quantity' => ['nullable', 'integer', 'min:0'],
            'low_stock_threshold' => ['nullable', 'integer', 'min:0'],
            'stock_status' => ['nullable', 'in:instock,outofstock,onbackorder'],
            'backorders' => ['nullable', 'in:no,notify,yes'],
            'sold_individually' => ['boolean'],
            'weight_grams' => ['nullable', 'integer', 'min:0'],
            'length_mm' => ['nullable', 'integer', 'min:0'],
            'width_mm' => ['nullable', 'integer', 'min:0'],
            'height_mm' => ['nullable', 'integer', 'min:0'],
            'shipping_class' => ['nullable', 'string', 'max:64'],
            'is_virtual' => ['boolean'],
            'is_downloadable' => ['boolean'],
            'is_featured' => ['boolean'],
            'purchase_note' => ['nullable', 'string'],
            'external_url' => ['nullable', 'string', 'max:500'],
            'button_text' => ['nullable', 'string', 'max:64'],
            'menu_order' => ['nullable', 'integer'],
            'fabric' => ['nullable', 'string', 'max:120'],
            'fit' => ['nullable', 'string', 'max:120'],
            'care' => ['nullable', 'string', 'max:255'],
            'custom_attributes' => ['nullable', 'array'],
            'custom_attributes.*.name' => ['nullable', 'string', 'max:100'],
            'custom_attributes.*.values' => ['nullable', 'string', 'max:500'],
            'custom_attributes.*.visible' => ['nullable', 'boolean'],
            'custom_attributes.*.used_for_variations' => ['nullable', 'boolean'],
            'featured_media_id' => ['nullable', 'integer', 'exists:media,id'],
            'gallery_ids' => ['array'],
            'gallery_ids.*' => ['integer', 'exists:media,id'],
            'category_ids' => ['array'],
            'category_ids.*' => ['integer', 'exists:categories,id'],
            'tags_text' => ['nullable', 'string'],
            'variants' => ['array'],
        ]);
    }

    private function extractAttributes(array $data): array
    {
        $manageStock = (bool) ($data['manage_stock'] ?? false);
        $stockQty = (int) ($data['stock_quantity'] ?? 0);
        $stockStatus = $data['stock_status'] ?? ($manageStock && $stockQty <= 0 ? 'outofstock' : 'instock');

        return [
            'title' => $data['title'],
            'title_bn' => $data['title_bn'] ?? null,
            'type' => $data['type'],
            'status' => $data['status'],
            'visibility' => $data['visibility'] ?? 'visible',
            'gtin' => $data['gtin'] ?? null,
            'brand_id' => ! empty($data['brand_id']) ? (int) $data['brand_id'] : null,
            'short_description' => $data['short_description'] ?? null,
            'description' => $data['description'] ?? null,
            'regular_price_minor' => Money::toMinor($data['regular_price']),
            'sale_price_minor' => isset($data['sale_price']) && $data['sale_price'] !== '' ? Money::toMinor($data['sale_price']) : null,
            'sale_starts_at' => ! empty($data['sale_starts_at']) ? $data['sale_starts_at'] : null,
            'sale_ends_at' => ! empty($data['sale_ends_at']) ? $data['sale_ends_at'] : null,
            'tax_status' => $data['tax_status'] ?? 'taxable',
            'tax_class' => $data['tax_class'] ?? 'standard',
            'manage_stock' => $manageStock,
            'stock_quantity' => $stockQty,
            'low_stock_threshold' => (int) ($data['low_stock_threshold'] ?? 3),
            'stock_status' => $stockStatus,
            'backorders' => $data['backorders'] ?? 'no',
            'sold_individually' => (bool) ($data['sold_individually'] ?? false),
            'weight_grams' => isset($data['weight_grams']) && $data['weight_grams'] !== '' ? (int) $data['weight_grams'] : null,
            'length_mm' => isset($data['length_mm']) && $data['length_mm'] !== '' ? (int) $data['length_mm'] : null,
            'width_mm' => isset($data['width_mm']) && $data['width_mm'] !== '' ? (int) $data['width_mm'] : null,
            'height_mm' => isset($data['height_mm']) && $data['height_mm'] !== '' ? (int) $data['height_mm'] : null,
            'shipping_class' => $data['shipping_class'] ?? null,
            'is_virtual' => (bool) ($data['is_virtual'] ?? false),
            'is_downloadable' => (bool) ($data['is_downloadable'] ?? false),
            'is_featured' => (bool) ($data['is_featured'] ?? false),
            'purchase_note' => $data['purchase_note'] ?? null,
            'external_url' => $data['external_url'] ?? null,
            'button_text' => $data['button_text'] ?? null,
            'menu_order' => (int) ($data['menu_order'] ?? 0),
            'fabric' => $data['fabric'] ?? null,
            'fit' => $data['fit'] ?? null,
            'care' => $data['care'] ?? null,
            'custom_attributes_json' => collect($data['custom_attributes'] ?? [])
                ->filter(fn ($a) => trim((string) ($a['name'] ?? '')) !== '')
                ->map(fn ($a) => [
                    'name' => trim((string) $a['name']),
                    'values' => trim((string) ($a['values'] ?? '')),
                    'visible' => (bool) ($a['visible'] ?? true),
                    'used_for_variations' => (bool) ($a['used_for_variations'] ?? false),
                ])
                ->values()
                ->all(),
            'featured_media_id' => ! empty($data['featured_media_id']) ? (int) $data['featured_media_id'] : null,
        ];
    }

    private function syncRelations(Product $product, array $data): void
    {
        if (isset($data['category_ids'])) {
            $product->categories()->sync($data['category_ids']);
        }

        if (isset($data['gallery_ids'])) {
            $sync = [];
            foreach (array_values($data['gallery_ids']) as $idx => $mediaId) {
                $sync[(int) $mediaId] = ['sort_order' => $idx];
            }
            $product->gallery()->sync($sync);
        }

        if (array_key_exists('tags_text', $data)) {
            $tagNames = array_filter(array_map('trim', explode(',', (string) ($data['tags_text'] ?? ''))));
            $tagIds = [];
            foreach ($tagNames as $name) {
                $slug = Str::slug($name);
                if ($slug === '') {
                    continue;
                }
                $tag = Tag::query()->firstOrCreate(['slug' => $slug], ['name' => $name]);
                $tagIds[] = $tag->id;
            }
            $product->tags()->sync($tagIds);
        }

        if ($data['type'] === 'variable' && isset($data['variants'])) {
            $keepIds = [];
            foreach ($data['variants'] as $idx => $v) {
                $qty = (int) ($v['stock_quantity'] ?? 0);
                $payload = [
                    'product_id' => $product->id,
                    'sku' => ! empty($v['sku']) ? $v['sku'] : $product->sku.'-'.strtoupper(Str::random(4)),
                    'title' => $v['title'] ?? ('Option '.($idx + 1)),
                    'regular_price_minor' => isset($v['regular_price']) && $v['regular_price'] !== '' ? Money::toMinor($v['regular_price']) : $product->regular_price_minor,
                    'sale_price_minor' => isset($v['sale_price']) && $v['sale_price'] !== '' ? Money::toMinor($v['sale_price']) : null,
                    'manage_stock' => (bool) ($v['manage_stock'] ?? true),
                    'stock_quantity' => $qty,
                    'stock_status' => $v['stock_status'] ?? ($qty > 0 ? 'instock' : 'outofstock'),
                    'weight_grams' => isset($v['weight_grams']) && $v['weight_grams'] !== '' ? (int) $v['weight_grams'] : null,
                    'media_id' => ! empty($v['media_id']) ? (int) $v['media_id'] : null,
                    'is_active' => (bool) ($v['is_active'] ?? true),
                    'sort_order' => $idx,
                ];

                if (! empty($v['id'])) {
                    $variant = ProductVariant::query()->where('product_id', $product->id)->find($v['id']);
                    if ($variant) {
                        $variant->update($payload);
                        $keepIds[] = $variant->id;
                        continue;
                    }
                }
                $created = ProductVariant::query()->create($payload);
                $keepIds[] = $created->id;
            }

            ProductVariant::query()->where('product_id', $product->id)->whereNotIn('id', $keepIds)->delete();
        }
    }
}
