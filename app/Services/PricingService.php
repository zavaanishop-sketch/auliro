<?php

namespace App\Services;

use App\Models\Cart;
use App\Models\CartItem;
use App\Models\Coupon;
use App\Models\CouponRedemption;
use App\Models\FreeShippingRule;
use App\Models\ShippingMethod;
use App\Models\ShippingZone;
use App\Models\TaxRate;
use App\Support\Money;
use App\Support\Phone;

class PricingService
{
    /**
     * Authoritative server-side cart/checkout calculation.
     * Always ignores any client-supplied prices or totals.
     *
     * @return array<string, mixed>
     */
    public function calculateCart(
        Cart $cart,
        ?string $district = null,
        ?string $couponCode = null,
        ?string $customerEmail = null,
        ?string $customerPhone = null,
        ?int $userId = null,
    ): array {
        $cart->loadMissing([
            'items.product.categories',
            'items.product.featuredMedia',
            'items.variant.attributeTerms.attribute',
            'items.variant.media',
        ]);

        $lines = [];
        $subtotalMinor = 0;
        $hasPhysical = false;
        $totalWeightGrams = 0;

        foreach ($cart->items as $item) {
            if (! $item->product) {
                continue;
            }
            $unitPrice = $item->variant
                ? $item->variant->activePriceMinor($item->product)
                : $item->product->activePriceMinor();
            $onSale = $item->variant
                ? $item->variant->activePriceMinor($item->product) < (int) ($item->variant->regular_price_minor ?? $item->product->regular_price_minor)
                : $item->product->isOnSale();
            $lineSubtotal = $unitPrice * $item->quantity;
            $subtotalMinor += $lineSubtotal;

            if (! $item->product->is_virtual) {
                $hasPhysical = true;
                $unitWeight = (int) ($item->variant?->weight_grams ?? $item->product->weight_grams ?? 500);
                $totalWeightGrams += max(100, $unitWeight) * $item->quantity;
            }

            $lines[] = [
                'cart_item_id' => $item->id,
                'product_id' => $item->product_id,
                'variant_id' => $item->variant_id,
                'sku' => $item->variant?->sku ?? $item->product->sku,
                'title' => $item->product->title,
                'slug' => $item->product->slug,
                'variant_label' => $item->variant?->label(),
                'image_url' => $item->variant?->media?->url ?? $item->product->featuredMedia?->url,
                'quantity' => $item->quantity,
                'unit_price_minor' => $unitPrice,
                'subtotal_minor' => $lineSubtotal,
                'discount_minor' => 0,
                'tax_minor' => 0,
                'total_minor' => $lineSubtotal,
                'on_sale' => $onSale,
                'category_ids' => $item->product->categories->pluck('id')->all(),
                'tax_class' => $item->product->tax_class,
                'tax_status' => $item->product->tax_status,
                'in_stock' => $item->variant ? $item->variant->isPurchasable() : $item->product->isPurchasable(),
                'stock_quantity' => $item->variant
                    ? ($item->variant->manage_stock ? $item->variant->stock_quantity : 999)
                    : ($item->product->manage_stock ? $item->product->stock_quantity : 999),
            ];
        }

        // Coupon evaluation
        $appliedCoupon = null;
        $couponError = null;
        $discountMinor = 0;
        $freeShippingByCoupon = false;
        $codeToCheck = $couponCode !== null ? strtoupper(trim($couponCode)) : ($cart->coupon_code ? strtoupper(trim($cart->coupon_code)) : null);

        if ($codeToCheck) {
            [$appliedCoupon, $couponError] = $this->validateCoupon(
                $codeToCheck,
                $subtotalMinor,
                $customerEmail,
                $customerPhone,
                $userId
            );

            if ($appliedCoupon) {
                $eligibleWeights = [];
                foreach ($lines as $idx => $line) {
                    if ($this->isLineEligibleForCoupon($line, $appliedCoupon)) {
                        $eligibleWeights[$idx] = $line['subtotal_minor'];
                    }
                }

                $eligibleSubtotal = array_sum($eligibleWeights);
                if ($eligibleSubtotal > 0) {
                    if ($appliedCoupon->type === 'percent') {
                        $rawDiscount = intdiv($eligibleSubtotal * (int) $appliedCoupon->percent_bps, 10000);
                        $discountMinor = min($eligibleSubtotal, $rawDiscount);
                    } elseif ($appliedCoupon->type === 'fixed_cart') {
                        $discountMinor = min($eligibleSubtotal, (int) $appliedCoupon->amount_minor);
                    } elseif ($appliedCoupon->type === 'fixed_product') {
                        $totalFixed = 0;
                        foreach (array_keys($eligibleWeights) as $idx) {
                            $lineMax = $lines[$idx]['subtotal_minor'];
                            $lineCut = min($lineMax, (int) $appliedCoupon->amount_minor * $lines[$idx]['quantity']);
                            $lines[$idx]['discount_minor'] = $lineCut;
                            $totalFixed += $lineCut;
                        }
                        $discountMinor = min($eligibleSubtotal, $totalFixed);
                    }

                    if ($appliedCoupon->type !== 'fixed_product' && $discountMinor > 0) {
                        $allocations = Money::allocate($discountMinor, $eligibleWeights);
                        foreach ($allocations as $idx => $alloc) {
                            $lines[$idx]['discount_minor'] = $alloc;
                        }
                    }

                    foreach ($lines as &$line) {
                        $line['total_minor'] = max(0, $line['subtotal_minor'] - $line['discount_minor']);
                    }
                    unset($line);
                }

                if ($appliedCoupon->free_shipping) {
                    $freeShippingByCoupon = true;
                }
            }
        }

        // Free shipping product/category rules check
        $freeShippingByRule = false;
        if ($hasPhysical && ! empty($lines)) {
            $freeProductIds = FreeShippingRule::query()->where('is_active', true)->where('scope', 'product')->pluck('target_id')->map(fn ($id) => (int) $id)->all();
            $freeCategoryIds = FreeShippingRule::query()->where('is_active', true)->where('scope', 'category')->pluck('target_id')->map(fn ($id) => (int) $id)->all();

            if (! empty($freeProductIds) || ! empty($freeCategoryIds)) {
                $allEligible = true;
                foreach ($lines as $line) {
                    $matchesProduct = in_array((int) $line['product_id'], $freeProductIds, true);
                    $matchesCategory = ! empty(array_intersect(array_map('intval', $line['category_ids']), $freeCategoryIds));
                    if (! $matchesProduct && ! $matchesCategory) {
                        $allEligible = false;
                        break;
                    }
                }
                $freeShippingByRule = $allEligible;
            }
        }

        // Shipping resolution
        $shippingZone = $this->resolveZone($district);
        $shippingMethod = $shippingZone ? $this->resolveDefaultMethod($shippingZone) : null;
        $shippingMinor = 0;
        $shippingMethodTitle = null;
        $freeShippingThreshold = null;

        if ($hasPhysical && $shippingMethod) {
            $shippingMethodTitle = $shippingMethod->title;
            $freeShippingThreshold = $shippingMethod->free_shipping_min_minor;
            $netMerchandise = max(0, $subtotalMinor - $discountMinor);
            $qualifiesFree = $freeShippingByCoupon
                || $freeShippingByRule
                || ($freeShippingThreshold !== null && $netMerchandise >= $freeShippingThreshold);

            if ($qualifiesFree) {
                $shippingMinor = 0;
            } elseif ($shippingMethod->type === 'per_kg') {
                $kg = max(1, (int) ceil($totalWeightGrams / 1000));
                $baseKg = max(1, (int) ceil(($shippingMethod->base_weight_grams ?: 1000) / 1000));
                $extraKg = max(0, $kg - $baseKg);
                $shippingMinor = (int) $shippingMethod->cost_minor + ($extraKg * (int) $shippingMethod->per_kg_minor);
            } else {
                $shippingMinor = (int) $shippingMethod->cost_minor;
            }
        } elseif (! $hasPhysical) {
            $shippingMethodTitle = 'Digital Delivery (No shipping)';
            $shippingMinor = 0;
        }

        // Tax calculation (disabled by default unless merchant activates a tax rate)
        $taxMinor = 0;
        $activeRates = TaxRate::query()->where('is_active', true)->orderBy('priority')->get();
        if ($activeRates->isNotEmpty()) {
            foreach ($lines as &$line) {
                if ($line['tax_status'] === 'none') {
                    continue;
                }
                $rate = $activeRates->firstWhere('tax_class', $line['tax_class']);
                if ($rate) {
                    $lineTax = intdiv($line['total_minor'] * (int) $rate->rate_bps, 10000);
                    $line['tax_minor'] = $lineTax;
                    $line['total_minor'] += $lineTax;
                    $taxMinor += $lineTax;
                }
            }
            unset($line);
        }

        $totalMinor = max(0, $subtotalMinor - $discountMinor + $shippingMinor + $taxMinor);

        return [
            'lines' => $lines,
            'item_count' => array_sum(array_column($lines, 'quantity')),
            'has_physical' => $hasPhysical,
            'currency' => 'BDT',
            'subtotal_minor' => $subtotalMinor,
            'discount_minor' => $discountMinor,
            'shipping_minor' => $shippingMinor,
            'tax_minor' => $taxMinor,
            'total_minor' => $totalMinor,
            'subtotal_formatted' => Money::format($subtotalMinor),
            'discount_formatted' => Money::format($discountMinor),
            'shipping_formatted' => $shippingMinor === 0 && $hasPhysical ? 'Free' : Money::format($shippingMinor),
            'tax_formatted' => Money::format($taxMinor),
            'total_formatted' => Money::format($totalMinor),
            'coupon' => $appliedCoupon ? [
                'id' => $appliedCoupon->id,
                'code' => $appliedCoupon->code,
                'description' => $appliedCoupon->description,
                'free_shipping' => $appliedCoupon->free_shipping,
            ] : null,
            'coupon_error' => $couponError,
            'shipping_zone' => $shippingZone ? [
                'id' => $shippingZone->id,
                'name' => $shippingZone->name,
                'name_bn' => $shippingZone->name_bn,
                'region_type' => $shippingZone->region_type,
            ] : null,
            'shipping_method_title' => $shippingMethodTitle,
            'free_shipping_threshold_minor' => $freeShippingThreshold,
            'free_shipping_remaining_minor' => $freeShippingThreshold !== null
                ? max(0, $freeShippingThreshold - max(0, $subtotalMinor - $discountMinor))
                : null,
        ];
    }

