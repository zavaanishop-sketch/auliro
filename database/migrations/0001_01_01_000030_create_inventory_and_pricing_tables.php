<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('inventory_movements', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('product_id')->constrained('products')->cascadeOnDelete();
            $table->foreignId('variant_id')->nullable()->constrained('product_variants')->nullOnDelete();
            $table->string('type', 32)->index(); // initial, manual_adjust, reserve, release, sale, refund_restock, return_restock, import
            $table->integer('quantity_delta');
            $table->integer('balance_after');
            $table->string('reference_type', 64)->nullable();
            $table->unsignedBigInteger('reference_id')->nullable();
            $table->string('reason')->nullable();
            $table->string('operation_key', 120)->nullable()->unique();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('created_at')->useCurrent();
        });

        Schema::create('stock_reservations', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('variant_id')->nullable()->constrained('product_variants')->cascadeOnDelete();
            $table->foreignId('product_id')->nullable()->constrained('products')->cascadeOnDelete();
            $table->string('cart_token', 100)->nullable()->index();
            $table->unsignedBigInteger('order_id')->nullable()->index();
            $table->unsignedInteger('quantity');
            $table->string('status', 24)->default('active')->index(); // active, committed, released, expired
            $table->timestamp('expires_at')->index();
            $table->timestamps();
        });

        Schema::create('coupons', function (Blueprint $table): void {
            $table->id();
            $table->string('code', 64)->unique();
            $table->string('type', 24)->default('percent'); // percent, fixed_cart, fixed_product
            $table->unsignedBigInteger('amount_minor')->default(0);
            $table->unsignedInteger('percent_bps')->default(0); // e.g., 1000 = 10.00%
            $table->string('description')->nullable();
            $table->unsignedBigInteger('min_spend_minor')->nullable();
            $table->unsignedBigInteger('max_spend_minor')->nullable();
            $table->boolean('individual_use')->default(false);
            $table->boolean('exclude_sale_items')->default(false);
            $table->boolean('free_shipping')->default(false);
            $table->unsignedInteger('usage_limit')->nullable();
            $table->unsignedInteger('usage_limit_per_user')->nullable();
            $table->unsignedInteger('usage_count')->default(0);
            $table->json('product_ids_json')->nullable();
            $table->json('excluded_product_ids_json')->nullable();
            $table->json('category_ids_json')->nullable();
            $table->json('excluded_category_ids_json')->nullable();
            $table->json('email_restrictions_json')->nullable();
            $table->timestamp('starts_at')->nullable();
            $table->timestamp('expires_at')->nullable();
            $table->boolean('is_active')->default(true)->index();
            $table->timestamps();
        });

        Schema::create('shipping_zones', function (Blueprint $table): void {
            $table->id();
            $table->string('name', 120);
            $table->string('name_bn', 120)->nullable();
            $table->string('region_type', 32)->default('outside_dhaka'); // dhaka_city, dhaka_suburbs, outside_dhaka, fallback
            $table->json('districts_json')->nullable();
            $table->json('postcodes_json')->nullable();
            $table->integer('priority')->default(10);
            $table->boolean('is_active')->default(true)->index();
            $table->timestamps();
        });

        Schema::create('shipping_methods', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('zone_id')->constrained('shipping_zones')->cascadeOnDelete();
            $table->string('type', 24)->default('flat_rate'); // flat_rate, free_shipping, local_pickup
            $table->string('title', 120);
            $table->string('title_bn', 120)->nullable();
            $table->unsignedBigInteger('cost_minor')->default(0);
            $table->unsignedBigInteger('free_shipping_min_minor')->nullable();
            $table->boolean('cod_enabled')->default(true);
            $table->unsignedTinyInteger('estimated_days_min')->default(1);
            $table->unsignedTinyInteger('estimated_days_max')->default(3);
            $table->integer('sort_order')->default(0);
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        Schema::create('tax_rates', function (Blueprint $table): void {
            $table->id();
            $table->string('tax_class', 32)->default('standard')->index();
            $table->string('name', 100);
            $table->string('country', 8)->default('BD');
            $table->string('state', 64)->nullable();
            $table->unsignedInteger('rate_bps')->default(0); // 1500 = 15.00%
            $table->integer('priority')->default(1);
            $table->boolean('is_compound')->default(false);
            $table->boolean('applies_to_shipping')->default(false);
            $table->boolean('is_active')->default(false);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('tax_rates');
        Schema::dropIfExists('shipping_methods');
        Schema::dropIfExists('shipping_zones');
        Schema::dropIfExists('coupons');
        Schema::dropIfExists('stock_reservations');
        Schema::dropIfExists('inventory_movements');
    }
};
