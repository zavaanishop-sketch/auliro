<?php

use App\Http\Controllers\AccountController;
use App\Http\Controllers\Admin\AttributeController as AdminAttributeController;
use App\Http\Controllers\Admin\BrandController as AdminBrandController;
use App\Http\Controllers\Admin\CategoryController as AdminCategoryController;
use App\Http\Controllers\Admin\CouponController as AdminCouponController;
use App\Http\Controllers\Admin\DashboardController as AdminDashboardController;
use App\Http\Controllers\Admin\MediaController as AdminMediaController;
use App\Http\Controllers\Admin\OrderController as AdminOrderController;
use App\Http\Controllers\Admin\PageController as AdminPageController;
use App\Http\Controllers\Admin\ProductController as AdminProductController;
use App\Http\Controllers\Admin\ShippingController as AdminShippingController;
use App\Http\Controllers\Admin\StoreAdminController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\CartController;
use App\Http\Controllers\CheckoutController;
use App\Http\Controllers\StorefrontController;
use Illuminate\Support\Facades\Route;

// Public Storefront
Route::get('/', [StorefrontController::class, 'home'])->name('home');
Route::get('/shop', [StorefrontController::class, 'collection'])->name('collection.all');
Route::get('/collections/{slug}', [StorefrontController::class, 'collection'])->name('collection.show');
Route::get('/product-category/{slug}', [StorefrontController::class, 'collection'])->name('product-category.show');
Route::get('/brand/{slug}', [StorefrontController::class, 'brand'])->name('brand.show');
Route::get('/search', [StorefrontController::class, 'collection'])->name('search');
Route::get('/search/suggestions', [StorefrontController::class, 'searchSuggestions'])->name('search.suggestions');
Route::get('/products/{slug}', [StorefrontController::class, 'product'])->name('product.show');
Route::get('/pages/{slug}', [StorefrontController::class, 'page'])->name('page.show');
Route::get('/track-order', [StorefrontController::class, 'trackOrder'])
    ->middleware('throttle:30,1')
    ->name('track-order');

// Cart & Buy Now
Route::get('/cart', [CartController::class, 'index'])->name('cart.index');
Route::post('/cart/add', [CartController::class, 'add'])->name('cart.add');
Route::patch('/cart/items/{itemId}', [CartController::class, 'update'])->name('cart.update');
Route::delete('/cart/items/{itemId}', [CartController::class, 'remove'])->name('cart.remove');
Route::post('/cart/coupon', [CartController::class, 'applyCoupon'])->name('cart.coupon.apply');
Route::delete('/cart/coupon', [CartController::class, 'removeCoupon'])->name('cart.coupon.remove');

// Guest One-Page Checkout
Route::get('/checkout', [CheckoutController::class, 'index'])->name('checkout.index');
Route::get('/checkout/quote', [CheckoutController::class, 'quote'])->name('checkout.quote');
Route::post('/checkout', [CheckoutController::class, 'store'])->name('checkout.store');
Route::get('/checkout/confirmation/{orderNumber}', [CheckoutController::class, 'confirmation'])->name('checkout.confirmation');

// Authentication
Route::middleware('guest')->group(function (): void {
    Route::get('/login', [AuthController::class, 'showLogin'])->name('login');
    Route::post('/login', [AuthController::class, 'login'])->name('login.attempt');
    Route::get('/register', [AuthController::class, 'showRegister'])->name('register');
    Route::post('/register', [AuthController::class, 'register'])->name('register.store');
});
Route::post('/logout', [AuthController::class, 'logout'])->middleware('auth')->name('logout');

// Customer Account
Route::middleware('auth')->prefix('account')->name('account.')->group(function (): void {
    Route::get('/', [AccountController::class, 'index'])->name('index');
    Route::get('/orders/{orderNumber}', [AccountController::class, 'showOrder'])->name('orders.show');
});

