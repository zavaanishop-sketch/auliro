<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\Product;
use App\Models\ProductVariant;
use App\Models\Review;
use App\Support\Money;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function index(): Response
    {
        $grossSalesMinor = (int) Order::query()
            ->whereNotIn('status', ['cancelled', 'failed'])
            ->sum('total_minor');
        $codReceivablesMinor = (int) Order::query()
            ->where('payment_method', 'cod')
            ->where('payment_status', 'unpaid')
            ->whereNotIn('status', ['cancelled', 'failed', 'refunded'])
            ->sum('total_minor');

        $stats = [
            'gross_sales_formatted' => Money::format($grossSalesMinor),
            'cod_receivables_formatted' => Money::format($codReceivablesMinor),
            'total_orders' => Order::query()->count(),
            'processing_orders' => Order::query()->where('status', 'processing')->count(),
            'published_products' => Product::query()->where('status', 'published')->count(),
            'low_stock_variants' => ProductVariant::query()->where('manage_stock', true)->where('stock_quantity', '<=', 3)->count(),
            'pending_reviews' => Review::query()->where('status', 'pending')->count(),
        ];

        $recentOrders = Order::query()
            ->latest()
            ->take(8)
            ->get()
            ->map(fn (Order $o) => [
                'id' => $o->id,
                'order_number' => $o->order_number,
                'customer_name' => $o->customer_name,
                'customer_phone' => $o->customer_phone,
                'status' => $o->status,
                'payment_status' => $o->payment_status,
                'fulfillment_status' => $o->fulfillment_status,
                'total_formatted' => Money::format((int) $o->total_minor),
                'created_at' => $o->created_at?->timezone('Asia/Dhaka')->format('d M Y, h:i A'),
            ]);

        $lowStockItems = ProductVariant::query()
            ->with('product:id,title,slug')
            ->where('manage_stock', true)
            ->where('stock_quantity', '<=', 3)
            ->orderBy('stock_quantity')
            ->take(8)
            ->get()
            ->map(fn (ProductVariant $v) => [
                'id' => $v->id,
                'product_id' => $v->product_id,
                'product_title' => $v->product?->title,
                'sku' => $v->sku,
                'title' => $v->title,
                'stock_quantity' => $v->stock_quantity,
            ]);

        $systemStatus = [
            'php_version' => PHP_VERSION,
            'laravel_version' => app()->version(),
            'environment' => app()->environment(),
            'db_driver' => DB::connection()->getDriverName(),
            'timezone' => 'Asia/Dhaka (UTC stored)',
        ];

        return Inertia::render('Admin/Dashboard', [
            'stats' => $stats,
            'recentOrders' => $recentOrders,
            'lowStockItems' => $lowStockItems,
            'systemStatus' => $systemStatus,
        ]);
    }
}
