<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Coupon;
use App\Models\HomeSection;
use App\Models\InventoryMovement;
use App\Models\Order;
use App\Models\Setting;
use App\Models\ShippingZone;
use App\Models\User;
use App\Support\Money;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class StoreAdminController extends Controller
{
    public function coupons(): Response
    {
        return Inertia::render('Admin/Coupons', [
            'coupons' => Coupon::query()->latest()->get()->map(fn (Coupon $c) => [
                'id' => $c->id,
                'code' => $c->code,
                'type' => $c->type,
                'value_label' => $c->type === 'percent' ? ($c->percent_bps / 100).'%' : Money::format((int) $c->amount_minor),
                'min_spend_formatted' => $c->min_spend_minor ? Money::format((int) $c->min_spend_minor) : '—',
                'usage_count' => $c->usage_count,
                'usage_limit' => $c->usage_limit,
                'is_active' => $c->is_active,
            ]),
        ]);
    }

    public function storeCoupon(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'code' => ['required', 'string', 'max:64', 'unique:coupons,code'],
            'type' => ['required', 'in:percent,fixed_cart,fixed_product'],
            'value' => ['required', 'numeric', 'min:0.01'],
            'min_spend' => ['nullable', 'numeric', 'min:0'],
            'description' => ['nullable', 'string', 'max:255'],
        ]);

        Coupon::query()->create([
            'code' => strtoupper(trim($data['code'])),
            'type' => $data['type'],
            'percent_bps' => $data['type'] === 'percent' ? (int) round($data['value'] * 100) : 0,
            'amount_minor' => $data['type'] !== 'percent' ? Money::toMinor($data['value']) : 0,
            'min_spend_minor' => isset($data['min_spend']) && $data['min_spend'] !== '' ? Money::toMinor($data['min_spend']) : null,
            'description' => $data['description'] ?? null,
            'is_active' => true,
        ]);

        return back()->with('success', 'Coupon created.');
    }

    public function settings(): Response
    {
        $rows = Setting::query()->get();
        $grouped = [];
        foreach ($rows as $r) {
            $grouped[$r->group][$r->key] = $r->type === 'bool' ? filter_var($r->value, FILTER_VALIDATE_BOOLEAN) : $r->value;
        }

        return Inertia::render('Admin/Settings', [
            'settings' => $grouped,
            'zones' => ShippingZone::query()->with('methods')->orderBy('priority')->get(),
        ]);
    }

    public function updateSettings(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'store.name' => ['required', 'string', 'max:120'],
            'store.tagline' => ['nullable', 'string', 'max:255'],
            'store.phone' => ['nullable', 'string', 'max:64'],
            'store.email' => ['nullable', 'email', 'max:255'],
            'store.announcement_text' => ['nullable', 'string', 'max:255'],
            'store.announcement_active' => ['boolean'],
            'payments.cod_enabled' => ['boolean'],
            'payments.bank_transfer_enabled' => ['boolean'],
            'payments.bkash_sandbox_enabled' => ['boolean'],
        ]);

        foreach (['name', 'tagline', 'phone', 'email', 'announcement_text'] as $key) {
            Setting::setValue('store', $key, (string) ($data['store'][$key] ?? ''), 'string', $request->user()?->id);
        }
        Setting::setValue('store', 'announcement_active', (bool) ($data['store']['announcement_active'] ?? false), 'bool', $request->user()?->id);
        Setting::setValue('payments', 'cod_enabled', (bool) ($data['payments']['cod_enabled'] ?? false), 'bool', $request->user()?->id);
        Setting::setValue('payments', 'bank_transfer_enabled', (bool) ($data['payments']['bank_transfer_enabled'] ?? false), 'bool', $request->user()?->id);
        Setting::setValue('payments', 'bkash_sandbox_enabled', (bool) ($data['payments']['bkash_sandbox_enabled'] ?? false), 'bool', $request->user()?->id);

        return back()->with('success', 'Settings saved.');
    }

    public function analytics(): Response
    {
        $validOrders = Order::query()->whereNotIn('status', ['cancelled', 'failed']);
        $gross = (int) (clone $validOrders)->sum('subtotal_minor');
        $discounts = (int) (clone $validOrders)->sum('discount_minor');
        $shipping = (int) (clone $validOrders)->sum('shipping_minor');
        $refunded = (int) (clone $validOrders)->sum('refunded_minor');
        $net = max(0, $gross - $discounts - $refunded);
        $count = (int) (clone $validOrders)->count();
        $codCollected = (int) Order::query()->where('payment_method', 'cod')->sum('paid_minor');
        $codPending = (int) Order::query()->where('payment_method', 'cod')->where('payment_status', 'unpaid')->whereNotIn('status', ['cancelled', 'failed', 'refunded'])->sum('total_minor');

        return Inertia::render('Admin/Analytics', [
            'metrics' => [
                'gross_sales' => Money::format($gross),
                'discounts' => Money::format($discounts),
                'refunds' => Money::format($refunded),
                'net_sales' => Money::format($net),
                'shipping' => Money::format($shipping),
                'total_sales' => Money::format(max(0, $gross - $discounts + $shipping - $refunded)),
                'orders_count' => $count,
                'aov' => Money::format($count > 0 ? intdiv($gross - $discounts, $count) : 0),
                'cod_collected' => Money::format($codCollected),
                'cod_receivables' => Money::format($codPending),
            ],
        ]);
    }

    public function homepage(): Response
    {
        return Inertia::render('Admin/Homepage', [
            'sections' => HomeSection::query()->orderBy('sort_order')->get(),
        ]);
    }

    public function updateHomepage(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'sections' => ['required', 'array'],
            'sections.*.id' => ['required', 'integer', 'exists:home_sections,id'],
            'sections.*.title' => ['nullable', 'string', 'max:255'],
            'sections.*.subtitle' => ['nullable', 'string', 'max:500'],
            'sections.*.is_active' => ['boolean'],
            'sections.*.sort_order' => ['integer'],
        ]);

        foreach ($data['sections'] as $s) {
            HomeSection::query()->whereKey($s['id'])->update([
                'title' => $s['title'] ?? null,
                'subtitle' => $s['subtitle'] ?? null,
                'is_active' => (bool) ($s['is_active'] ?? true),
                'sort_order' => (int) ($s['sort_order'] ?? 0),
            ]);
        }

        return back()->with('success', 'Homepage layout updated.');
    }

    public function inventory(): Response
    {
        $movements = InventoryMovement::query()
            ->with(['product:id,title', 'variant:id,sku,title', 'actor:id,name'])
            ->latest('created_at')
            ->take(50)
            ->get()
            ->map(fn (InventoryMovement $m) => [
                'id' => $m->id,
                'product' => $m->product?->title,
                'sku' => $m->variant?->sku,
                'type' => $m->type,
                'quantity_delta' => $m->quantity_delta,
                'balance_after' => $m->balance_after,
                'reason' => $m->reason,
                'actor' => $m->actor?->name ?? 'System',
                'created_at' => $m->created_at ? \Carbon\Carbon::parse($m->created_at)->timezone('Asia/Dhaka')->format('d M Y, h:i A') : '',
            ]);

        return Inertia::render('Admin/Inventory', [
            'movements' => $movements,
        ]);
    }

    public function customers(): Response
    {
        $customers = User::query()
            ->withCount('orders')
            ->withSum('orders as total_spent_minor', 'total_minor')
            ->latest()
            ->paginate(20)
            ->through(fn (User $u) => [
                'id' => $u->id,
                'name' => $u->name,
                'email' => $u->email,
                'phone' => $u->phone,
                'orders_count' => $u->orders_count,
                'total_spent_formatted' => Money::format((int) ($u->total_spent_minor ?? 0)),
                'roles' => $u->roleSlugs(),
            ]);

        return Inertia::render('Admin/Customers', [
            'customers' => $customers,
        ]);
    }
}
