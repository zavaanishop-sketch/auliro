import React, { useState } from 'react';
import { Link, router, usePage } from '@inertiajs/react';
import {
    BarChart3, ExternalLink, FileText, Home, Image, LayoutDashboard, LogOut, Menu, Package,
    Settings, ShoppingCart, Tag, Users, Warehouse,
} from 'lucide-react';

const navItems = [
    { label: 'Dashboard', href: '/admin', icon: LayoutDashboard, exact: true },
    { label: 'Orders', href: '/admin/orders', icon: ShoppingCart },
    { label: 'Products', href: '/admin/products', icon: Package },
    {
        label: 'Media',
        href: '/admin/media',
        icon: Image,
        children: [
            { label: 'Library', href: '/admin/media', exact: true },
            { label: 'Add Media File', href: '/admin/media/create', exact: true },
        ],
    },
    {
        label: 'Pages',
        href: '/admin/pages',
        icon: FileText,
        children: [
            { label: 'All Pages', href: '/admin/pages', exact: true },
            { label: 'Add Page', href: '/admin/pages/create', exact: true },
        ],
    },
    { label: 'Inventory', href: '/admin/inventory', icon: Warehouse },
    { label: 'Coupons', href: '/admin/coupons', icon: Tag },
    { label: 'Customers', href: '/admin/customers', icon: Users },
    { label: 'Homepage', href: '/admin/appearance/homepage', icon: Home },
    { label: 'Analytics', href: '/admin/analytics', icon: BarChart3 },
    { label: 'Settings', href: '/admin/settings', icon: Settings },
];

export default function AdminLayout({ title, children }) {
    const { url, props } = usePage();
    const { auth, flash, store } = props;
    const [sidebarOpen, setSidebarOpen] = useState(false);

    const isActive = (item) => {
        if (item.exact) return url.split('?')[0] === item.href;
        return url.startsWith(item.href);
    };

    const [expandedMenu, setExpandedMenu] = useState(null);

    return (
        <div className="adm-shell">
            <header className="adm-topbar">
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <button
                        type="button"
                        onClick={() => setSidebarOpen((v) => !v)}
                        aria-label="Toggle admin menu"
                    >
                        <Menu size={16} />
                    </button>
                    <Link href="/admin" style={{ fontWeight: 600 }}>{store?.name || 'Auliro'}</Link>
                    <Link href="/" target="_blank">
                        <ExternalLink size={13} />
                        Visit Store
                    </Link>
                    <Link href="/admin/products/create">+ New Product</Link>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span>{auth?.user?.name}</span>
                    <button
                        type="button"
                        onClick={() => router.post('/logout')}
                        aria-label="Log out"
                    >
                        <LogOut size={14} />
                        Log out
                    </button>
                </div>
            </header>

            <div className="adm-body">
                <aside className={`adm-sidebar ${sidebarOpen ? 'open' : ''}`}>
                    {navItems.map((item) => {
                        const Icon = item.icon;
                        const active = isActive(item);
                        const hasChildren = Boolean(item.children?.length);
                        const showChildren = hasChildren && (active || expandedMenu === item.label);
                        return (
                            <div key={item.href}>
                                <Link
                                    href={item.href}
                                    className={`adm-nav-item ${active ? 'active' : ''}`}
                                    onClick={() => {
                                        if (hasChildren) {
                                            setExpandedMenu(showChildren ? null : item.label);
                                        } else {
                                            setSidebarOpen(false);
                                        }
                                    }}
                                >
                                    <Icon size={16} />
                                    <span>{item.label}</span>
                                </Link>
                                {showChildren && (
                                    <div className="adm-submenu">
                                        {item.children.map((sub) => (
                                            <Link
                                                key={sub.href}
                                                href={sub.href}
                                                className={`adm-submenu-item ${url.split('?')[0] === sub.href ? 'active' : ''}`}
                                                onClick={() => setSidebarOpen(false)}
                                            >
                                                {sub.label}
                                            </Link>
                                        ))}
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </aside>

                <main className="adm-content">
                    {title && (
                        <div className="adm-page-title">
                            <h1>{title}</h1>
                        </div>
                    )}

                    {flash?.success && <div className="adm-notice">{flash.success}</div>}
                    {flash?.error && <div className="adm-notice adm-notice-error">{flash.error}</div>}

                    {children}
                </main>
            </div>
        </div>
    );
}
