<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Attribute;
use App\Models\Brand;
use App\Models\Category;
use App\Models\Media;
use App\Models\Product;
use App\Models\ProductVariant;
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
        $query = Product::query()
            ->with(['featuredMedia', 'categories:id,name', 'variants:id,product_id,stock_quantity,manage_stock']);

        if ($status = $request->query('status')) {
            $query->where('status', $status);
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
            'filters' => [
                'status' => (string) $request->query('status', ''),
                'q' => (string) $request->query('q', ''),
            ],
            'counts' => [
                'all' => Product::query()->count(),
                'published' => Product::query()->where('status', 'published')->count(),
                'draft' => Product::query()->where('status', 'draft')->count(),
            ],
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('Admin/Products/Edit', [
            'product' => null,
            'categories' => Category::query()->orderBy('sort_order')->get(['id', 'name']),
            'brands' => Brand::query()->orderBy('name')->get(['id', 'name']),
            'attributes' => Attribute::query()->with('terms')->orderBy('sort_order')->get(),
            'mediaList' => Media::query()->latest()->take(24)->get(),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'title_bn' => ['nullable', 'string', 'max:255'],
            'slug' => ['nullable', 'string', 'max:255'],
            'type' => ['required', 'in:simple,variable,grouped,external'],
            'status' => ['required', 'in:draft,pending,private,published'],
            'sku' => ['nullable', 'string', 'max:100', 'unique:products,sku'],
            'short_description' => ['nullable', 'string'],
            'description' => ['nullable', 'string'],
            'regular_price' => ['required', 'numeric', 'min:0'],
            'sale_price' => ['nullable', 'numeric', 'min:0'],
            'manage_stock' => ['boolean'],
            'stock_quantity' => ['nullable', 'integer', 'min:0'],
            'fabric' => ['nullable', 'string', 'max:120'],
            'fit' => ['nullable', 'string', 'max:120'],
            'care' => ['nullable', 'string', 'max:255'],
            'is_featured' => ['boolean'],
            'category_ids' => ['array'],
            'category_ids.*' => ['integer', 'exists:categories,id'],
            'featured_media_id' => ['nullable', 'integer', 'exists:media,id'],
            'variants' => ['array'],
        ]);

        $slug = Str::slug($data['slug'] ?: $data['title']);
        if (Product::query()->where('slug', $slug)->exists()) {
            $slug .= '-'.Str::lower(Str::random(4));
        }

        $product = Product::query()->create([
            'title' => $data['title'],
            'title_bn' => $data['title_bn'] ?? null,
            'slug' => $slug,
            'type' => $data['type'],
            'status' => $data['status'],
            'sku' => $data['sku'] ?: 'AUL-'.strtoupper(Str::random(6)),
            'short_description' => $data['short_description'] ?? null,
            'description' => $data['description'] ?? null,
            'regular_price_minor' => Money::toMinor($data['regular_price']),
            'sale_price_minor' => isset($data['sale_price']) && $data['sale_price'] !== '' ? Money::toMinor($data['sale_price']) : null,
            'manage_stock' => (bool) ($data['manage_stock'] ?? false),
            'stock_quantity' => (int) ($data['stock_quantity'] ?? 0),
            'stock_status' => (! empty($data['manage_stock']) && (int) ($data['stock_quantity'] ?? 0) <= 0) ? 'outofstock' : 'instock',
            'fabric' => $data['fabric'] ?? null,
            'fit' => $data['fit'] ?? null,
            'care' => $data['care'] ?? null,
            'is_featured' => (bool) ($data['is_featured'] ?? false),
            'featured_media_id' => $data['featured_media_id'] ?? null,
            'published_at' => $data['status'] === 'published' ? now() : null,
            'created_by' => $request->user()?->id,
        ]);

        if (! empty($data['category_ids'])) {
            $product->categories()->sync($data['category_ids']);
        }

        if ($data['type'] === 'variable' && ! empty($data['variants'])) {
            foreach ($data['variants'] as $idx => $v) {
                $qty = (int) ($v['stock_quantity'] ?? 0);
                ProductVariant::query()->create([
                    'product_id' => $product->id,
                    'sku' => $v['sku'] ?: $product->sku.'-'.($idx + 1),
                    'title' => $v['title'] ?? ('Option '.($idx + 1)),
                    'regular_price_minor' => isset($v['regular_price']) ? Money::toMinor($v['regular_price']) : $product->regular_price_minor,
                    'sale_price_minor' => isset($v['sale_price']) && $v['sale_price'] !== '' ? Money::toMinor($v['sale_price']) : null,
                    'manage_stock' => true,
                    'stock_quantity' => $qty,
                    'stock_status' => $qty > 0 ? 'instock' : 'outofstock',
                    'is_active' => true,
                    'sort_order' => $idx,
                ]);
            }
        }

        return redirect()->route('admin.products.edit', $product->id)->with('success', 'Product created.');
    }

    public function edit(Product $product): Response
    {
        $product->load(['categories:id,name', 'variants', 'featuredMedia']);

        return Inertia::render('Admin/Products/Edit', [
            'product' => [
                'id' => $product->id,
                'title' => $product->title,
                'title_bn' => $product->title_bn,
                'slug' => $product->slug,
                'type' => $product->type,
                'status' => $product->status,
                'sku' => $product->sku,
                'short_description' => $product->short_description,
                'description' => $product->description,
                'regular_price' => number_format($product->regular_price_minor / 100, 2, '.', ''),
                'sale_price' => $product->sale_price_minor !== null ? number_format($product->sale_price_minor / 100, 2, '.', '') : '',
                'manage_stock' => $product->manage_stock,
                'stock_quantity' => $product->stock_quantity,
                'fabric' => $product->fabric,
                'fit' => $product->fit,
                'care' => $product->care,
                'is_featured' => $product->is_featured,
                'featured_media_id' => $product->featured_media_id,
                'category_ids' => $product->categories->pluck('id')->all(),
                'variants' => $product->variants->map(fn (ProductVariant $v) => [
                    'id' => $v->id,
                    'sku' => $v->sku,
                    'title' => $v->title,
                    'regular_price' => $v->regular_price_minor !== null ? number_format($v->regular_price_minor / 100, 2, '.', '') : '',
                    'sale_price' => $v->sale_price_minor !== null ? number_format($v->sale_price_minor / 100, 2, '.', '') : '',
                    'stock_quantity' => $v->stock_quantity,
                    'stock_status' => $v->stock_status,
                    'is_active' => $v->is_active,
                ]),
            ],
            'categories' => Category::query()->orderBy('sort_order')->get(['id', 'name']),
            'brands' => Brand::query()->orderBy('name')->get(['id', 'name']),
            'attributes' => Attribute::query()->with('terms')->orderBy('sort_order')->get(),
            'mediaList' => Media::query()->latest()->take(24)->get(),
        ]);
    }

    public function update(Request $request, Product $product): RedirectResponse
    {
        $data = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'title_bn' => ['nullable', 'string', 'max:255'],
            'slug' => ['nullable', 'string', 'max:255'],
            'type' => ['required', 'in:simple,variable,grouped,external'],
            'status' => ['required', 'in:draft,pending,private,published'],
            'sku' => ['nullable', 'string', 'max:100', 'unique:products,sku,'.$product->id],
            'short_description' => ['nullable', 'string'],
            'description' => ['nullable', 'string'],
            'regular_price' => ['required', 'numeric', 'min:0'],
            'sale_price' => ['nullable', 'numeric', 'min:0'],
            'manage_stock' => ['boolean'],
            'stock_quantity' => ['nullable', 'integer', 'min:0'],
            'fabric' => ['nullable', 'string', 'max:120'],
            'fit' => ['nullable', 'string', 'max:120'],
            'care' => ['nullable', 'string', 'max:255'],
            'is_featured' => ['boolean'],
            'category_ids' => ['array'],
            'featured_media_id' => ['nullable', 'integer', 'exists:media,id'],
            'variants' => ['array'],
        ]);

        $product->update([
            'title' => $data['title'],
            'title_bn' => $data['title_bn'] ?? null,
            'slug' => $data['slug'] ? Str::slug($data['slug']) : $product->slug,
            'type' => $data['type'],
            'status' => $data['status'],
            'sku' => $data['sku'] ?: $product->sku,
            'short_description' => $data['short_description'] ?? null,
            'description' => $data['description'] ?? null,
            'regular_price_minor' => Money::toMinor($data['regular_price']),
            'sale_price_minor' => isset($data['sale_price']) && $data['sale_price'] !== '' ? Money::toMinor($data['sale_price']) : null,
            'manage_stock' => (bool) ($data['manage_stock'] ?? false),
            'stock_quantity' => (int) ($data['stock_quantity'] ?? 0),
            'stock_status' => (! empty($data['manage_stock']) && (int) ($data['stock_quantity'] ?? 0) <= 0) ? 'outofstock' : 'instock',
            'fabric' => $data['fabric'] ?? null,
            'fit' => $data['fit'] ?? null,
            'care' => $data['care'] ?? null,
            'is_featured' => (bool) ($data['is_featured'] ?? false),
            'featured_media_id' => $data['featured_media_id'] ?? $product->featured_media_id,
            'published_at' => $data['status'] === 'published' && ! $product->published_at ? now() : $product->published_at,
        ]);

        if (isset($data['category_ids'])) {
            $product->categories()->sync($data['category_ids']);
        }

        if (! empty($data['variants'])) {
            foreach ($data['variants'] as $idx => $v) {
                if (! empty($v['id'])) {
                    $variant = ProductVariant::query()->where('product_id', $product->id)->find($v['id']);
                    if ($variant) {
                        $qty = (int) ($v['stock_quantity'] ?? $variant->stock_quantity);
                        $variant->update([
                            'sku' => $v['sku'] ?: $variant->sku,
                            'title' => $v['title'] ?? $variant->title,
                            'regular_price_minor' => isset($v['regular_price']) && $v['regular_price'] !== '' ? Money::toMinor($v['regular_price']) : null,
                            'sale_price_minor' => isset($v['sale_price']) && $v['sale_price'] !== '' ? Money::toMinor($v['sale_price']) : null,
                            'stock_quantity' => $qty,
                            'stock_status' => $qty > 0 ? 'instock' : 'outofstock',
                            'is_active' => (bool) ($v['is_active'] ?? true),
                        ]);
                    }
                } else {
                    $qty = (int) ($v['stock_quantity'] ?? 0);
                    ProductVariant::query()->create([
                        'product_id' => $product->id,
                        'sku' => $v['sku'] ?: $product->sku.'-'.strtoupper(Str::random(4)),
                        'title' => $v['title'] ?? ('Option '.($idx + 1)),
                        'regular_price_minor' => isset($v['regular_price']) && $v['regular_price'] !== '' ? Money::toMinor($v['regular_price']) : $product->regular_price_minor,
                        'sale_price_minor' => isset($v['sale_price']) && $v['sale_price'] !== '' ? Money::toMinor($v['sale_price']) : null,
                        'manage_stock' => true,
                        'stock_quantity' => $qty,
                        'stock_status' => $qty > 0 ? 'instock' : 'outofstock',
                        'is_active' => true,
                        'sort_order' => $idx,
                    ]);
                }
            }
        }

        return back()->with('success', 'Product updated.');
    }

    public function destroy(Product $product): RedirectResponse
    {
        $product->delete();

        return redirect()->route('admin.products.index')->with('success', 'Product moved to Trash.');
    }
}