    /**
     * @return array{0: ?Coupon, 1: ?string}
     */
    public function validateCoupon(
        string $code,
        int $subtotalMinor,
        ?string $email = null,
        ?string $phone = null,
        ?int $userId = null,
    ): array {
        $coupon = Coupon::query()->where('code', strtoupper(trim($code)))->first();
        if (! $coupon) {
            return [null, 'Coupon code not found.'];
        }
        if (! $coupon->isValidNow()) {
            return [null, 'This coupon is expired or no longer available.'];
        }
        if ($coupon->min_spend_minor !== null && $subtotalMinor < $coupon->min_spend_minor) {
            return [null, 'Minimum spend of '.Money::format((int) $coupon->min_spend_minor).' required for this coupon.'];
        }
        if ($coupon->max_spend_minor !== null && $subtotalMinor > $coupon->max_spend_minor) {
            return [null, 'Maximum spend limit exceeded for this coupon.'];
        }
        if ($coupon->usage_limit_per_user !== null) {
            $normalizedPhone = Phone::normalizeBangladesh($phone);
            $used = CouponRedemption::query()
                ->where('coupon_id', $coupon->id)
                ->where(function ($q) use ($userId, $normalizedPhone) {
                    if ($userId) {
                        $q->orWhere('user_id', $userId);
                    }
                    if ($normalizedPhone) {
                        $q->orWhere('customer_phone_normalized', $normalizedPhone);
                    }
                })
                ->count();
            if ($used >= $coupon->usage_limit_per_user) {
                return [null, 'You have already reached the usage limit for this coupon.'];
            }
        }
        if (! empty($coupon->email_restrictions_json)) {
            $allowed = array_map('strtolower', $coupon->email_restrictions_json);
            if (! $email || ! in_array(strtolower(trim($email)), $allowed, true)) {
                return [null, 'This coupon is not valid for your email address.'];
            }
        }

        return [$coupon, null];
    }

