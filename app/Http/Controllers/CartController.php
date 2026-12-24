<?php

namespace App\Http\Controllers;

use App\Services\CartService;
use App\Services\PricingService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use RuntimeException;

class CartController extends Controller
{
    public function __construct(
        private readonly CartService $cartService,
        private readonly PricingService $pricingService,
    ) {}

    public function index(Request $request): Response
    {
        $cart = $this->cartService->getOrCreateCart($request, 'cart');
        $summary = $this->pricingService->calculateCart(
            $cart,
            $request->query('district'),
            null,
            $request->user()?->email,
            $request->user()?->phone,
            $request->user()?->id,
        );

        return Inertia::render('Storefront/Cart', [
            'cart' => $summary,
        ]);
    }

    public function add(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'product_id' => ['required', 'integer', 'exists:products,id'],
            'variant_id' => ['nullable', 'integer', 'exists:product_variants,id'],
            'quantity' => ['nullable', 'integer', 'min:1', 'max:99'],
            'buy_now' => ['nullable', 'boolean'],
        ]);

        try {
            if (! empty($data['buy_now'])) {
                $this->cartService->setBuyNowItem(
                    $request,
                    (int) $data['product_id'],
                    $data['variant_id'] ?? null,
                    (int) ($data['quantity'] ?? 1),
                );

                return redirect()->route('checkout.index', ['mode' => 'buy_now']);
            }

            $cart = $this->cartService->getOrCreateCart($request, 'cart');
            $this->cartService->addItem(
                $cart,
                (int) $data['product_id'],
                $data['variant_id'] ?? null,
                (int) ($data['quantity'] ?? 1),
            );

            return back()->with('success', 'Added to your bag.')->with('open_cart', true);
        } catch (RuntimeException $e) {
            return back()->with('error', $e->getMessage());
        }
    }

    public function update(Request $request, int $itemId): RedirectResponse
    {
        $data = $request->validate([
            'quantity' => ['required', 'integer', 'min:0', 'max:99'],
        ]);

        $cart = $this->cartService->getOrCreateCart($request, 'cart');
        $item = $cart->items()->findOrFail($itemId);

        if ($data['quantity'] <= 0) {
            $item->delete();

            return back()->with('success', 'Item removed from bag.');
        }

        $item->quantity = $data['quantity'];
        $item->save();

        return back()->with('success', 'Bag updated.');
    }

    public function remove(Request $request, int $itemId): RedirectResponse
    {
        $cart = $this->cartService->getOrCreateCart($request, 'cart');
        $cart->items()->whereKey($itemId)->delete();

        return back()->with('success', 'Item removed from bag.');
    }

    public function applyCoupon(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'code' => ['required', 'string', 'max:64'],
        ]);

        $cart = $this->cartService->getOrCreateCart($request, 'cart');
        $summary = $this->pricingService->calculateCart(
            $cart,
            null,
            $data['code'],
            $request->user()?->email,
            $request->user()?->phone,
            $request->user()?->id,
        );

        if ($summary['coupon_error']) {
            return back()->with('error', $summary['coupon_error']);
        }

        $cart->coupon_code = strtoupper(trim($data['code']));
        $cart->save();

        return back()->with('success', "Coupon {$cart->coupon_code} applied.");
    }

    public function removeCoupon(Request $request): RedirectResponse
    {
        $cart = $this->cartService->getOrCreateCart($request, 'cart');
        $cart->coupon_code = null;
        $cart->save();

        return back()->with('success', 'Coupon removed.');
    }
}
