<?php

namespace App\Http\Controllers;

use App\Models\Brand;
use App\Models\Category;
use App\Models\HomeSection;
use App\Models\Order;
use App\Models\Page;
use App\Models\Product;
use App\Models\Review;
use App\Support\Money;
use App\Support\Phone;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class StorefrontController extends Controller
{
    public function home(): Response
    {
        $frontPage = Page::query()
            ->where('status', 'published')
            ->where(fn ($q) => $q->where('template', 'front_page')->orWhere('slug', 'home'))
            ->first();

        if ($frontPage && is_array($frontPage->builder_json) && count($frontPage->builder_json) > 0) {
            $products = Product::query()
                ->published()
                ->whereNotNull('featured_media_id')
                ->with(['featuredMedia', 'variants.attributeTerms.attribute', 'variants.media'])
                ->latest('published_at')
                ->take(8)
                ->get()
                ->map(fn (Product $p) => $p->toCardArray())
                ->all();

            return Inertia::render('Storefront/Page', [
                'page' => $frontPage,
                'products' => $products,
            ]);
        }

        $sections = HomeSection::query()
            ->where('is_active', true)
            ->orderBy('sort_order')
            ->get()
            ->filter(fn (HomeSection $s) => $s->isVisibleNow())
            ->values();

        $excludedCategorySlugs = ['uncategorized', 'related-product', 'regular', 'new', 'on-sale', 'best-sale', 'flat-20-off', 'stitch'];
        $categories = Category::query()
            ->where('is_active', true)
            ->whereNull('parent_id')
            ->whereNotIn('slug', $excludedCategorySlugs)
            ->withCount(['products' => fn ($q) => $q->where('status', 'published')])
            ->with(['image', 'products' => fn ($q) => $q->where('status', 'published')->whereNotNull('featured_media_id')->with('featuredMedia')->latest('published_at')->take(1)])
            ->orderByDesc('products_count')
            ->take(8)
            ->get()
            ->map(fn (Category $c) => [
                'id' => $c->id,
                'name' => $c->name,
                'name_bn' => $c->name_bn,
                'slug' => $c->slug,
                'products_count' => $c->products_count,
                'image_url' => $c->image?->url ?? $c->products->first()?->featuredMedia?->url,
            ])
            ->filter(fn ($c) => $c['products_count'] > 0)
            ->values()
            ->all();

        $newArrivals = Product::query()
            ->published()
            ->whereNotNull('featured_media_id')
            ->with(['featuredMedia', 'variants.attributeTerms.attribute', 'variants.media'])
            ->latest('published_at')
            ->take(8)
            ->get()
            ->map(fn (Product $p) => $p->toCardArray())
            ->all();

        $featuredProducts = Product::query()
            ->published()
            ->whereNotNull('featured_media_id')
            ->with(['featuredMedia', 'variants.attributeTerms.attribute', 'variants.media'])
            ->orderByDesc('is_featured')
            ->orderByRaw('CASE WHEN sale_price_minor IS NOT NULL AND sale_price_minor < regular_price_minor THEN 0 ELSE 1 END')
            ->latest('published_at')
            ->skip(4)
            ->take(8)
            ->get()
            ->map(fn (Product $p) => $p->toCardArray())
            ->all();

        $heroProducts = collect($newArrivals)->take(3)->values()->all();
        $editorialProduct = collect($featuredProducts)->firstWhere('image_url')
            ?? collect($newArrivals)->skip(1)->first()
            ?? null;

        $reviews = Review::query()
            ->where('status', 'approved')
            ->with('product:id,title,slug')
            ->latest()
            ->take(3)
            ->get(['id', 'product_id', 'author_name', 'rating', 'body', 'is_verified_owner', 'created_at']);

        return Inertia::render('Storefront/Home', [
            'sections' => $sections,
            'categories' => $categories,
            'newArrivals' => $newArrivals,
            'featuredProducts' => $featuredProducts,
            'heroProducts' => $heroProducts,
            'editorialProduct' => $editorialProduct,
            'reviews' => $reviews,
        ]);
    }

    public function collection(Request $request, ?string $slug = null): Response
    {
        $category = null;
        $query = Product::query()
            ->published()
            ->with(['featuredMedia', 'categories:id,name,slug', 'variants.attributeTerms.attribute', 'variants.media']);

        if ($slug) {
            $category = Category::query()->where('slug', $slug)->where('is_active', true)->firstOrFail();
            $query->whereHas('categories', fn ($q) => $q->where('categories.id', $category->id));
        }

        if ($search = trim((string) $request->query('q', ''))) {
            $query->where(function ($q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                    ->orWhere('title_bn', 'like', "%{$search}%")
                    ->orWhere('sku', 'like', "%{$search}%")
                    ->orWhereHas('variants', fn ($vq) => $vq->where('sku', 'like', "%{$search}%"));
            });
        }

        if ($size = $request->query('size')) {
            $query->whereHas('variants.attributeTerms', fn ($q) => $q->where('slug', $size));
        }

        if ($color = $request->query('color')) {
            $query->whereHas('variants.attributeTerms', fn ($q) => $q->where('slug', $color));
        }

        if ($brandSlug = $request->query('brand')) {
            $query->whereHas('brand', fn ($q) => $q->where('slug', $brandSlug));
        }

        if ($request->query('in_stock') === '1') {
            $query->where('stock_status', 'instock');
        }

        $sort = $request->query('sort', 'newest');
        match ($sort) {
            'price_asc' => $query->orderByRaw('COALESCE(sale_price_minor, regular_price_minor) ASC'),
            'price_desc' => $query->orderByRaw('COALESCE(sale_price_minor, regular_price_minor) DESC'),
            default => $query->latest('published_at'),
        };

        $products = $query->paginate(12)->withQueryString()->through(fn (Product $p) => $p->toCardArray());

        return Inertia::render('Storefront/Collection', [
            'category' => $category,
            'products' => $products,
            'filters' => [
                'q' => (string) $request->query('q', ''),
                'size' => (string) $request->query('size', ''),
                'color' => (string) $request->query('color', ''),
                'in_stock' => (string) $request->query('in_stock', ''),
                'sort' => $sort,
            ],
            'categories' => Category::query()->where('is_active', true)->orderBy('sort_order')->get(['id', 'name', 'slug']),
        ]);
    }

    public function searchSuggestions(Request $request): JsonResponse
    {
        $q = trim((string) $request->query('q', ''));
        if (mb_strlen($q) < 2) {
            return response()->json(['items' => []]);
        }

        $items = Product::query()
            ->published()
            ->with('featuredMedia')
            ->where(function ($query) use ($q) {
                $query->where('title', 'like', "%{$q}%")
                    ->orWhere('title_bn', 'like', "%{$q}%")
                    ->orWhere('sku', 'like', "%{$q}%");
            })
            ->take(6)
            ->get()
            ->map(fn (Product $p) => [
                'id' => $p->id,
                'title' => $p->title,
                'slug' => $p->slug,
                'price_formatted' => $p->formattedPrice(),
                'image_url' => $p->featuredMedia?->url,
            ]);

        return response()->json(['items' => $items]);
    }

    public function product(string $slug): Response
    {
        $product = Product::query()
            ->published()
            ->with([
                'featuredMedia',
                'gallery',
                'brand.logo',
                'categories:id,name,slug',
                'categories:id,name,slug',
                'variants.attributeTerms.attribute',
                'variants.media',
                'approvedReviews',
            ])
            ->where('slug', $slug)
            ->firstOrFail();

        $activeVariants = $product->variants->where('is_active', true);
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
            }
        }
        $attributesList = array_values(array_map(function ($a) {
            $a['terms'] = array_values($a['terms']);

            return $a;
        }, $attributes));

        $related = Product::query()
            ->published()
            ->where('id', '!=', $product->id)
            ->with(['featuredMedia', 'variants.attributeTerms.attribute', 'variants.media'])
            ->latest('published_at')
            ->take(4)
            ->get()
            ->map(fn (Product $p) => $p->toCardArray())
            ->all();

        $galleryUrls = [];
        if ($product->featuredMedia?->url) {
            $galleryUrls[$product->featuredMedia->url] = [
                'url' => $product->featuredMedia->url,
                'alt' => $product->featuredMedia->alt_text ?? $product->title,
            ];
        }
        foreach ($product->gallery as $gm) {
            if ($gm->url && ! isset($galleryUrls[$gm->url])) {
                $galleryUrls[$gm->url] = [
                    'url' => $gm->url,
                    'alt' => $gm->alt_text ?? $product->title,
                ];
            }
        }
        foreach ($activeVariants as $v) {
            if ($v->media?->url && ! isset($galleryUrls[$v->media->url])) {
                $galleryUrls[$v->media->url] = [
                    'url' => $v->media->url,
                    'alt' => $v->media->alt_text ?? $product->title,
                ];
            }
        }

        $card = $product->toCardArray();

        return Inertia::render('Storefront/Product', [
            'product' => [
                ...$card,
                'gallery' => array_values($galleryUrls),
                'short_description' => $product->short_description,
                'description' => $product->description,
                'fabric' => $product->fabric,
                'fit' => $product->fit,
                'care' => $product->care,
                'size_guide' => $product->size_guide_json ?? [],
                'custom_attributes' => collect($product->custom_attributes_json ?? [])
                    ->filter(fn ($a) => ! empty($a['visible']) && ! empty($a['name']))
                    ->values()
                    ->all(),
                'brand' => $product->brand ? [
                    'id' => $product->brand->id,
                    'name' => $product->brand->name,
                    'slug' => $product->brand->slug,
                    'description' => $product->brand->description,
                    'logo_url' => $product->brand->logo?->url,
                ] : null,
                'categories' => $product->categories,
                'attributes' => $attributesList,
                'reviews' => $product->approvedReviews,
            ],
            'related' => $related,
        ]);
    }

    public function brand(Request $request, string $slug): Response
    {
        $brand = Brand::query()->with('logo')->where('slug', $slug)->where('is_active', true)->firstOrFail();

        $query = Product::query()
            ->published()
            ->where('brand_id', $brand->id)
            ->with(['featuredMedia', 'categories:id,name,slug', 'variants.attributeTerms.attribute', 'variants.media']);

        $sort = $request->query('sort', 'newest');
        match ($sort) {
            'price_asc' => $query->orderByRaw('COALESCE(sale_price_minor, regular_price_minor) ASC'),
            'price_desc' => $query->orderByRaw('COALESCE(sale_price_minor, regular_price_minor) DESC'),
            default => $query->latest('published_at'),
        };

        $products = $query->paginate(12)->withQueryString()->through(fn (Product $p) => $p->toCardArray());

        return Inertia::render('Storefront/Collection', [
            'category' => [
                'name' => $brand->name,
                'slug' => $brand->slug,
                'description' => $brand->description,
            ],
            'products' => $products,
            'filters' => [
                'q' => (string) $request->query('q', ''),
                'size' => (string) $request->query('size', ''),
                'color' => (string) $request->query('color', ''),
                'in_stock' => (string) $request->query('in_stock', ''),
                'sort' => $sort,
            ],
            'categories' => Category::query()->where('is_active', true)->orderBy('sort_order')->get(['id', 'name', 'slug']),
        ]);
    }

    public function page(string $slug): Response
    {
        $page = Page::query()->where('slug', $slug)->where('status', 'published')->firstOrFail();

        $sampleProducts = Product::query()
            ->published()
            ->whereNotNull('featured_media_id')
            ->with(['featuredMedia', 'variants.attributeTerms.attribute', 'variants.media'])
            ->latest('published_at')
            ->take(8)
            ->get()
            ->map(fn (Product $p) => $p->toCardArray())
            ->all();

        return Inertia::render('Storefront/Page', [
            'page' => $page,
            'products' => $sampleProducts,
        ]);
    }

    public function trackOrder(Request $request): Response
    {
        $orderData = null;
        $error = null;

        $orderNumber = trim((string) $request->query('order_number', ''));
        $phone = trim((string) $request->query('phone', ''));
        $token = trim((string) $request->query('token', ''));

        if ($token && $orderNumber) {
            $order = Order::query()
                ->with(['items', 'events', 'shipments'])
                ->where('order_number', $orderNumber)
                ->where('tracking_token', $token)
                ->first();
            if ($order) {
                $orderData = $this->formatTrackingOrder($order);
            } else {
                $error = 'Tracking link is invalid or expired.';
            }
        } elseif ($orderNumber && $phone) {
            $normalized = Phone::normalizeBangladesh($phone);
            $order = $normalized
                ? Order::query()
                    ->with(['items', 'events', 'shipments'])
                    ->where('order_number', $orderNumber)
                    ->where('customer_phone_normalized', $normalized)
                    ->first()
                : null;
            if ($order) {
                $orderData = $this->formatTrackingOrder($order);
            } else {
                $error = 'No matching order found. Please check your order number and mobile number.';
            }
        }

        return Inertia::render('Storefront/TrackOrder', [
            'order' => $orderData,
            'error' => $error,
            'query' => [
                'order_number' => $orderNumber,
                'phone' => $phone,
            ],
        ]);
    }

    /**
     * @return array<string, mixed>
     */
    private function formatTrackingOrder(Order $order): array
    {
        return [
            'order_number' => $order->order_number,
            'status' => $order->status,
            'payment_status' => $order->payment_status,
            'fulfillment_status' => $order->fulfillment_status,
            'total_formatted' => Money::format((int) $order->total_minor),
            'shipping_formatted' => Money::format((int) $order->shipping_minor),
            'discount_formatted' => Money::format((int) $order->discount_minor),
            'district' => $order->district,
            'area' => $order->area,
            'created_at' => $order->created_at?->timezone('Asia/Dhaka')->format('d M Y, h:i A'),
            'items' => $order->items->map(fn ($i) => [
                'title' => $i->title,
                'variant_label' => $i->variant_label,
                'quantity' => $i->quantity,
                'total_formatted' => Money::format((int) $i->total_minor),
            ]),
            'events' => $order->events->map(fn ($e) => [
                'description' => $e->description,
                'created_at' => $e->created_at?->timezone('Asia/Dhaka')->format('d M Y, h:i A'),
            ]),
            'shipments' => $order->shipments,
        ];
    }
}
