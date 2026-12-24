<?php

namespace App\Http\Middleware;

use App\Models\Category;
use App\Models\Setting;
use App\Services\CartService;
use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    protected $rootView = 'app';

    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        $user = $request->user();

        return [
            ...parent::share($request),
            'auth' => [
                'user' => $user ? [
                    'id' => $user->id,
                    'name' => $user->name,
                    'email' => $user->email,
                    'phone' => $user->phone,
                    'roles' => $user->roleSlugs(),
                    'can_access_admin' => $user->canAccessAdmin(),
                ] : null,
            ],
            'store' => [
                'name' => Setting::getValue('store', 'name', 'Auliro'),
                'tagline' => Setting::getValue('store', 'tagline', 'Quiet Fashion & Everyday Craft'),
                'currency' => Setting::getValue('store', 'currency', 'BDT'),
                'timezone' => 'Asia/Dhaka',
                'announcement_text' => Setting::getValue('store', 'announcement_active', true)
                    ? Setting::getValue('store', 'announcement_text', '')
                    : '',
                'phone' => Setting::getValue('store', 'phone', '+880 1700-000000'),
                'email' => Setting::getValue('store', 'email', 'hello@auliro.example'),
                'address' => Setting::getValue('store', 'address', 'Dhaka, Bangladesh'),
            ],
            'navCategories' => fn () => Category::query()
                ->where('is_active', true)
                ->whereNull('parent_id')
                ->orderBy('sort_order')
                ->get(['id', 'name', 'name_bn', 'slug']),
            'cartCount' => fn () => app(CartService::class)->itemCount($request),
            'flash' => [
                'success' => fn () => $request->session()->get('success'),
                'error' => fn () => $request->session()->get('error'),
                'notice' => fn () => $request->session()->get('notice'),
            ],
        ];
    }
}
