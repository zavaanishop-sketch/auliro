<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\OrderEvent;
use App\Models\OrderNote;
use App\Models\Shipment;
use App\Services\OrderService;
use App\Support\Money;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use RuntimeException;

class OrderController extends Controller
{
    public function __construct(private readonly OrderService $orderService) {}

    public function index(Request $request): Response
    {
        $query = Order::query()->withCount('items');

        if ($status = $request->query('status')) {
            $query->where('status', $status);
        }
        if ($paymentStatus = $request->query('payment_status')) {
            $query->where('payment_status', $paymentStatus);
        }
        if ($search = trim((string) $request->query('q', ''))) {
            $query->where(function ($q) use ($search) {
                $q->where('order_number', 'like', "%{$search}%")
                    ->orWhere('customer_name', 'like', "%{$search}%")
                    ->orWhere('customer_phone', 'like', "%{$search}%");
            });
        }

        $orders = $query->latest()->paginate(20)->withQueryString()->through(fn (Order $o) => [
            'id' => $o->id,
            'order_number' => $o->order_number,
            'customer_name' => $o->customer_name,
            'customer_phone' => $o->customer_phone,
            'district' => $o->district,
            'status' => $o->status,
            'payment_status' => $o->payment_status,
            'fulfillment_status' => $o->fulfillment_status,
            'payment_method_title' => $o->payment_method_title,
            'items_count' => $o->items_count,
            'total_formatted' => Money::format((int) $o->total_minor),
            'created_at' => $o->created_at?->timezone('Asia/Dhaka')->format('d M Y, h:i A'),
        ]);

        return Inertia::render('Admin/Orders/Index', [
            'orders' => $orders,
            'filters' => [
                'status' => (string) $request->query('status', ''),
                'payment_status' => (string) $request->query('payment_status', ''),
                'q' => (string) $request->query('q', ''),
            ],
            'counts' => [
                'all' => Order::query()->count(),
                'processing' => Order::query()->where('status', 'processing')->count(),
                'on_hold' => Order::query()->where('status', 'on_hold')->count(),
                'completed' => Order::query()->where('status', 'completed')->count(),
            ],
        ]);
    }

    public function show(Order $order): Response
    {
        $order->load(['items', 'notes.user:id,name', 'events.user:id,name', 'payments', 'refunds', 'shipments']);

        return Inertia::render('Admin/Orders/Show', [
            'order' => [
                'id' => $order->id,
                'order_number' => $order->order_number,
                'status' => $order->status,
                'payment_status' => $order->payment_status,
                'fulfillment_status' => $order->fulfillment_status,
                'payment_method' => $order->payment_method,
                'payment_method_title' => $order->payment_method_title,
                'shipping_method_title' => $order->shipping_method_title,
                'coupon_code' => $order->coupon_code,
                'subtotal_formatted' => Money::format((int) $order->subtotal_minor),
                'discount_formatted' => Money::format((int) $order->discount_minor),
                'shipping_formatted' => Money::format((int) $order->shipping_minor),
                'tax_formatted' => Money::format((int) $order->tax_minor),
                'total_formatted' => Money::format((int) $order->total_minor),
                'paid_formatted' => Money::format((int) $order->paid_minor),
                'refunded_formatted' => Money::format((int) $order->refunded_minor),
                'balance_due_minor' => $order->balanceDueMinor(),
                'balance_due_formatted' => Money::format($order->balanceDueMinor()),
                'remaining_paid_minor' => $order->remainingPaidMinor(),
                'customer_name' => $order->customer_name,
                'customer_phone' => $order->customer_phone,
                'customer_email' => $order->customer_email,
                'district' => $order->district,
                'area' => $order->area,
                'shipping_address' => $order->shipping_address,
                'customer_note' => $order->customer_note,
                'created_at' => $order->created_at?->timezone('Asia/Dhaka')->format('d M Y, h:i A'),
                'items' => $order->items->map(fn ($i) => [
                    'id' => $i->id,
                    'sku' => $i->sku,
                    'title' => $i->title,
                    'variant_label' => $i->variant_label,
                    'quantity' => $i->quantity,
                    'refunded_quantity' => $i->refunded_quantity,
                    'unit_price_formatted' => Money::format((int) $i->unit_price_minor),
                    'discount_formatted' => Money::format((int) $i->discount_minor),
                    'total_formatted' => Money::format((int) $i->total_minor),
                ]),
                'notes' => $order->notes,
                'events' => $order->events->map(fn ($e) => [
                    'id' => $e->id,
                    'event_type' => $e->event_type,
                    'description' => $e->description,
                    'user_name' => $e->user?->name ?? 'System',
                    'created_at' => $e->created_at?->timezone('Asia/Dhaka')->format('d M Y, h:i A'),
                ]),
                'payments' => $order->payments->map(fn ($p) => [
                    'id' => $p->id,
                    'provider' => $p->provider,
                    'status' => $p->status,
                    'transaction_ref' => $p->transaction_ref,
                    'amount_formatted' => Money::format((int) $p->amount_minor),
                ]),
                'refunds' => $order->refunds->map(fn ($r) => [
                    'id' => $r->id,
                    'reason' => $r->reason,
                    'restock_items' => $r->restock_items,
                    'amount_formatted' => Money::format((int) $r->amount_minor),
                    'created_at' => $r->created_at?->timezone('Asia/Dhaka')->format('d M Y, h:i A'),
                ]),
                'shipments' => $order->shipments,
            ],
        ]);
    }