    /**
     * @param  array<string, mixed>  $line
     */
    private function isLineEligibleForCoupon(array $line, Coupon $coupon): bool
    {
        if ($coupon->exclude_sale_items && $line['on_sale']) {
            return false;
        }
        if (! empty($coupon->excluded_product_ids_json) && in_array($line['product_id'], $coupon->excluded_product_ids_json, true)) {
            return false;
        }
        if (! empty($coupon->product_ids_json) && ! in_array($line['product_id'], $coupon->product_ids_json, true)) {
            return false;
        }
        if (! empty($coupon->excluded_category_ids_json) && ! empty(array_intersect($line['category_ids'], $coupon->excluded_category_ids_json))) {
            return false;
        }
        if (! empty($coupon->category_ids_json) && empty(array_intersect($line['category_ids'], $coupon->category_ids_json))) {
            return false;
        }

        return true;
    }

    public function resolveZone(?string $district): ?ShippingZone
    {
        $zones = ShippingZone::query()
            ->where('is_active', true)
            ->orderBy('priority')
            ->get();

        if ($district) {
            foreach ($zones as $zone) {
                if ($zone->region_type !== 'fallback' && $zone->matchesDistrict($district)) {
                    return $zone;
                }
            }
        }

        return $zones->firstWhere('region_type', 'fallback') ?? $zones->first();
    }

    public function resolveDefaultMethod(ShippingZone $zone): ?ShippingMethod
    {
        return $zone->methods()
            ->where('is_active', true)
            ->orderBy('sort_order')
            ->first();
    }
}
