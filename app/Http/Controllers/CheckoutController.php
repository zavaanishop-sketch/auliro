<?php

namespace App\Http\Controllers;

use App\Models\Order;
use App\Models\Setting;
use App\Services\CartService;
use App\Services\OrderService;
use App\Services\PricingService;
use App\Support\BangladeshRegions;
use App\Support\Money;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use RuntimeException;

class CheckoutController extends Controller
{
    public function __construct(
        private readonly CartService $cartService,
        private readonly PricingService $pricingService,
        private readonly OrderService $orderService,
    ) {}

    public function index(Request $request): Response|RedirectResponse
    {
        $mode = $request->query('mode') === 'buy_now' ? 'buy_now' : 'cart';
        $cart = $this->cartService->getOrCreateCart($request, $mode);

        $summary = $this->pricingService->calculateCart(
            $cart,
            $request->query('district', 'Dhaka'),
            null,
            $request->user()?->email,
            $request->user()?->phone,
            $request->user()?->id,
        );

        if (empty($summary['lines'])) {
            return redirect()->route('collection.all')->with('notice', 'Your bag is empty.');
        }

        $paymentMethods = [];
        if (Setting::getValue('payments', 'cod_enabled', true)) {
            $paymentMethods[] = ['id' => 'cod', 'label' => 'Cash on Delivery (COD)', 'hint' => 'Pay in cash when your order arrives'];
        }
        if (Setting::getValue('payments', 'bank_transfer_enabled', true)) {
            $paymentMethods[] = ['id' => 'bank_transfer', 'label' => 'Direct Bank Transfer', 'hint' => 'Order held until transfer reference is verified'];
        }
        if (! app()->isProduction() && Setting::getValue('payments', 'bkash_sandbox_enabled', true)) {
            $paymentMethods[] = ['id' => 'bkash_sandbox', 'label' => 'bKash (Sandbox)', 'hint' => 'Local simulation only — disabled in production'];
        }

        return Inertia::render('Storefront/Checkout', [
            'mode' => $mode,
            'cart' => $summary,
            'districts' => BangladeshRegions::districts(),
            'areasByDistrict' => BangladeshRegions::areasByDistrict(),
            'paymentMethods' => $paymentMethods,
            'prefill' => [
                'name' => $request->user()?->name ?? '',
                'phone' => $request->user()?->phone ?? '',
                'email' => $request->user()?->email ?? '',
            ],
        ]);
    }

    public function quote(Request $request): JsonResponse
    {
        $mode = $request->query('mode') === 'buy_now' ? 'buy_now' : 'cart';
        $cart = $this->cartService->getOrCreateCart($request, $mode);

        $summary = $this->pricingService->calculateCart(
            $cart,
            (string) $request->query('district', 'Dhaka'),
            $request->query('coupon_code'),
            $request->user()?->email,
            $request->user()?->phone,
            $request->user()?->id,
        );

        return response()->json($summary);
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'mode' => ['nullable', 'in:cart,buy_now'],
            'name' => ['required', 'string', 'max:120'],
            'phone' => ['required', 'string', 'max:32'],
            'email' => ['nullable', 'email', 'max:255'],
            'district' => ['required', 'string', 'max:80'],
            'area' => ['required', 'string', 'max:100'],
            'address' => ['required', 'string', 'max:500'],
            'note' => ['nullable', 'string', 'max:500'],
            'payment_method' => ['required', 'in:cod,bank_transfer,bkash_sandbox'],
            'coupon_code' => ['nullable', 'string', 'max:64'],
            'idempotency_key' => ['nullable', 'string', 'max:120'],
        ]);

        $mode = ($data['mode'] ?? 'cart') === 'buy_now' ? 'buy_now' : 'cart';
        $cart = $this->cartService->getOrCreateCart($request, $mode);

        try {
            $order = $this->orderService->placeOrder(
                $cart,
                $data,
                $data['idempotency_key'] ?? null,
                $request->user()?->id,
            );

            return redirect()->route('checkout.confirmation', [
                'orderNumber' => $order->order_number,
                'token' => $order->tracking_token,
            ]);
        } catch (RuntimeException $e) {
            return back()->withInput()->with('error', $e->getMessage());
        }
    }

    public function confirmation(Request $request, string $orderNumber): Response
    {
        $token = (string) $request->query('token', '');
        $order = Order::query()
            ->with('items')
            ->where('order_number', $orderNumber)
            ->when($token !== '', fn ($q) => $q->where('tracking_token', $token))
            ->firstOrFail();

        if ($token === '' && (! $request->user() || $order->user_id !== $request->user()->id)) {
            abort(403, 'Unauthorized order confirmation view.');
        }

        return Inertia::render('Storefront/OrderConfirmation', [
            'order' => [
                'order_number' => $order->order_number,
                'status' => $order->status,
                'payment_status' => $order->payment_status,
                'payment_method_title' => $order->payment_method_title,
                'shipping_method_title' => $order->shipping_method_title,
                'subtotal_formatted' => Money::format((int) $order->subtotal_minor),
                'discount_formatted' => Money::format((int) $order->discount_minor),
                'shipping_formatted' => Money::format((int) $order->shipping_minor),
                'tax_formatted' => Money::format((int) $order->tax_minor),
                'total_formatted' => Money::format((int) $order->total_minor),
                'customer_name' => $order->customer_name,
                'customer_phone' => $order->customer_phone,
                'district' => $order->district,
                'area' => $order->area,
                'shipping_address' => $order->shipping_address,
                'tracking_url' => route('track-order', [
                    'order_number' => $order->order_number,
                    'token' => $order->tracking_token,
                ]),
                'items' => $order->items->map(fn ($i) => [
                    'title' => $i->title,
                    'variant_label' => $i->variant_label,
                    'quantity' => $i->quantity,
                    'total_formatted' => Money::format((int) $i->total_minor),
                ]),
            ],
        ]);
    }
}
