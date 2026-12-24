<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Category;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class CategoryController extends Controller
{
    public function index(): Response
    {
        $all = Category::query()
            ->with('parent:id,name')
            ->withCount('products')
            ->orderBy('sort_order')
            ->orderBy('name')
            ->get()
            ->map(fn (Category $c) => [
                'id' => $c->id,
                'parent_id' => $c->parent_id,
                'parent_name' => $c->parent?->name,
                'name' => $c->name,
                'name_bn' => $c->name_bn ?? '',
                'slug' => $c->slug,
                'description' => $c->description ?? '',
                'is_active' => $c->is_active,
                'products_count' => $c->products_count,
                'url' => '/product-category/'.$c->slug,
            ]);

        return Inertia::render('Admin/Products/Categories', [
            'categories' => $all,
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'slug' => ['nullable', 'string', 'max:140'],
            'parent_id' => ['nullable', 'integer', 'exists:categories,id'],
            'description' => ['nullable', 'string', 'max:1000'],
            'is_active' => ['nullable', 'boolean'],
        ]);

        $slug = Str::slug($data['slug'] ?: $data['name']) ?: 'category-'.Str::lower(Str::random(4));
        if (Category::query()->where('slug', $slug)->exists()) {
            $slug .= '-'.Str::lower(Str::random(3));
        }

        Category::query()->create([
            'name' => $data['name'],
            'slug' => $slug,
            'parent_id' => ! empty($data['parent_id']) ? (int) $data['parent_id'] : null,
            'description' => $data['description'] ?? null,
            'is_active' => (bool) ($data['is_active'] ?? true),
        ]);

        return back()->with('success', "Category created! URL: /product-category/{$slug}");
    }

    public function update(Request $request, Category $category): RedirectResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'slug' => ['nullable', 'string', 'max:140'],
            'parent_id' => ['nullable', 'integer', 'exists:categories,id'],
            'description' => ['nullable', 'string', 'max:1000'],
            'is_active' => ['nullable', 'boolean'],
        ]);

        $parentId = ! empty($data['parent_id']) ? (int) $data['parent_id'] : null;
        if ($parentId === $category->id) {
            $parentId = null;
        }

        $slug = Str::slug($data['slug'] ?: $data['name']) ?: $category->slug;
        if ($slug !== $category->slug && Category::query()->where('slug', $slug)->where('id', '!=', $category->id)->exists()) {
            $slug .= '-'.Str::lower(Str::random(3));
        }

        $category->update([
            'name' => $data['name'],
            'slug' => $slug,
            'parent_id' => $parentId,
            'description' => $data['description'] ?? null,
            'is_active' => (bool) ($data['is_active'] ?? true),
        ]);

        return back()->with('success', 'Category updated.');
    }

    public function destroy(Category $category): RedirectResponse
    {
        Category::query()->where('parent_id', $category->id)->update(['parent_id' => null]);
        $category->delete();

        return back()->with('success', 'Category deleted.');
    }
}
