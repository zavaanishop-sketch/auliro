<?php

namespace Database\Seeders;

use App\Models\Permission;
use App\Models\Role;
use Illuminate\Database\Seeder;

class RbacSeeder extends Seeder
{
    public function run(): void
    {
        $permissions = [
            ['slug' => 'admin.access', 'name' => 'Access Admin Panel', 'group' => 'admin'],
            ['slug' => 'products.view', 'name' => 'View Products', 'group' => 'catalog'],
            ['slug' => 'products.manage', 'name' => 'Create & Edit Products', 'group' => 'catalog'],
            ['slug' => 'inventory.manage', 'name' => 'Manage Inventory', 'group' => 'catalog'],
            ['slug' => 'reviews.moderate', 'name' => 'Moderate Reviews', 'group' => 'catalog'],
            ['slug' => 'orders.view', 'name' => 'View Orders', 'group' => 'orders'],
            ['slug' => 'orders.manage', 'name' => 'Process & Edit Orders', 'group' => 'orders'],
            ['slug' => 'orders.refund', 'name' => 'Issue Refunds', 'group' => 'orders'],
            ['slug' => 'warehouse.manage', 'name' => 'Manage Shipments & Couriers', 'group' => 'orders'],
            ['slug' => 'customers.view', 'name' => 'View Customers', 'group' => 'customers'],
            ['slug' => 'marketing.manage', 'name' => 'Manage Coupons & Campaigns', 'group' => 'marketing'],
            ['slug' => 'content.manage', 'name' => 'Manage Posts, Pages & Media', 'group' => 'content'],
            ['slug' => 'appearance.manage', 'name' => 'Manage Theme, Menus & Homepage', 'group' => 'appearance'],
            ['slug' => 'reports.view', 'name' => 'View Analytics & Reports', 'group' => 'reports'],
            ['slug' => 'finance.reconcile', 'name' => 'Reconcile COD & Payments', 'group' => 'reports'],
            ['slug' => 'settings.manage', 'name' => 'Manage Store & Gateway Settings', 'group' => 'settings'],
            ['slug' => 'users.manage', 'name' => 'Manage Users & Roles', 'group' => 'settings'],
            ['slug' => 'integrations.manage', 'name' => 'Manage API Keys & Webhooks', 'group' => 'settings'],
        ];

        $permIds = [];
        foreach ($permissions as $p) {
            $perm = Permission::query()->updateOrCreate(['slug' => $p['slug']], $p);
            $permIds[$p['slug']] = $perm->id;
        }

        $roles = [
            'administrator' => [
                'name' => 'Administrator',
                'description' => 'Full access to all store settings, users, orders, and integrations.',
                'permissions' => array_keys($permIds),
            ],
            'shop-manager' => [
                'name' => 'Shop Manager',
                'description' => 'Daily commerce operations without user/system destruction.',
                'permissions' => [
                    'admin.access', 'products.view', 'products.manage', 'inventory.manage', 'reviews.moderate',
                    'orders.view', 'orders.manage', 'orders.refund', 'warehouse.manage', 'customers.view',
                    'marketing.manage', 'content.manage', 'appearance.manage', 'reports.view', 'finance.reconcile',
                ],
            ],
            'product-editor' => [
                'name' => 'Product Editor',
                'description' => 'Manage catalog, categories, attributes, tags, and media.',
                'permissions' => ['admin.access', 'products.view', 'products.manage', 'inventory.manage', 'reviews.moderate'],
            ],
            'order-agent' => [
                'name' => 'Order Agent',
                'description' => 'Confirm and process customer orders. Cannot change gateway settings or issue refunds.',
                'permissions' => ['admin.access', 'orders.view', 'orders.manage', 'customers.view'],
            ],
            'warehouse' => [
                'name' => 'Warehouse',
                'description' => 'Packing, courier booking, dispatch, and stock counts.',
                'permissions' => ['admin.access', 'orders.view', 'warehouse.manage', 'inventory.manage'],
            ],
            'finance' => [
                'name' => 'Finance',
                'description' => 'Payment verification, COD settlement, refunds, and financial reports.',
                'permissions' => ['admin.access', 'orders.view', 'orders.refund', 'reports.view', 'finance.reconcile'],
            ],
            'support' => [
                'name' => 'Support',
                'description' => 'View orders and customers to assist with inquiries.',
                'permissions' => ['admin.access', 'orders.view', 'customers.view', 'reviews.moderate'],
            ],
            'content-editor' => [
                'name' => 'Content Editor',
                'description' => 'Manage posts, pages, banners, and homepage editorial sections.',
                'permissions' => ['admin.access', 'content.manage', 'appearance.manage'],
            ],
            'customer' => [
                'name' => 'Customer',
                'description' => 'Storefront shopper account.',
                'permissions' => [],
            ],
        ];

        foreach ($roles as $slug => $data) {
            $role = Role::query()->updateOrCreate(
                ['slug' => $slug],
                ['name' => $data['name'], 'description' => $data['description'], 'is_system' => true]
            );
            $ids = array_map(fn ($p) => $permIds[$p], $data['permissions']);
            $role->permissions()->sync($ids);
        }
    }
}