    public function updateStatus(Request $request, Order $order): RedirectResponse
    {
        $data = $request->validate([
            'status' => ['nullable', 'in:pending_payment,on_hold,processing,completed,cancelled,failed,refunded'],
            'fulfillment_status' => ['nullable', 'in:unfulfilled,confirmed,packing,dispatched,delivered,failed_delivery,return_to_origin'],
            'courier_name' => ['nullable', 'string', 'max:64'],
            'tracking_code' => ['nullable', 'string', 'max:100'],
        ]);

        if (! empty($data['status'])) {
            $order->status = $data['status'];
            if ($data['status'] === 'cancelled' && ! $order->cancelled_at) {
                $order->cancelled_at = now();
            }
        }
        if (! empty($data['fulfillment_status'])) {
            $order->fulfillment_status = $data['fulfillment_status'];
            if ($data['fulfillment_status'] === 'confirmed' && ! $order->confirmed_at) {
                $order->confirmed_at = now();
            }
            if ($data['fulfillment_status'] === 'dispatched' && ! $order->dispatched_at) {
                $order->dispatched_at = now();
                Shipment::query()->updateOrCreate(
                    ['order_id' => $order->id],
                    [
                        'courier_name' => $data['courier_name'] ?: 'Steadfast (Manual)',
                        'tracking_code' => $data['tracking_code'] ?: 'TRK-'.$order->id,
                        'status' => 'dispatched',
                        'cod_amount_minor' => $order->payment_method === 'cod' ? $order->balanceDueMinor() : 0,
                        'dispatched_at' => now(),
                    ]
                );
            }
            if ($data['fulfillment_status'] === 'delivered' && ! $order->delivered_at) {
                $order->delivered_at = now();
                $order->shipments()->update(['status' => 'delivered', 'delivered_at' => now()]);
                if ($order->payment_status === 'paid') {
                    $order->status = 'completed';
                }
            }
        }
        $order->save();

        OrderEvent::query()->create([
            'order_id' => $order->id,
            'user_id' => $request->user()?->id,
            'event_type' => 'status_updated',
            'description' => "Order updated: status={$order->status}, fulfillment={$order->fulfillment_status}.",
            'created_at' => now(),
        ]);

        return back()->with('success', 'Order status updated.');
    }

    public function recordPayment(Request $request, Order $order): RedirectResponse
    {
        $data = $request->validate([
            'amount' => ['required', 'numeric', 'min:0.01'],
            'provider' => ['nullable', 'string', 'max:32'],
            'transaction_ref' => ['nullable', 'string', 'max:120'],
        ]);

        $this->orderService->recordPayment(
            $order,
            Money::toMinor($data['amount']),
            $data['provider'] ?: $order->payment_method,
            $data['transaction_ref'] ?? null,
            $request->user()?->id,
        );

        return back()->with('success', 'Payment recorded and reconciled.');
    }

    public function refund(Request $request, Order $order): RedirectResponse
    {
        $data = $request->validate([
            'amount' => ['required', 'numeric', 'min:0.01'],
            'reason' => ['nullable', 'string', 'max:255'],
            'restock_items' => ['boolean'],
        ]);

        try {
            $this->orderService->refund(
                $order,
                Money::toMinor($data['amount']),
                (bool) ($data['restock_items'] ?? false),
                $data['reason'] ?? null,
                [],
                $request->user()?->id,
            );

            return back()->with('success', 'Refund issued successfully.');
        } catch (RuntimeException $e) {
            return back()->with('error', $e->getMessage());
        }
    }

    public function addNote(Request $request, Order $order): RedirectResponse
    {
        $data = $request->validate([
            'note' => ['required', 'string', 'max:1000'],
            'visibility' => ['required', 'in:private,customer'],
        ]);

        OrderNote::query()->create([
            'order_id' => $order->id,
            'user_id' => $request->user()?->id,
            'visibility' => $data['visibility'],
            'note' => $data['note'],
            'created_at' => now(),
        ]);

        return back()->with('success', 'Order note added.');
    }
}
