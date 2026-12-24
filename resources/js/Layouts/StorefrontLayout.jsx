import React, { useState } from 'react';
import { Link, usePage } from '@inertiajs/react';
import { Menu, Search, ShoppingBag, User, X } from 'lucide-react';

export default function StorefrontLayout({ children }) {
    const { store, navCategories = [], cartCount = 0, auth, flash } = usePage().props;
    const [menuOpen, setMenuOpen] = useState(false);

    return (
        <div className="sf-shell">
            {store?.announcement_text && (
                <div className="sf-announcement">{store.announcement_text}</div>
            )}

            <header className="sf-header">
                <div className="sf-header-inner">
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <button
                            type="button"
                            className="sf-icon-btn"
                            aria-label="Toggle menu"
                            onClick={() => setMenuOpen((v) => !v)}
                        >
                            {menuOpen ? <X size={20} /> : <Menu size={20} />}
                        </button>
                        <Link href="/track-order" className="sf-icon-btn" style={{ fontSize: 12, display: 'none' }}>
                            Track
                        </Link>
                    </div>

                    <Link href="/" className="sf-wordmark">
                        {store?.name || 'Auliro'}
                    </Link>

                    <div className="sf-header-actions">
                        <Link href="/shop" className="sf-icon-btn" aria-label="Search & Shop">
                            <Search size={19} />
                        </Link>
                        <Link
                            href={auth?.user ? (auth.user.can_access_admin ? '/admin' : '/account') : '/login'}
                            className="sf-icon-btn"
                            aria-label="Account"
                        >
                            <User size={19} />
                        </Link>
                        <Link href="/cart" className="sf-icon-btn" aria-label={`Bag (${cartCount})`}>
                            <ShoppingBag size={19} />
                            <span className="sf-bag-count">{cartCount}</span>
                        </Link>
                    </div>
                </div>

                <nav className="sf-nav-bar" aria-label="Primary categories">
                    <div className="sf-nav-list">
                        <Link href="/shop">Shop All</Link>
                        {navCategories.map((cat) => (
                            <Link key={cat.id} href={`/collections/${cat.slug}`}>
                                {cat.name}
                            </Link>
                        ))}
                        <Link href="/track-order">Track Order</Link>
                    </div>
                </nav>

                {menuOpen && (
                    <div className="sf-mobile-drawer">
                        <Link href="/shop" onClick={() => setMenuOpen(false)}>Shop All</Link>
                        {navCategories.map((cat) => (
                            <Link key={cat.id} href={`/collections/${cat.slug}`} onClick={() => setMenuOpen(false)}>
                                {cat.name}
                            </Link>
                        ))}
                        <Link href="/track-order" onClick={() => setMenuOpen(false)}>Track Order</Link>
                        <Link href={auth?.user ? '/account' : '/login'} onClick={() => setMenuOpen(false)}>
                            {auth?.user ? 'My Account' : 'Sign In / Register'}
                        </Link>
                        {auth?.user?.can_access_admin && (
                            <Link href="/admin" onClick={() => setMenuOpen(false)}>Admin Dashboard</Link>
                        )}
                    </div>
                )}
            </header>

            {flash?.success && (
                <div className="sf-container">
                    <div className="sf-flash" role="status">{flash.success}</div>
                </div>
            )}
            {flash?.error && (
                <div className="sf-container">
                    <div className="sf-flash sf-flash-error" role="alert">{flash.error}</div>
                </div>
            )}
            {flash?.notice && (
                <div className="sf-container">
                    <div className="sf-flash" role="status">{flash.notice}</div>
                </div>
            )}

            <main className="sf-main">{children}</main>

            <footer className="sf-footer">
                <div className="sf-container">
                    <div className="sf-footer-grid">
                        <div>
                            <div style={{ fontFamily: 'var(--sf-font-serif)', fontSize: 22, letterSpacing: '0.12em', color: 'var(--sf-ink)', marginBottom: 8 }}>
                                {store?.name || 'AULIRO'}
                            </div>
                            <p style={{ margin: 0 }}>{store?.tagline || 'Quiet Fashion & Everyday Craft'}</p>
                            <p style={{ margin: '8px 0 0' }}>{store?.address}</p>
                        </div>
                        <div>
                            <div style={{ color: 'var(--sf-ink)', fontWeight: 600, marginBottom: 8 }}>Shop</div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                                {navCategories.slice(0, 4).map((c) => (
                                    <Link key={c.id} href={`/collections/${c.slug}`}>{c.name}</Link>
                                ))}
                            </div>
                        </div>
                        <div>
                            <div style={{ color: 'var(--sf-ink)', fontWeight: 600, marginBottom: 8 }}>Customer Care</div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                                <Link href="/track-order">Track Your Order</Link>
                                <Link href="/pages/delivery-exchange">Delivery & Exchange</Link>
                                <Link href="/pages/faqs">FAQs</Link>
                                <Link href="/pages/privacy-policy">Privacy Policy</Link>
                            </div>
                        </div>
                        <div>
                            <div style={{ color: 'var(--sf-ink)', fontWeight: 600, marginBottom: 8 }}>Contact</div>
                            <p style={{ margin: '0 0 4px' }}>{store?.phone}</p>
                            <p style={{ margin: 0 }}>{store?.email}</p>
                        </div>
                    </div>
                    <div style={{ paddingTop: 16, display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8, fontSize: 12 }}>
                        <span>© {new Date().getFullYear()} {store?.name || 'Auliro'}. Demo store — Bangladesh Commerce.</span>
                        <span>Cash on Delivery nationwide · Prices in BDT (৳)</span>
                    </div>
                </div>
            </footer>
        </div>
    );
}
