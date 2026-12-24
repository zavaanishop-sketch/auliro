<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('carts', function (Blueprint $table): void {
            $table->id();
            $table->string('token', 100)->unique();
            $table->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('intent', 24)->default('cart'); // cart, buy_now
            $table->string('coupon_code', 64)->nullable();
            $table->foreignId('shipping_zone_id')->nullable()->constrained('shipping_zones')->nullOnDelete();
            $table->timestamp('expires_at')->nullable()->index();
            $table->timestamps();
        });

        Schema::create('cart_items', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('cart_id')->constrained('carts')->cascadeOnDelete();
            $table->foreignId('product_id')->constrained('products')->cascadeOnDelete();
            $table->foreignId('variant_id')->nullable()->constrained('product_variants')->nullOnDelete();
            $table->unsignedInteger('quantity')->default(1);
            $table->unsignedBigInteger('unit_price_minor_snapshot')->default(0);
            $table->timestamps();
            $table->unique(['cart_id', 'product_id', 'variant_id']);
        });

        Schema::create('addresses', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->string('type', 16)->default('shipping'); // shipping, billing
            $table->string('full_name', 120);
            $table->string('phone', 32);
            $table->string('district', 80);
            $table->string('area', 100);
            $table->text('address_line');
            $table->string('postcode', 16)->nullable();
            $table->boolean('is_default')->default(false);
            $table->timestamps();
        });

        Schema::create('orders', function (Blueprint $table): void {
            $table->id();
            $table->string('order_number', 40)->unique();
            $table->string('idempotency_key', 120)->nullable()->unique();
            $table->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('status', 32)->default('pending_payment')->index(); // checkout_draft, pending_payment, on_hold, processing, completed, cancelled, failed, refunded
            $table->string('payment_status', 32)->default('unpaid')->index(); // unpaid, partial, paid, partially_refunded, refunded
            $table->string('fulfillment_status', 32)->default('unfulfilled')->index(); // unfulfilled, confirmed, packing, dispatched, delivered, failed_delivery, return_to_origin
            $table->string('currency', 8)->default('BDT');
            $table->unsignedBigInteger('subtotal_minor')->default(0);
            $table->unsignedBigInteger('discount_minor')->default(0);
            $table->unsignedBigInteger('shipping_minor')->default(0);
            $table->unsignedBigInteger('tax_minor')->default(0);
            $table->unsignedBigInteger('total_minor')->default(0);
            $table->unsignedBigInteger('paid_minor')->default(0);
            $table->unsignedBigInteger('refunded_minor')->default(0);
            $table->string('payment_method', 32)->default('cod');
            $table->string('payment_method_title', 80)->default('Cash on Delivery');
            $table->foreignId('shipping_zone_id')->nullable()->constrained('shipping_zones')->nullOnDelete();
            $table->string('shipping_method_title', 120)->nullable();
            $table->string('coupon_code', 64)->nullable();
            $table->string('customer_name', 120);
            $table->string('customer_phone', 32);
            $table->string('customer_phone_normalized', 32)->index();
            $table->string('customer_email')->nullable();
            $table->string('district', 80);
            $table->string('area', 100);
            $table->text('shipping_address');
            $table->json('billing_address_json')->nullable();
            $table->text('customer_note')->nullable();
            $table->string('placed_from', 32)->default('storefront'); // storefront, buy_now, admin_manual
            $table->string('tracking_token', 64)->unique();
            $table->timestamp('confirmed_at')->nullable();
            $table->timestamp('dispatched_at')->nullable();
            $table->timestamp('delivered_at')->nullable();
            $table->timestamp('paid_at')->nullable();
            $table->timestamp('cancelled_at')->nullable();
            $table->timestamps();
        });

        Schema::create('order_items', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('order_id')->constrained('orders')->cascadeOnDelete();
            $table->foreignId('product_id')->nullable()->constrained('products')->nullOnDelete();
            $table->foreignId('variant_id')->nullable()->constrained('product_variants')->nullOnDelete();
            $table->string('sku', 100)->nullable();
            $table->string('title');
            $table->string('variant_label')->nullable();
            $table->string('image_url')->nullable();
            $table->unsignedInteger('quantity');
            $table->unsignedInteger('refunded_quantity')->default(0);
            $table->unsignedBigInteger('unit_price_minor');
            $table->unsignedBigInteger('subtotal_minor');
            $table->unsignedBigInteger('discount_minor')->default(0);
            $table->unsignedBigInteger('tax_minor')->default(0);
            $table->unsignedBigInteger('total_minor');
            $table->timestamps();
        });

        Schema::create('order_notes', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('order_id')->constrained('orders')->cascadeOnDelete();
            $table->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('visibility', 16)->default('private'); // private, customer
            $table->text('note');
            $table->timestamp('created_at')->useCurrent();
        });

        Schema::create('order_events', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('order_id')->constrained('orders')->cascadeOnDelete();
            $table->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('event_type', 64)->index();
            $table->string('description');
            $table->json('meta_json')->nullable();
            $table->timestamp('created_at')->useCurrent();
        });

        Schema::create('payments', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('order_id')->constrained('orders')->cascadeOnDelete();
            $table->string('provider', 32)->index(); // cod, bank_transfer, bkash_sandbox, nagad_sandbox, sslcommerz_sandbox
            $table->string('method_type', 24)->default('offline'); // offline, sandbox, online
            $table->string('status', 24)->default('pending')->index(); // pending, verified, paid, failed, refunded
            $table->unsignedBigInteger('amount_minor');
            $table->string('currency', 8)->default('BDT');
            $table->string('transaction_ref', 120)->nullable()->unique();
            $table->string('idempotency_key', 120)->nullable()->unique();
            $table->json('gateway_payload_json')->nullable();
            $table->foreignId('verified_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('verified_at')->nullable();
            $table->timestamps();
        });

        Schema::create('refunds', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('order_id')->constrained('orders')->cascadeOnDelete();
            $table->unsignedBigInteger('amount_minor');
            $table->unsignedBigInteger('shipping_amount_minor')->default(0);
            $table->unsignedBigInteger('tax_amount_minor')->default(0);
            $table->string('reason')->nullable();
            $table->string('status', 24)->default('completed'); // pending, completed, failed
            $table->boolean('restock_items')->default(false);
            $table->timestamp('restocked_at')->nullable();
            $table->string('idempotency_key', 120)->nullable()->unique();
            $table->string('provider_ref', 120)->nullable();
            $table->json('items_json')->nullable();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });

        Schema::create('shipments', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('order_id')->constrained('orders')->cascadeOnDelete();
            $table->string('courier_name', 64)->default('Manual');
            $table->string('tracking_code', 100)->nullable()->index();
            $table->string('consignment_id', 100)->nullable();
            $table->string('status', 32)->default('ready')->index(); // ready, dispatched, in_transit, delivered, failed, rto
            $table->unsignedBigInteger('cod_amount_minor')->default(0);
            $table->unsignedBigInteger('cod_collected_minor')->default(0);
            $table->timestamp('settled_at')->nullable();
            $table->timestamp('dispatched_at')->nullable();
            $table->timestamp('delivered_at')->nullable();
            $table->json('meta_json')->nullable();
            $table->timestamps();
        });

        Schema::create('coupon_redemptions', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('coupon_id')->constrained('coupons')->cascadeOnDelete();
            $table->foreignId('order_id')->constrained('orders')->cascadeOnDelete();
            $table->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('customer_phone_normalized', 32)->nullable()->index();
            $table->unsignedBigInteger('discount_minor')->default(0);
            $table->timestamp('created_at')->useCurrent();
            $table->unique(['coupon_id', 'order_id']);
        });

        Schema::create('download_grants', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('order_id')->constrained('orders')->cascadeOnDelete();
            $table->foreignId('downloadable_file_id')->constrained('downloadable_files')->cascadeOnDelete();
            $table->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('token', 80)->unique();
            $table->unsignedInteger('downloads_remaining')->nullable();
            $table->unsignedInteger('download_count')->default(0);
            $table->timestamp('expires_at')->nullable();
            $table->boolean('is_revoked')->default(false);
            $table->timestamps();
        });

        Schema::create('home_sections', function (Blueprint $table): void {
            $table->id();
            $table->string('type', 40); // announcement, hero, categories, new_arrivals, editorial_split, best_sellers, curated_offers, reviews, help_strip
            $table->string('title')->nullable();
            $table->string('title_bn')->nullable();
            $table->string('subtitle')->nullable();
            $table->json('config_json')->nullable();
            $table->integer('sort_order')->default(0);
            $table->boolean('is_active')->default(true)->index();
            $table->timestamp('starts_at')->nullable();
            $table->timestamp('ends_at')->nullable();
            $table->timestamps();
        });

        Schema::create('pages', function (Blueprint $table): void {
            $table->id();
            $table->string('title');
            $table->string('slug')->unique();
            $table->longText('content')->nullable();
            $table->string('status', 24)->default('published')->index();
            $table->string('template', 40)->default('default');
            $table->string('seo_title')->nullable();
            $table->string('seo_description', 320)->nullable();
            $table->timestamp('published_at')->nullable();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
            $table->softDeletes();
        });

        Schema::create('posts', function (Blueprint $table): void {
            $table->id();
            $table->string('title');
            $table->string('slug')->unique();
            $table->text('excerpt')->nullable();
            $table->longText('content')->nullable();
            $table->string('status', 24)->default('published')->index();
            $table->foreignId('featured_media_id')->nullable()->constrained('media')->nullOnDelete();
            $table->timestamp('published_at')->nullable();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
            $table->softDeletes();
        });

        Schema::create('webhooks', function (Blueprint $table): void {
            $table->id();
            $table->string('name', 120);
            $table->string('topic', 64)->index();
            $table->string('delivery_url');
            $table->string('secret', 120);
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        Schema::create('webhook_deliveries', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('webhook_id')->constrained('webhooks')->cascadeOnDelete();
            $table->string('event_id', 80)->index();
            $table->json('payload_json');
            $table->unsignedSmallInteger('response_code')->nullable();
            $table->text('response_body')->nullable();
            $table->string('status', 24)->default('pending'); // pending, delivered, failed
            $table->unsignedTinyInteger('attempts')->default(0);
            $table->timestamp('created_at')->useCurrent();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('webhook_deliveries');
        Schema::dropIfExists('webhooks');
        Schema::dropIfExists('posts');
        Schema::dropIfExists('pages');
        Schema::dropIfExists('home_sections');
        Schema::dropIfExists('download_grants');
        Schema::dropIfExists('coupon_redemptions');
        Schema::dropIfExists('shipments');
        Schema::dropIfExists('refunds');
        Schema::dropIfExists('payments');
        Schema::dropIfExists('order_events');
        Schema::dropIfExists('order_notes');
        Schema::dropIfExists('order_items');
        Schema::dropIfExists('orders');
        Schema::dropIfExists('addresses');
        Schema::dropIfExists('cart_items');
        Schema::dropIfExists('carts');
    }
};
