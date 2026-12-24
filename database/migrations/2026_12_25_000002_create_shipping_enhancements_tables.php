<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('shipping_methods', function (Blueprint $table): void {
            $table->unsignedBigInteger('per_kg_minor')->default(0)->after('cost_minor');
            $table->unsignedBigInteger('base_weight_grams')->default(1000)->after('per_kg_minor');
        });

        Schema::create('free_shipping_rules', function (Blueprint $table): void {
            $table->id();
            $table->string('scope', 24)->index(); // product, category
            $table->unsignedBigInteger('target_id')->index();
            $table->string('note')->nullable();
            $table->boolean('is_active')->default(true)->index();
            $table->timestamps();
            $table->unique(['scope', 'target_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('free_shipping_rules');

        Schema::table('shipping_methods', function (Blueprint $table): void {
            $table->dropColumn(['per_kg_minor', 'base_weight_grams']);
        });
    }
};
