<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Media;
use App\Models\Page;
use App\Models\Product;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class PageController extends Controller
{
    private function authorizePages(Request $request): void
    {
        $user = $request->user();
        if (! $user || (! $user->hasPermission('content.manage') && ! $user->hasPermission('appearance.manage'))) {
            abort(403, 'You do not have permission to manage pages.');
        }
    }

    private function ensureFrontPage(): Page
    {
        $existing = Page::query()->where('template', 'front_page')->orWhere('slug', 'home')->first();
        if ($existing) {
            if ($existing->template !== 'front_page') {
                $existing->update(['template' => 'front_page']);
            }

            return $existing;
        }

        $sampleImg = Media::query()->where('mime_type', 'not like', '%svg%')->latest('id')->value('path') ?? '';

        return Page::query()->create([
            'title' => 'Home',
            'slug' => 'home',
            'template' => 'front_page',
            'status' => 'draft', // Starts as draft so current luxury Home stays active until user clicks Publish!
            'content' => 'Storefront Front Page — click Edit with Builder to customize visually.',
            'builder_json' => [
                [
                    'id' => 'home-hero',
                    'type' => 'hero',
                    'content' => [
                        'eyebrow' => 'Auliro Atelier · Autumn–Festive Collection',
                        'heading' => 'Timeless Elegance, Crafted for Today',
                        'subheading' => 'Heritage textiles, delicate embroidery, and effortless silhouettes tailored in small batches.',
                        'button_text' => 'Discover the Collection',
                        'button_url' => '/shop',
                        'image_url' => $sampleImg,
                    ],
                    'style' => ['bg_color' => '#0E1211', 'text_color' => '#FFFFFF', 'accent_color' => '#0B5D43', 'align' => 'center', 'overlay' => 0.45],
                    'advanced' => ['padding_y' => 96, 'max_width' => 1280],
                ],
                [
                    'id' => 'home-new',
                    'type' => 'products',
                    'content' => ['heading' => 'New Arrivals', 'limit' => 8],
                    'style' => ['bg_color' => '#FBFBF9', 'text_color' => '#141716'],
                    'advanced' => ['padding_y' => 56, 'max_width' => 1360],
                ],
                [
                    'id' => 'home-features',
                    'type' => 'features',
                    'content' => [
                        'items' => [
                            ['title' => 'Cash on Delivery', 'text' => 'Available nationwide across Bangladesh.'],
                            ['title' => 'Fast Dhaka Delivery', 'text' => '৳80 flat rate · 1–2 working days.'],
                            ['title' => '7-Day Size Exchange', 'text' => 'Easy exchange for unworn pieces.'],
                        ],
                    ],
                    'style' => ['bg_color' => '#FFFFFF', 'text_color' => '#141716'],
                    'advanced' => ['padding_y' => 44, 'max_width' => 1280],
                ],
            ],
            'published_at' => null,
        ]);
    }

    public function index(Request $request): Response
    {
        $this->authorizePages($request);
        $this->ensureFrontPage();

        $query = Page::query()->orderByRaw("CASE WHEN template = 'front_page' THEN 0 ELSE 1 END")->latest('updated_at');

        if ($status = $request->query('status')) {
            $query->where('status', $status);
        }
        if ($search = trim((string) $request->query('q', ''))) {
            $query->where(function ($q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                    ->orWhere('slug', 'like', "%{$search}%");
            });
        }

        $pages = $query->paginate(20)->withQueryString()->through(fn (Page $p) => [
            'id' => $p->id,
            'title' => $p->title,
            'slug' => $p->slug,
            'status' => $p->status,
            'template' => $p->template,
            'is_front_page' => $p->template === 'front_page' || $p->slug === 'home',
            'view_url' => ($p->template === 'front_page' || $p->slug === 'home') ? '/' : '/pages/'.$p->slug,
            'has_builder' => ! empty($p->builder_json),
            'blocks_count' => is_array($p->builder_json) ? count($p->builder_json) : 0,
            'updated_at' => $p->updated_at?->timezone('Asia/Dhaka')->format('d M Y, h:i A'),
        ]);

        return Inertia::render('Admin/Pages/Index', [
            'pages' => $pages,
            'filters' => [
                'status' => (string) $request->query('status', ''),
                'q' => (string) $request->query('q', ''),
            ],
            'counts' => [
                'all' => Page::query()->count(),
                'published' => Page::query()->where('status', 'published')->count(),
                'draft' => Page::query()->where('status', 'draft')->count(),
            ],
        ]);
    }

    public function create(Request $request): Response
    {
        $this->authorizePages($request);

        return Inertia::render('Admin/Pages/Create');
    }

    public function store(Request $request): RedirectResponse
    {
        $this->authorizePages($request);

        $data = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'slug' => ['nullable', 'string', 'max:255'],
            'status' => ['required', 'in:draft,published'],
            'content' => ['nullable', 'string'],
            'seo_title' => ['nullable', 'string', 'max:255'],
            'seo_description' => ['nullable', 'string', 'max:320'],
            'open_builder' => ['nullable', 'boolean'],
        ]);

        $slug = Str::slug($data['slug'] ?: $data['title']) ?: 'page-'.Str::lower(Str::random(5));
        if (Page::withTrashed()->where('slug', $slug)->exists()) {
            $slug .= '-'.Str::lower(Str::random(4));
        }

        $page = Page::query()->create([
            'title' => $data['title'],
            'slug' => $slug,
            'status' => $data['status'],
            'content' => $data['content'] ?? null,
            'builder_json' => [
                [
                    'id' => 'blk-'.Str::lower(Str::random(6)),
                    'type' => 'hero',
                    'content' => [
                        'eyebrow' => 'Auliro Atelier',
                        'heading' => $data['title'],
                        'subheading' => 'Crafted with quiet luxury and effortless detail. Edit or drag new blocks from the left panel.',
                        'button_text' => 'Shop Collection',
                        'button_url' => '/shop',
                        'image_url' => '',
                    ],
                    'style' => [
                        'bg_color' => '#0E1211',
                        'text_color' => '#FFFFFF',
                        'accent_color' => '#C89F48',
                        'align' => 'center',
                        'overlay' => 0.45,
                    ],
                    'advanced' => ['padding_y' => 72, 'max_width' => 1280],
                ],
            ],
            'seo_title' => $data['seo_title'] ?? null,
            'seo_description' => $data['seo_description'] ?? null,
            'published_at' => $data['status'] === 'published' ? now() : null,
            'created_by' => $request->user()?->id,
        ]);

        if (! empty($data['open_builder'])) {
            return redirect()->route('admin.pages.builder', $page->id)->with('success', 'Page created! Design it below with the drag-and-drop builder.');
        }

        return redirect()->route('admin.pages.index')->with('success', 'Page created.');
    }

    public function builder(Request $request, Page $page): Response
    {
        $this->authorizePages($request);

        $mediaList = Media::query()->latest('id')->take(60)->get()->map(fn (Media $m) => [
            'id' => $m->id,
            'url' => $m->url,
            'filename' => $m->filename,
            'alt_text' => $m->alt_text ?? '',
        ]);

        $sampleProducts = Product::query()
            ->published()
            ->with(['featuredMedia', 'variants.attributeTerms.attribute', 'variants.media'])
            ->latest('published_at')
            ->take(8)
            ->get()
            ->map(fn (Product $p) => $p->toCardArray())
            ->all();

        return Inertia::render('Admin/Pages/Builder', [
            'page' => [
                'id' => $page->id,
                'title' => $page->title,
                'slug' => $page->slug,
                'status' => $page->status,
                'content' => $page->content ?? '',
                'builder_json' => is_array($page->builder_json) ? $page->builder_json : [],
                'seo_title' => $page->seo_title ?? '',
                'seo_description' => $page->seo_description ?? '',
            ],
            'mediaList' => $mediaList,
            'sampleProducts' => $sampleProducts,
        ]);
    }

    public function updateBuilder(Request $request, Page $page): RedirectResponse
    {
        $this->authorizePages($request);

        $data = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'slug' => ['nullable', 'string', 'max:255'],
            'status' => ['required', 'in:draft,published'],
            'builder_json' => ['nullable', 'array'],
            'seo_title' => ['nullable', 'string', 'max:255'],
            'seo_description' => ['nullable', 'string', 'max:320'],
        ]);

        $slug = $data['slug'] ? Str::slug($data['slug']) : $page->slug;
        if ($slug !== $page->slug && Page::withTrashed()->where('slug', $slug)->where('id', '!=', $page->id)->exists()) {
            $slug .= '-'.Str::lower(Str::random(4));
        }

        $page->update([
            'title' => $data['title'],
            'slug' => $slug,
            'status' => $data['status'],
            'builder_json' => $data['builder_json'] ?? [],
            'seo_title' => $data['seo_title'] ?? null,
            'seo_description' => $data['seo_description'] ?? null,
            'published_at' => $data['status'] === 'published' && ! $page->published_at ? now() : $page->published_at,
        ]);

        return back()->with('success', $data['status'] === 'published' ? 'Page saved & published live!' : 'Draft saved.');
    }

    public function duplicate(Request $request, Page $page): RedirectResponse
    {
        $this->authorizePages($request);

        $copy = $page->replicate();
        $copy->title = $page->title.' (Copy)';
        $copy->slug = $page->slug.'-copy-'.Str::lower(Str::random(4));
        $copy->status = 'draft';
        $copy->published_at = null;
        $copy->save();

        return redirect()->route('admin.pages.index')->with('success', 'Page duplicated as draft.');
    }

    public function destroy(Request $request, Page $page): RedirectResponse
    {
        $this->authorizePages($request);
        $page->delete();

        return redirect()->route('admin.pages.index')->with('success', 'Page moved to Trash.');
    }
}