// WordPress / WooCommerce-style Admin Panel (/admin)
Route::middleware(['auth', 'permission:admin.access'])->prefix('admin')->name('admin.')->group(function (): void {
    Route::get('/', [AdminDashboardController::class, 'index'])->name('dashboard');

    // Products
    Route::middleware('permission:products.view')->group(function (): void {
        Route::get('/products', [AdminProductController::class, 'index'])->name('products.index');
    });
    Route::middleware('permission:products.manage')->group(function (): void {
        Route::get('/products/categories', [AdminCategoryController::class, 'index'])->name('products.categories.index');
        Route::post('/products/categories', [AdminCategoryController::class, 'store'])->name('products.categories.store');
        Route::put('/products/categories/{category}', [AdminCategoryController::class, 'update'])->name('products.categories.update');
        Route::delete('/products/categories/{category}', [AdminCategoryController::class, 'destroy'])->name('products.categories.destroy');
        Route::get('/products/brands', [AdminBrandController::class, 'index'])->name('products.brands.index');
        Route::post('/products/brands', [AdminBrandController::class, 'store'])->name('products.brands.store');
        Route::put('/products/brands/{brand}', [AdminBrandController::class, 'update'])->name('products.brands.update');
        Route::delete('/products/brands/{brand}', [AdminBrandController::class, 'destroy'])->name('products.brands.destroy');
        Route::get('/products/attributes', [AdminAttributeController::class, 'index'])->name('products.attributes.index');
        Route::post('/products/attributes', [AdminAttributeController::class, 'store'])->name('products.attributes.store');
        Route::put('/products/attributes/{attribute}', [AdminAttributeController::class, 'update'])->name('products.attributes.update');
        Route::delete('/products/attributes/{attribute}', [AdminAttributeController::class, 'destroy'])->name('products.attributes.destroy');
        Route::post('/products/attributes/{attribute}/terms', [AdminAttributeController::class, 'storeTerm'])->name('products.attributes.terms.store');
        Route::put('/products/attributes/{attribute}/terms/{term}', [AdminAttributeController::class, 'updateTerm'])->name('products.attributes.terms.update');
        Route::delete('/products/attributes/{attribute}/terms/{term}', [AdminAttributeController::class, 'destroyTerm'])->name('products.attributes.terms.destroy');
        Route::post('/products/bulk', [AdminProductController::class, 'bulk'])->name('products.bulk');
        Route::post('/products/{product}/duplicate', [AdminProductController::class, 'duplicate'])->name('products.duplicate');
        Route::post('/products/{id}/restore', [AdminProductController::class, 'restore'])->name('products.restore');
        Route::get('/products/create', [AdminProductController::class, 'create'])->name('products.create');
        Route::post('/products', [AdminProductController::class, 'store'])->name('products.store');
        Route::get('/products/{product}/edit', [AdminProductController::class, 'edit'])->name('products.edit');
        Route::put('/products/{product}', [AdminProductController::class, 'update'])->name('products.update');
        Route::delete('/products/{product}', [AdminProductController::class, 'destroy'])->name('products.destroy');
    });

    // eCommerce (Shipping Zones, Per-KG, Free Shipping Rules)
    Route::middleware('permission:settings.manage')->prefix('ecommerce')->name('ecommerce.')->group(function (): void {
        Route::get('/shipping', [AdminShippingController::class, 'index'])->name('shipping.index');
        Route::post('/shipping/zones', [AdminShippingController::class, 'storeZone'])->name('shipping.zones.store');
        Route::put('/shipping/methods/{method}', [AdminShippingController::class, 'updateMethod'])->name('shipping.methods.update');
        Route::delete('/shipping/zones/{zone}', [AdminShippingController::class, 'destroyZone'])->name('shipping.zones.destroy');
        Route::get('/free-shipping', [AdminShippingController::class, 'freeShipping'])->name('free-shipping.index');
        Route::post('/free-shipping', [AdminShippingController::class, 'storeFreeShipping'])->name('free-shipping.store');
        Route::delete('/free-shipping/{rule}', [AdminShippingController::class, 'destroyFreeShipping'])->name('free-shipping.destroy');
    });

    // Orders
    Route::middleware('permission:orders.view')->group(function (): void {
        Route::get('/orders', [AdminOrderController::class, 'index'])->name('orders.index');
        Route::get('/orders/{order}', [AdminOrderController::class, 'show'])->name('orders.show');
    });
    Route::middleware('permission:orders.manage')->group(function (): void {
        Route::patch('/orders/{order}/status', [AdminOrderController::class, 'updateStatus'])->name('orders.status');
        Route::post('/orders/{order}/payments', [AdminOrderController::class, 'recordPayment'])->name('orders.payments');
        Route::post('/orders/{order}/notes', [AdminOrderController::class, 'addNote'])->name('orders.notes');
    });
    Route::middleware('permission:orders.refund')->group(function (): void {
        Route::post('/orders/{order}/refund', [AdminOrderController::class, 'refund'])->name('orders.refund');
    });

    // Media Library (WordPress-style)
    Route::get('/media', [AdminMediaController::class, 'index'])->name('media.index');
    Route::get('/media/create', [AdminMediaController::class, 'create'])->name('media.create');
    Route::post('/media', [AdminMediaController::class, 'store'])->name('media.store');
    Route::patch('/media/{media}', [AdminMediaController::class, 'update'])->name('media.update');
    Route::delete('/media/{media}', [AdminMediaController::class, 'destroy'])->name('media.destroy');

    // Pages & Elementor-style Visual Drag-and-Drop Page Builder
    Route::get('/pages', [AdminPageController::class, 'index'])->name('pages.index');
    Route::get('/pages/create', [AdminPageController::class, 'create'])->name('pages.create');
    Route::post('/pages', [AdminPageController::class, 'store'])->name('pages.store');
    Route::get('/pages/{page}/builder', [AdminPageController::class, 'builder'])->name('pages.builder');
    Route::put('/pages/{page}/builder', [AdminPageController::class, 'updateBuilder'])->name('pages.builder.update');
    Route::post('/pages/{page}/duplicate', [AdminPageController::class, 'duplicate'])->name('pages.duplicate');
    Route::delete('/pages/{page}', [AdminPageController::class, 'destroy'])->name('pages.destroy');

    // Operations, Marketing, Appearance, Analytics & Settings
    Route::get('/inventory', [StoreAdminController::class, 'inventory'])
        ->middleware('permission:inventory.manage')
        ->name('inventory.index');
    Route::get('/customers', [StoreAdminController::class, 'customers'])
        ->middleware('permission:customers.view')
        ->name('customers.index');
    Route::middleware('permission:marketing.manage')->group(function (): void {
        Route::get('/coupons', [AdminCouponController::class, 'index'])->name('coupons.index');
        Route::get('/coupons/create', [AdminCouponController::class, 'create'])->name('coupons.create');
        Route::post('/coupons', [AdminCouponController::class, 'store'])->name('coupons.store');
        Route::post('/coupons/bulk', [AdminCouponController::class, 'bulk'])->name('coupons.bulk');
        Route::get('/coupons/{coupon}/edit', [AdminCouponController::class, 'edit'])->name('coupons.edit');
        Route::put('/coupons/{coupon}', [AdminCouponController::class, 'update'])->name('coupons.update');
        Route::delete('/coupons/{coupon}', [AdminCouponController::class, 'destroy'])->name('coupons.destroy');
    });
    Route::get('/appearance/homepage', [StoreAdminController::class, 'homepage'])
        ->middleware('permission:appearance.manage')
        ->name('appearance.homepage');
    Route::put('/appearance/homepage', [StoreAdminController::class, 'updateHomepage'])
        ->middleware('permission:appearance.manage')
        ->name('appearance.homepage.update');
    Route::get('/analytics', [StoreAdminController::class, 'analytics'])
        ->middleware('permission:reports.view')
        ->name('analytics.index');
    Route::get('/settings', [StoreAdminController::class, 'settings'])
        ->middleware('permission:settings.manage')
        ->name('settings.index');
    Route::put('/settings', [StoreAdminController::class, 'updateSettings'])
        ->middleware('permission:settings.manage')
        ->name('settings.update');
});
