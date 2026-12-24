<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Attribute;
use App\Models\AttributeTerm;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class AttributeController extends Controller
{
    public function index(): Response
    {
        $attributes = Attribute::query()
            ->with('terms')
            ->orderBy('sort_order')
            ->orderBy('name')
            ->get()
            ->map(fn (Attribute $a) => [
                'id' => $a->id,
                'name' => $a->name,
                'slug' => $a->slug,
                'type' => $a->type,
                'terms' => $a->terms->map(fn (AttributeTerm $t) => [
                    'id' => $t->id,
                    'name' => $t->name,
                    'slug' => $t->slug,
                    'swatch_value' => $t->swatch_value,
                ])->values()->all(),
            ]);

        return Inertia::render('Admin/Products/Attributes', [
            'attributes' => $attributes,
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:80'],
            'slug' => ['nullable', 'string', 'max:100'],
            'type' => ['required', 'in:button,color,select'],
        ]);

        $slug = Str::slug($data['slug'] ?: $data['name']) ?: 'attr-'.Str::lower(Str::random(4));
        if (Attribute::query()->where('slug', $slug)->exists()) {
            $slug .= '-'.Str::lower(Str::random(3));
        }

        Attribute::query()->create([
            'name' => $data['name'],
            'slug' => $slug,
            'type' => $data['type'],
        ]);

        return back()->with('success', "Attribute \"{$data['name']}\" created.");
    }

    public function update(Request $request, Attribute $attribute): RedirectResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:80'],
            'slug' => ['nullable', 'string', 'max:100'],
            'type' => ['required', 'in:button,color,select'],
        ]);

        $slug = Str::slug($data['slug'] ?: $data['name']) ?: $attribute->slug;
        if ($slug !== $attribute->slug && Attribute::query()->where('slug', $slug)->where('id', '!=', $attribute->id)->exists()) {
            $slug .= '-'.Str::lower(Str::random(3));
        }

        $attribute->update([
            'name' => $data['name'],
            'slug' => $slug,
            'type' => $data['type'],
        ]);

        return back()->with('success', "Attribute \"{$data['name']}\" updated.");
    }

    public function destroy(Attribute $attribute): RedirectResponse
    {
        $attribute->delete();

        return back()->with('success', 'Attribute deleted.');
    }

    public function storeTerm(Request $request, Attribute $attribute): RedirectResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:80'],
            'slug' => ['nullable', 'string', 'max:100'],
            'swatch_value' => ['nullable', 'string', 'max:32'],
        ]);

        $slug = Str::slug($data['slug'] ?: $data['name']) ?: 'term-'.Str::lower(Str::random(4));
        AttributeTerm::query()->updateOrCreate(
            ['attribute_id' => $attribute->id, 'slug' => $slug],
            [
                'name' => $data['name'],
                'swatch_value' => $attribute->type === 'color' ? ($data['swatch_value'] ?: '#141716') : null,
            ]
        );

        return back()->with('success', "Term \"{$data['name']}\" added to {$attribute->name}.");
    }

    public function updateTerm(Request $request, Attribute $attribute, AttributeTerm $term): RedirectResponse
    {
        if ($term->attribute_id !== $attribute->id) {
            abort(404);
        }

        $data = $request->validate([
            'name' => ['required', 'string', 'max:80'],
            'slug' => ['nullable', 'string', 'max:100'],
            'swatch_value' => ['nullable', 'string', 'max:32'],
        ]);

        $slug = Str::slug($data['slug'] ?: $data['name']) ?: $term->slug;
        if ($slug !== $term->slug && AttributeTerm::query()->where('attribute_id', $attribute->id)->where('slug', $slug)->where('id', '!=', $term->id)->exists()) {
            $slug .= '-'.Str::lower(Str::random(3));
        }

        $term->update([
            'name' => $data['name'],
            'slug' => $slug,
            'swatch_value' => $attribute->type === 'color' ? ($data['swatch_value'] ?: '#141716') : $term->swatch_value,
        ]);

        return back()->with('success', "Term \"{$data['name']}\" updated.");
    }

    public function destroyTerm(Attribute $attribute, AttributeTerm $term): RedirectResponse
    {
        if ($term->attribute_id !== $attribute->id) {
            abort(404);
        }
        $term->delete();

        return back()->with('success', 'Term removed.');
    }
}
