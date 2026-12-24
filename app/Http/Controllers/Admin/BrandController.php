<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Brand;
use App\Models\Media;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class BrandController extends Controller
{
    public function index(): Response
    {
        $brands = Brand::query()
            ->with('logo')
            ->withCount('products')
            ->orderBy('name')
            ->get()
            ->map(fn (Brand $b) => [
                'id' => $b->id,
                'name' => $b->name,
                'slug' => $b->slug,
                'description' => $b->description ?? '',
                'logo_id' => $b->logo_id,
                'logo_url' => $b->logo?->url,
                'is_active' => (bool) $b->is_active,
                'products_count' => $b->products_count,
                'url' => '/brand/'.$b->slug,
            ]);

        $mediaList = Media::query()
            ->latest('id')
            ->take(80)
            ->get()
            ->map(fn (Media $m) => [
                'id' => $m->id,
                'url' => $m->url,
                'filename' => $m->filename,
            ]);

        return Inertia::render('Admin/Products/Brands', [
            'brands' => $brands,
            'mediaList' => $mediaList,
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'slug' => ['nullable', 'string', 'max:140'],
            'description' => ['nullable', 'string', 'max:2000'],
            'logo_id' => ['nullable', 'integer', 'exists:media,id'],
            'logo_file' => ['nullable', 'image', 'max:4096'],
            'is_active' => ['nullable', 'boolean'],
        ]);

        $slug = Str::slug($data['slug'] ?: $data['name']) ?: 'brand-'.Str::lower(Str::random(4));
        if (Brand::query()->where('slug', $slug)->exists()) {
            $slug .= '-'.Str::lower(Str::random(3));
        }

        $logoId = ! empty($data['logo_id']) ? (int) $data['logo_id'] : null;
        if ($request->hasFile('logo_file')) {
            $logoId = $this->uploadLogo($request, $data['name']);
        }

        Brand::query()->create([
            'name' => $data['name'],
            'slug' => $slug,
            'description' => $data['description'] ?? null,
            'logo_id' => $logoId,
            'is_active' => (bool) ($data['is_active'] ?? true),
        ]);

        return back()->with('success', "Brand created! URL: /brand/{$slug}");
    }

    public function update(Request $request, Brand $brand): RedirectResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'slug' => ['nullable', 'string', 'max:140'],
            'description' => ['nullable', 'string', 'max:2000'],
            'logo_id' => ['nullable', 'integer', 'exists:media,id'],
            'logo_file' => ['nullable', 'image', 'max:4096'],
            'remove_logo' => ['nullable', 'boolean'],
            'is_active' => ['nullable', 'boolean'],
        ]);

        $slug = Str::slug($data['slug'] ?: $data['name']) ?: $brand->slug;
        if ($slug !== $brand->slug && Brand::query()->where('slug', $slug)->where('id', '!=', $brand->id)->exists()) {
            $slug .= '-'.Str::lower(Str::random(3));
        }

        $logoId = ! empty($data['logo_id']) ? (int) $data['logo_id'] : $brand->logo_id;
        if (! empty($data['remove_logo'])) {
            $logoId = null;
        }
        if ($request->hasFile('logo_file')) {
            $logoId = $this->uploadLogo($request, $data['name']);
        }

        $brand->update([
            'name' => $data['name'],
            'slug' => $slug,
            'description' => $data['description'] ?? null,
            'logo_id' => $logoId,
            'is_active' => (bool) ($data['is_active'] ?? true),
        ]);

        return back()->with('success', 'Brand updated.');
    }

    public function destroy(Brand $brand): RedirectResponse
    {
        $brand->delete();

        return back()->with('success', 'Brand deleted.');
    }

    private function uploadLogo(Request $request, string $brandName): int
    {
        $file = $request->file('logo_file');
        $ext = strtolower($file->getClientOriginalExtension() ?: 'png');
        $safeBase = Str::slug(pathinfo($file->getClientOriginalName(), PATHINFO_FILENAME)) ?: 'brand-logo';
        $filename = $safeBase.'-'.Str::lower(Str::random(6)).'.'.$ext;

        $dir = public_path('images/brands');
        if (! is_dir($dir)) {
            mkdir($dir, 0755, true);
        }

        $sizeBytes = $file->getSize() ?: 0;
        $mimeType = $file->getMimeType() ?: 'image/'.$ext;
        $file->move($dir, $filename);

        $media = Media::query()->create([
            'disk' => 'public',
            'path' => '/images/brands/'.$filename,
            'filename' => $filename,
            'mime_type' => $mimeType,
            'size_bytes' => $sizeBytes,
            'alt_text' => $brandName.' logo',
            'uploaded_by' => $request->user()?->id,
        ]);

        return $media->id;
    }
}
