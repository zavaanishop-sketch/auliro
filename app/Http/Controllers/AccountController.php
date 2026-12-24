<?php

namespace App\Http\Controllers;

use App\Models\Order;
use App\Support\Money;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class AccountController extends Controller
{
    public function index(Request $request): Response
    {
        $user = $request->user();
        $orders = Order::query()
            ->where('user_id', $user->id)
            ->latest()
            ->take(20)
            ->get()
            ->map(fn (Order $o) => [
                'id' => $o->id,
                'order_number' => $o->order_number,
                'status' => $o->status,
                'payment_status' => $o->payment_status,
                'fulfillment_status' => $o->fulfillment_status,
                'total_formatted' => Money::format((int) $o->total_minor),
                'created_at' => $o->created_at?->timezone('Asia/Dhaka')->format('d M Y'),
            ]);

        return Inertia::render('Storefront/Account', [
            'orders' => $orders,
        ]);
    }

    public function showOrder(Request $request, string $orderNumber): Response
    {
        $order = Order::query()
            ->with(['items', 'events'])
            ->where('order_number', $orderNumber)
            ->firstOrFail();

        if ($order->user_id !== $request->user()->id) {
            abort(403, 'You cannot view another customer\'s order.');
        }

        return Inertia::render('Storefront/TrackOrder', [
            'order' => [
                'order_number' => $order->order_number,
                'status' => $order->status,
                'payment_status' => $order->payment_status,
                'fulfillment_status' => $order->fulfillment_status,
                'total_formatted' => Money::format((int) $order->total_minor),
                'shipping_formatted' => Money::format((int) $order->shipping_minor),
                'discount_formatted' => Money::format((int) $order->discount_minor),
                'district' => $order->district,
                'area' => $order->area,
                'created_at' => $order->created_at?->timezone('Asia/Dhaka')->format('d M Y, h:i A'),
                'items' => $order->items->map(fn ($i) => [
                    'title' => $i->title,
                    'variant_label' => $i->variant_label,
                    'quantity' => $i->quantity,
                    'total_formatted' => Money::format((int) $i->total_minor),
                ]),
                'events' => $order->events->map(fn ($e) => [
                    'description' => $e->description,
                    'created_at' => $e->created_at?->timezone('Asia/Dhaka')->format('d M Y, h:i A'),
                ]),
            ],
            'error' => null,
            'query' => ['order_number' => $order->order_number, 'phone' => ''],
        ]);
    }
}
