<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Models\FreeShippingRule;
use App\Models\Product;
use App\Models\ShippingMethod;
use App\Models\ShippingZone;
use App\Support\BangladeshRegions;
use App\Support\Money;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ShippingController extends Controller
{
    public function index(): Response
    {
        $zones = ShippingZone::query()
            ->with('methods')
            ->orderBy('priority')
            ->get()
            ->map(fn (ShippingZone $z) => [
                'id' => $z->id,
                'name' => $z->name,
                'region_type' => $z->region_type,
                'districts' => $z->districts_json ?? [],
                'priority' => $z->priority,
                'is_active' => $z->is_active,
                'methods' => $z->methods->map(fn (ShippingMethod $m) => [
                    'id' => $m->id,
                    'type' => $m->type,
                    'title' => $m->title,
                    'cost' => number_format($m->cost_minor / 100, 2, '.', ''),
                    'cost_formatted' => Money::format((int) $m->cost_minor),
                    'per_kg' => number_format($m->per_kg_minor / 100, 2, '.', ''),
                    'per_kg_formatted' => Money::format((int) $m->per_kg_minor),
                    'base_weight_grams' => $m->base_weight_grams ?: 1000,
                    'free_shipping_min' => $m->free_shipping_min_minor !== null ? number_format($m->free_shipping_min_minor / 100, 2, '.', '') : '',
                    'free_shipping_min_formatted' => $m->free_shipping_min_minor !== null ? Money::format((int) $m->free_shipping_min_minor) : '—',
                    'cod_enabled' => $m->cod_enabled,
                    'is_active' => $m->is_active,
                ]),
            ]);

        return Inertia::render('Admin/Ecommerce/Shipping', [
            'zones' => $zones,
            'availableDistricts' => BangladeshRegions::districts(),
        ]);
    }

    public function storeZone(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'region_type' => ['required', 'in:dhaka_city,dhaka_suburbs,outside_dhaka,fallback'],
            'districts' => ['nullable', 'string'],
            'priority' => ['nullable', 'integer', 'min:1', 'max:999'],
            'method_type' => ['required', 'in:flat_rate,per_kg'],
            'method_title' => ['required', 'string', 'max:120'],
            'cost' => ['required', 'numeric', 'min:0'],
            'per_kg' => ['nullable', 'numeric', 'min:0'],
            'base_weight_grams' => ['nullable', 'integer', 'min:100'],
            'free_shipping_min' => ['nullable', 'numeric', 'min:0'],
        ]);

        $districts = $data['districts']
            ? array_values(array_filter(array_map('trim', explode(',', $data['districts']))))
            : [];

        $zone = ShippingZone::query()->create([
            'name' => $data['name'],
            'region_type' => $data['region_type'],
            'districts_json' => $districts,
            'priority' => (int) ($data['priority'] ?? 10),
            'is_active' => true,
        ]);

        ShippingMethod::query()->create([
            'zone_id' => $zone->id,
            'type' => $data['method_type'],
            'title' => $data['method_title'],
            'cost_minor' => Money::toMinor($data['cost']),
            'per_kg_minor' => $data['method_type'] === 'per_kg' ? Money::toMinor($data['per_kg'] ?? 0) : 0,
            'base_weight_grams' => (int) ($data['base_weight_grams'] ?? 1000),
            'free_shipping_min_minor' => isset($data['free_shipping_min']) && $data['free_shipping_min'] !== '' ? Money::toMinor($data['free_shipping_min']) : null,
            'cod_enabled' => true,
            'is_active' => true,
        ]);

        return back()->with('success', "Shipping zone \"{$zone->name}\" created.");
    }

    public function updateMethod(Request $request, ShippingMethod $method): RedirectResponse
    {
        $data = $request->validate([
            'type' => ['required', 'in:flat_rate,per_kg'],
            'title' => ['required', 'string', 'max:120'],
            'cost' => ['required', 'numeric', 'min:0'],
            'per_kg' => ['nullable', 'numeric', 'min:0'],
            'base_weight_grams' => ['nullable', 'integer', 'min:100'],
            'free_shipping_min' => ['nullable', 'numeric', 'min:0'],
        ]);

        $method->update([
            'type' => $data['type'],
            'title' => $data['title'],
            'cost_minor' => Money::toMinor($data['cost']),
            'per_kg_minor' => $data['type'] === 'per_kg' ? Money::toMinor($data['per_kg'] ?? 0) : 0,
            'base_weight_grams' => (int) ($data['base_weight_grams'] ?? 1000),
            'free_shipping_min_minor' => isset($data['free_shipping_min']) && $data['free_shipping_min'] !== '' ? Money::toMinor($data['free_shipping_min']) : null,
        ]);

        return back()->with('success', 'Shipping rate updated.');
    }

    public function destroyZone(ShippingZone $zone): RedirectResponse
    {
        $zone->delete();

        return back()->with('success', 'Shipping zone removed.');
    }

    public function freeShipping(): Response
    {
        $products = Product::query()->published()->orderBy('title')->get(['id', 'title', 'sku'])->keyBy('id');
        $categories = Category::query()->orderBy('name')->get(['id', 'name', 'slug'])->keyBy('id');

        $rules = FreeShippingRule::query()->latest()->get()->map(fn (FreeShippingRule $r) => [
            'id' => $r->id,
            'scope' => $r->scope,
            'target_id' => $r->target_id,
            'target_name' => $r->scope === 'product'
                ? ($products->get($r->target_id)?->title ?? "Deleted Product #{$r->target_id}")
                : ($categories->get($r->target_id)?->name ?? "Deleted Category #{$r->target_id}"),
            'note' => $r->note ?? '',
            'is_active' => $r->is_active,
        ]);

        return Inertia::render('Admin/Ecommerce/FreeShipping', [
            'rules' => $rules,
            'products' => $products->values(),
            'categories' => $categories->values(),
        ]);
    }

    public function storeFreeShipping(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'scope' => ['required', 'in:product,category'],
            'target_id' => ['required', 'integer'],
            'note' => ['nullable', 'string', 'max:255'],
        ]);

        FreeShippingRule::query()->updateOrCreate(
            ['scope' => $data['scope'], 'target_id' => (int) $data['target_id']],
            ['note' => $data['note'] ?? null, 'is_active' => true]
        );

        return back()->with('success', 'Free shipping rule saved.');
    }

    public function destroyFreeShipping(FreeShippingRule $rule): RedirectResponse
    {
        $rule->delete();

        return back()->with('success', 'Free shipping rule removed.');
    }
}
