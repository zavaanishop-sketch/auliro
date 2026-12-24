<?php

namespace Tests\Feature;

use App\Models\Cart;
use App\Models\Coupon;
use App\Models\Order;
use App\Models\Product;
use App\Models\ProductVariant;
use App\Models\User;
use App\Services\OrderService;
use App\Support\Money;
use App\Support\Phone;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class CommerceAcceptanceTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(DatabaseSeeder::class);
    }

    public function test_storefront_home_collection_and_pdp_render_ok(): void
    {
        $this->get('/')->assertOk();
        $this->get('/shop')->assertOk();
        $this->get('/collections/kidswear')->assertOk();
        $this->get('/products/little-blossom-muslin-frock')->assertOk();
    }

    public function test_bangladesh_phone_normalization_handles_bangla_digits(): void
    {
        $this->assertSame('+8801712345678', Phone::normalizeBangladesh('০১৭১২-৩৪৫৬৭৮'));
        $this->assertSame('+8801712345678', Phone::normalizeBangladesh('8801712345678'));
        $this->assertSame('+8801712345678', Phone::normalizeBangladesh('+8801712345678'));
        $this->assertNull(Phone::normalizeBangladesh('12345'));
    }

    public function test_pricing_coupon_shipping_and_partial_refund_reconcile_exact_demo_formula(): void
    {
        // Demo requirement: two ৳1,000 items, 10% eligible coupon, ৳80 Dhaka delivery, 0 tax = ৳1,880.
        // Returning 1 item refunds ৳900 when shipping is retained; remaining net merchandise is ৳900.
        $product = Product::query()->create([
            'type' => 'simple',
            'status' => 'published',
            'title' => 'Demo Test Kurta',
            'slug' => 'demo-test-kurta',
            'sku' => 'DEMO-1000',
            'regular_price_minor' => 100000, // ৳1,000
            'manage_stock' => true,
            'stock_quantity' => 5,
            'stock_status' => 'instock',
        ]);

        Coupon::query()->updateOrCreate(
            ['code' => 'TEST10'],
            [
                'type' => 'percent',
                'percent_bps' => 1000,
                'is_active' => true,
            ]
        );

        $cart = Cart::query()->create(['token' => 'tok-formula', 'intent' => 'cart', 'coupon_code' => 'TEST10']);
        $cart->items()->create([
            'product_id' => $product->id,
            'quantity' => 2,
            'unit_price_minor_snapshot' => 100000,
        ]);

        /** @var OrderService $orders */
        $orders = app(OrderService::class);
        $order = $orders->placeOrder($cart, [
            'name' => 'Test Buyer',
            'phone' => '01712345678',
            'district' => 'Dhaka',
            'area' => 'Dhanmondi',
            'address' => 'House 1, Road 2',
            'payment_method' => 'cod',
            'coupon_code' => 'TEST10',
        ], 'idem-formula-1');

        $this->assertSame(200000, $order->subtotal_minor);
        $this->assertSame(20000, $order->discount_minor);
        $this->assertSame(8000, $order->shipping_minor);
        $this->assertSame(0, $order->tax_minor);
        $this->assertSame(188000, $order->total_minor);
        $this->assertSame('৳1,880', Money::format($order->total_minor));

        // Duplicate submission with same idempotency key returns original order
        $duplicate = $orders->placeOrder($cart, [
            'name' => 'Test Buyer',
            'phone' => '01712345678',
            'district' => 'Dhaka',
            'area' => 'Dhanmondi',
            'address' => 'House 1, Road 2',
            'payment_method' => 'cod',
        ], 'idem-formula-1');
        $this->assertSame($order->id, $duplicate->id);

        // Record full COD payment, then refund 1 item (৳900, shipping retained)
        $orders->recordPayment($order, 188000, 'cod', 'COD-SLIP-1');
        $order->refresh();
        $this->assertSame('paid', $order->payment_status);

        $item = $order->items()->first();
        $refund = $orders->refund($order, 90000, true, 'Returned 1 item', [
            ['order_item_id' => $item->id, 'quantity' => 1],
        ], null, 'ref-idem-1');

        // Duplicate refund idempotency returns same record without double-restock
        $refundDup = $orders->refund($order, 90000, true, 'Duplicate attempt', [
            ['order_item_id' => $item->id, 'quantity' => 1],
        ], null, 'ref-idem-1');
        $this->assertSame($refund->id, $refundDup->id);

        $order->refresh();
        $product->refresh();
        $this->assertSame(90000, $order->refunded_minor);
        $this->assertSame('partially_refunded', $order->payment_status);
        $this->assertSame(4, $product->stock_quantity); // Started 5 - sold 2 + restocked 1 = 4
    }

    public function test_last_sku_cannot_be_oversold(): void
    {
        $variant = ProductVariant::query()->where('sku', 'AUL-KID-001-RW-67')->firstOrFail();
        $variant->update(['stock_quantity' => 1, 'stock_status' => 'instock']);

        $cart1 = Cart::query()->create(['token' => 'buyer-1', 'intent' => 'cart']);
        $cart1->items()->create(['product_id' => $variant->product_id, 'variant_id' => $variant->id, 'quantity' => 1]);

        $cart2 = Cart::query()->create(['token' => 'buyer-2', 'intent' => 'cart']);
        $cart2->items()->create(['product_id' => $variant->product_id, 'variant_id' => $variant->id, 'quantity' => 1]);

        /** @var OrderService $orders */
        $orders = app(OrderService::class);

        $orders->placeOrder($cart1, [
            'name' => 'Buyer One',
            'phone' => '01711111111',
            'district' => 'Dhaka',
            'area' => 'Banani',
            'address' => 'Road 11',
            'payment_method' => 'cod',
        ]);

        $this->expectException(\RuntimeException::class);
        $orders->placeOrder($cart2, [
            'name' => 'Buyer Two',
            'phone' => '01722222222',
            'district' => 'Dhaka',
            'area' => 'Gulshan',
            'address' => 'Road 55',
            'payment_method' => 'cod',
        ]);
    }

    public function test_rbac_blocks_order_agent_from_settings_and_refunds(): void
    {
        $agent = User::query()->where('email', 'agent@auliro.local')->firstOrFail();
        $order = Order::query()->firstOrFail();

        $this->actingAs($agent)->get('/admin')->assertOk();
        $this->actingAs($agent)->get('/admin/orders')->assertOk();
        $this->actingAs($agent)->get('/admin/settings')->assertForbidden();
        $this->actingAs($agent)->post("/admin/orders/{$order->id}/refund", ['amount' => 100])->assertForbidden();
    }

    public function test_customer_cannot_view_another_customers_order(): void
    {
        $owner = User::query()->where('email', 'nusrat@auliro.local')->firstOrFail();
        $other = User::query()->create([
            'name' => 'Other Customer',
            'email' => 'other@auliro.local',
            'password' => 'SecretPass123!',
            'is_active' => true,
        ]);

        $order = Order::query()->firstOrFail();
        $order->update(['user_id' => $owner->id]);

        $this->actingAs($owner)->get("/account/orders/{$order->order_number}")->assertOk();
        $this->actingAs($other)->get("/account/orders/{$order->order_number}")->assertForbidden();
    }

    public function test_buy_now_leaves_main_cart_intact_and_shipping_updates_by_district(): void
    {
        $simple = Product::query()->where('type', 'simple')->where('is_virtual', false)->firstOrFail();
        $otherSimple = Product::query()->where('type', 'simple')->where('is_virtual', false)->where('id', '!=', $simple->id)->firstOrFail();

        $this->post('/cart/add', ['product_id' => $simple->id, 'quantity' => 1])->assertRedirect();
        $this->post('/cart/add', ['product_id' => $otherSimple->id, 'quantity' => 1, 'buy_now' => true])
            ->assertRedirect(route('checkout.index', ['mode' => 'buy_now']));

        // Outside Dhaka shipping quote should be ৳140 (14000) vs Dhaka ৳80 (8000)
        $dhaka = $this->getJson('/checkout/quote?mode=buy_now&district=Dhaka')->assertOk()->json();
        $sylhet = $this->getJson('/checkout/quote?mode=buy_now&district=Sylhet')->assertOk()->json();

        $this->assertSame(8000, $dhaka['shipping_minor']);
        $this->assertSame(14000, $sylhet['shipping_minor']);

        // Complete Buy Now order with a tampered total_minor field (must be ignored!)
        $this->post('/checkout', [
            'mode' => 'buy_now',
            'name' => 'Tamper Check',
            'phone' => '01812345678',
            'district' => 'Dhaka',
            'area' => 'Uttara',
            'address' => 'Sector 4',
            'payment_method' => 'cod',
            'total_minor' => 100, // tampered!
        ])->assertRedirect();

        $order = Order::query()->where('customer_name', 'Tamper Check')->firstOrFail();
        $this->assertGreaterThan(10000, $order->total_minor);

        // Original cart item is still intact
        $this->assertSame(1, $this->get('/cart')->assertOk()->viewData('page')['props']['cart']['item_count']);
    }

    public function test_media_library_accessible_to_admin_and_blocked_for_order_agent(): void
    {
        $admin = User::query()->where('email', 'admin@auliro.local')->firstOrFail();
        $agent = User::query()->where('email', 'agent@auliro.local')->firstOrFail();

        $this->actingAs($admin)->get('/admin/media')->assertOk();
        $this->actingAs($admin)->get('/admin/media/create')->assertOk();
        $this->actingAs($agent)->get('/admin/media')->assertForbidden();
    }

    public function test_pages_and_visual_builder_accessible_to_admin_and_blocked_for_order_agent(): void
    {
        $admin = User::query()->where('email', 'admin@auliro.local')->firstOrFail();
        $agent = User::query()->where('email', 'agent@auliro.local')->firstOrFail();

        $this->actingAs($admin)->get('/admin/pages')->assertOk();
        $this->actingAs($admin)->get('/admin/pages/create')->assertOk();
        $this->actingAs($agent)->get('/admin/pages')->assertForbidden();
    }

    public function test_categories_shipping_and_free_shipping_routes_and_logic(): void
    {
        $admin = User::query()->where('email', 'admin@auliro.local')->firstOrFail();

        $this->actingAs($admin)->get('/admin/products/categories')->assertOk();
        $this->actingAs($admin)->get('/admin/ecommerce/shipping')->assertOk();
        $this->actingAs($admin)->get('/admin/ecommerce/free-shipping')->assertOk();

        // /product-category/{slug} works on storefront
        $this->get('/product-category/kidswear')->assertOk();

        // Create category with parent=null
        $this->actingAs($admin)->post('/admin/products/categories', [
            'name' => 'Eid Special',
            'slug' => 'eid-special',
            'description' => 'Festive edit',
        ])->assertRedirect();
        $this->get('/product-category/eid-special')->assertOk();

        // Attributes & Terms management
        $this->actingAs($admin)->get('/admin/products/attributes')->assertOk();
        $this->actingAs($admin)->post('/admin/products/attributes', [
            'name' => 'Fabric Type',
            'slug' => 'fabric-type',
            'type' => 'button',
        ])->assertRedirect();
    }
}
