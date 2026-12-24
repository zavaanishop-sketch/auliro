<?php

namespace App\Services;

use App\Models\Cart;
use App\Models\CartItem;
use App\Models\Product;
use App\Models\ProductVariant;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use RuntimeException;

class CartService
{
    public const CART_SESSION_KEY = 'auliro_cart_token';
    public const BUY_NOW_SESSION_KEY = 'auliro_buy_now_token';

    public function getOrCreateCart(Request $request, string $intent = 'cart'): Cart
    {
        $sessionKey = $intent === 'buy_now' ? self::BUY_NOW_SESSION_KEY : self::CART_SESSION_KEY;
        $token = $request->session()->get($sessionKey);

        if ($token) {
            $cart = Cart::query()->where('token', $token)->where('intent', $intent)->first();
            if ($cart) {
                return $cart;
            }
        }

        $token = Str::random(40);
        $cart = Cart::query()->create([
            'token' => $token,
            'user_id' => $request->user()?->id,
            'intent' => $intent,
            'expires_at' => now()->addDays(14),
        ]);

        $request->session()->put($sessionKey, $token);

        return $cart;
    }

    public function addItem(Cart $cart, int $productId, ?int $variantId, int $quantity): CartItem
    {
        $quantity = max(1, min(99, $quantity));
        $product = Product::query()->published()->findOrFail($productId);

        $variant = null;
        if ($product->type === 'variable') {
            if (! $variantId) {
                throw new RuntimeException('Please select a size and color before adding to bag.');
            }
            $variant = ProductVariant::query()
                ->where('product_id', $product->id)
                ->where('is_active', true)
                ->findOrFail($variantId);

            if (! $variant->isPurchasable()) {
                throw new RuntimeException('The selected variation is currently out of stock.');
            }
            if ($variant->manage_stock && $variant->backorders === 'no' && $quantity > $variant->stock_quantity) {
                throw new RuntimeException("Only {$variant->stock_quantity} left in stock for this variation.");
            }
        } else {
            if (! $product->isPurchasable()) {
                throw new RuntimeException('This product is currently out of stock.');
            }
            if ($product->manage_stock && $product->backorders === 'no' && $quantity > $product->stock_quantity) {
                throw new RuntimeException("Only {$product->stock_quantity} left in stock.");
            }
        }

        $unitPrice = $variant ? $variant->activePriceMinor($product) : $product->activePriceMinor();

        $item = CartItem::query()
            ->where('cart_id', $cart->id)
            ->where('product_id', $product->id)
            ->where('variant_id', $variant?->id)
            ->first();

        if ($item) {
            $newQty = $product->sold_individually ? 1 : $item->quantity + $quantity;
            if ($variant && $variant->manage_stock && $variant->backorders === 'no' && $newQty > $variant->stock_quantity) {
                throw new RuntimeException("Only {$variant->stock_quantity} available in stock.");
            }
            $item->quantity = $newQty;
            $item->unit_price_minor_snapshot = $unitPrice;
            $item->save();

            return $item;
        }

        return CartItem::query()->create([
            'cart_id' => $cart->id,
            'product_id' => $product->id,
            'variant_id' => $variant?->id,
            'quantity' => $product->sold_individually ? 1 : $quantity,
            'unit_price_minor_snapshot' => $unitPrice,
        ]);
    }

    public function setBuyNowItem(Request $request, int $productId, ?int $variantId, int $quantity): Cart
    {
        $cart = $this->getOrCreateCart($request, 'buy_now');
        $cart->items()->delete();
        $cart->coupon_code = null;
        $cart->save();
        $this->addItem($cart, $productId, $variantId, $quantity);

        return $cart;
    }

    public function itemCount(Request $request): int
    {
        $token = $request->session()->get(self::CART_SESSION_KEY);
        if (! $token) {
            return 0;
        }
        $cart = Cart::query()->where('token', $token)->where('intent', 'cart')->first();
        if (! $cart) {
            return 0;
        }

        return (int) $cart->items()->sum('quantity');
    }
}
