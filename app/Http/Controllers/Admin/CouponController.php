<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Models\Coupon;
use App\Models\Product;
use App\Support\Money;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class CouponController extends Controller
{
    public function index(Request $request): Response
    {
        $query = Coupon::query();

        $status = (string) $request->query('status', '');
        if ($status === 'active') {
            $query->where('is_active', true);
        } elseif ($status === 'inactive') {
            $query->where('is_active', false);
        }

        if ($search = trim((string) $request->query('q', ''))) {
            $query->where(function ($q) use ($search) {
                $q->where('code', 'like', "%{$search}%")
                    ->orWhere('description', 'like', "%{$search}%");
            });
        }

        $coupons = $query->latest()->paginate(20)->withQueryString()->through(fn (Coupon $c) => [
            'id' => $c->id,
            'code' => $c->code,
            'description' => $c->description ?? '',
            'type' => $c->type,
            'type_label' => match ($c->type) {
                'percent' => 'Percentage discount',
                'fixed_cart' => 'Fixed cart discount',
                'fixed_product' => 'Fixed product discount',
                default => $c->type,
            },
            'value_label' => $c->type === 'percent' ? ($c->percent_bps / 100).'%' : Money::format((int) $c->amount_minor),
            'min_spend_formatted' => $c->min_spend_minor ? Money::format((int) $c->min_spend_minor) : '—',
            'free_shipping' => (bool) $c->free_shipping,
            'usage_count' => (int) $c->usage_count,
            'usage_limit' => $c->usage_limit,
            'expires_at' => $c->expires_at?->timezone('Asia/Dhaka')->format('d M Y') ?? '—',
            'is_active' => (bool) $c->is_active,
        ]);

        return Inertia::render('Admin/Coupons/Index', [
            'coupons' => $coupons,
            'filters' => [
                'status' => $status,
                'q' => (string) $request->query('q', ''),
            ],
            'counts' => [
                'all' => Coupon::query()->count(),
                'active' => Coupon::query()->where('is_active', true)->count(),
                'inactive' => Coupon::query()->where('is_active', false)->count(),
            ],
        ]);
    }

    private function editorProps(?Coupon $coupon = null): array
    {
        return [
            'coupon' => $coupon ? [
                'id' => $coupon->id,
                'code' => $coupon->code,
                'description' => $coupon->description ?? '',
                'type' => $coupon->type,
                'value' => $coupon->type === 'percent'
                    ? (string) ($coupon->percent_bps / 100)
                    : number_format($coupon->amount_minor / 100, 2, '.', ''),
                'min_spend' => $coupon->min_spend_minor !== null ? number_format($coupon->min_spend_minor / 100, 2, '.', '') : '',
                'max_spend' => $coupon->max_spend_minor !== null ? number_format($coupon->max_spend_minor / 100, 2, '.', '') : '',
                'individual_use' => (bool) $coupon->individual_use,
                'exclude_sale_items' => (bool) $coupon->exclude_sale_items,
                'free_shipping' => (bool) $coupon->free_shipping,
                'usage_limit' => $coupon->usage_limit ?? '',
                'usage_limit_per_user' => $coupon->usage_limit_per_user ?? '',
                'product_ids' => $coupon->product_ids_json ?? [],
                'excluded_product_ids' => $coupon->excluded_product_ids_json ?? [],
                'category_ids' => $coupon->category_ids_json ?? [],
                'excluded_category_ids' => $coupon->excluded_category_ids_json ?? [],
                'email_restrictions' => implode(', ', $coupon->email_restrictions_json ?? []),
                'starts_at' => $coupon->starts_at?->format('Y-m-d\TH:i') ?? '',
                'expires_at' => $coupon->expires_at?->format('Y-m-d\TH:i') ?? '',
                'is_active' => (bool) $coupon->is_active,
            ] : null,
            'products' => Product::query()->published()->orderBy('title')->get(['id', 'title']),
            'categories' => Category::query()->orderBy('name')->get(['id', 'name']),
        ];
    }

    public function create(): Response
    {
        return Inertia::render('Admin/Coupons/Edit', $this->editorProps(null));
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $this->validateCoupon($request);
        $coupon = Coupon::query()->create($this->extractAttributes($data));

        return redirect()->route('admin.coupons.edit', $coupon->id)->with('success', 'Coupon published.');
    }

    public function edit(Coupon $coupon): Response
    {
        return Inertia::render('Admin/Coupons/Edit', $this->editorProps($coupon));
    }

    public function update(Request $request, Coupon $coupon): RedirectResponse
    {
        $data = $this->validateCoupon($request, $coupon->id);
        $coupon->update($this->extractAttributes($data));

        return back()->with('success', 'Coupon updated.');
    }

    public function bulk(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'action' => ['required', 'in:activate,deactivate,delete'],
            'ids' => ['required', 'array', 'min:1'],
            'ids.*' => ['integer'],
        ]);

        match ($data['action']) {
            'activate' => Coupon::query()->whereIn('id', $data['ids'])->update(['is_active' => true]),
            'deactivate' => Coupon::query()->whereIn('id', $data['ids'])->update(['is_active' => false]),
            'delete' => Coupon::query()->whereIn('id', $data['ids'])->delete(),
        };

        return back()->with('success', 'Bulk action applied to '.count($data['ids']).' coupon(s).');
    }

    public function destroy(Coupon $coupon): RedirectResponse
    {
        $coupon->delete();

        return redirect()->route('admin.coupons.index')->with('success', 'Coupon deleted.');
    }

    private function validateCoupon(Request $request, ?int $ignoreId = null): array
    {
        $uniqueRule = $ignoreId ? 'unique:coupons,code,'.$ignoreId : 'unique:coupons,code';

        return $request->validate([
            'code' => ['required', 'string', 'max:64', $uniqueRule],
            'description' => ['nullable', 'string', 'max:500'],
            'type' => ['required', 'in:percent,fixed_cart,fixed_product'],
            'value' => ['required', 'numeric', 'min:0'],
            'min_spend' => ['nullable', 'numeric', 'min:0'],
            'max_spend' => ['nullable', 'numeric', 'min:0'],
            'individual_use' => ['boolean'],
            'exclude_sale_items' => ['boolean'],
            'free_shipping' => ['boolean'],
            'usage_limit' => ['nullable', 'integer', 'min:1'],
            'usage_limit_per_user' => ['nullable', 'integer', 'min:1'],
            'product_ids' => ['array'],
            'excluded_product_ids' => ['array'],
            'category_ids' => ['array'],
            'excluded_category_ids' => ['array'],
            'email_restrictions' => ['nullable', 'string'],
            'starts_at' => ['nullable', 'date'],
            'expires_at' => ['nullable', 'date'],
            'is_active' => ['boolean'],
        ]);
    }

    private function extractAttributes(array $data): array
    {
        $emails = array_values(array_filter(array_map('trim', explode(',', (string) ($data['email_restrictions'] ?? '')))));

        return [
            'code' => strtoupper(trim($data['code'])),
            'description' => $data['description'] ?? null,
            'type' => $data['type'],
            'percent_bps' => $data['type'] === 'percent' ? (int) round($data['value'] * 100) : 0,
            'amount_minor' => $data['type'] !== 'percent' ? Money::toMinor($data['value']) : 0,
            'min_spend_minor' => isset($data['min_spend']) && $data['min_spend'] !== '' ? Money::toMinor($data['min_spend']) : null,
            'max_spend_minor' => isset($data['max_spend']) && $data['max_spend'] !== '' ? Money::toMinor($data['max_spend']) : null,
            'individual_use' => (bool) ($data['individual_use'] ?? false),
            'exclude_sale_items' => (bool) ($data['exclude_sale_items'] ?? false),
            'free_shipping' => (bool) ($data['free_shipping'] ?? false),
            'usage_limit' => ! empty($data['usage_limit']) ? (int) $data['usage_limit'] : null,
            'usage_limit_per_user' => ! empty($data['usage_limit_per_user']) ? (int) $data['usage_limit_per_user'] : null,
            'product_ids_json' => array_map('intval', $data['product_ids'] ?? []),
            'excluded_product_ids_json' => array_map('intval', $data['excluded_product_ids'] ?? []),
            'category_ids_json' => array_map('intval', $data['category_ids'] ?? []),
            'excluded_category_ids_json' => array_map('intval', $data['excluded_category_ids'] ?? []),
            'email_restrictions_json' => $emails,
            'starts_at' => ! empty($data['starts_at']) ? $data['starts_at'] : null,
            'expires_at' => ! empty($data['expires_at']) ? $data['expires_at'] : null,
            'is_active' => (bool) ($data['is_active'] ?? true),
        ];
    }
}
