import React, { useEffect, useState } from 'react';
import { Link, usePage } from '@inertiajs/react';
import { Menu, Search, ShoppingBag, User, X } from 'lucide-react';
import CartDrawer from '../Components/CartDrawer';

export default function StorefrontLayout({ children }) {
    const { store, navCategories = [], cartCount = 0, cartSummary, auth, flash } = usePage().props;
    const [menuOpen, setMenuOpen] = useState(false);
    const [cartOpen, setCartOpen] = useState(false);

    useEffect(() => {
        if (flash?.open_cart) {
            setCartOpen(true);
        }
    }, [flash?.open_cart]);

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
                        <button
                            type="button"
                            className="sf-icon-btn"
                            aria-label={`Bag (${cartCount})`}
                            onClick={() => setCartOpen(true)}
                        >
                            <ShoppingBag size={19} />
                            <span className="sf-bag-count">{cartCount}</span>
                        </button>
                    </div>
                </div>

                <nav className="sf-nav-bar" aria-label="Primary categories">
                    <div className="sf-nav-list">
                        <Link href="/shop">Shop All</Link>
                        {navCategories.slice(0, 7).map((cat) => (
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
                            <div style={{ fontFamily: 'var(--sf-font-brand)', fontSize: 24, letterSpacing: '0.2em', color: '#FFFFFF', marginBottom: 10 }}>
                                {store?.name || 'AULIRO'}
                            </div>
                            <p style={{ margin: 0, color: '#E2E8F0' }}>{store?.tagline || 'Quiet Fashion & Everyday Craft'}</p>
                            <p style={{ margin: '10px 0 0', color: '#94A3B8', fontSize: 12 }}>{store?.address}</p>
                        </div>
                        <div>
                            <div style={{ color: '#FFFFFF', fontWeight: 600, letterSpacing: '0.12em', textTransform: 'uppercase', fontSize: 11, marginBottom: 12 }}>Shop</div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                                {navCategories.slice(0, 5).map((c) => (
                                    <Link key={c.id} href={`/collections/${c.slug}`}>{c.name}</Link>
                                ))}
                            </div>
                        </div>
                        <div>
                            <div style={{ color: '#FFFFFF', fontWeight: 600, letterSpacing: '0.12em', textTransform: 'uppercase', fontSize: 11, marginBottom: 12 }}>Customer Care</div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                                <Link href="/track-order">Track Your Order</Link>
                                <Link href="/pages/delivery-exchange">Delivery & Exchange</Link>
                                <Link href="/pages/faqs">FAQs</Link>
                                <Link href="/pages/privacy-policy">Privacy Policy</Link>
                            </div>
                        </div>
                        <div>
                            <div style={{ color: '#FFFFFF', fontWeight: 600, letterSpacing: '0.12em', textTransform: 'uppercase', fontSize: 11, marginBottom: 12 }}>Studio & Support</div>
                            <p style={{ margin: '0 0 6px' }}>{store?.phone}</p>
                            <p style={{ margin: '0 0 12px' }}>{store?.email}</p>
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, fontSize: 11 }}>
                                <span style={{ border: '1px solid rgba(255,255,255,0.28)', color: '#E5E5E5', padding: '3px 8px' }}>COD</span>
                                <span style={{ border: '1px solid rgba(255,255,255,0.28)', color: '#E5E5E5', padding: '3px 8px' }}>bKash</span>
                                <span style={{ border: '1px solid rgba(255,255,255,0.28)', color: '#E5E5E5', padding: '3px 8px' }}>Bank</span>
                            </div>
                        </div>
                    </div>
                    <div style={{ paddingTop: 18, display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8, fontSize: 11, letterSpacing: '0.08em', textTransform: 'uppercase', color: '#94A3B8' }}>
                        <span>© {new Date().getFullYear()} {store?.name || 'Auliro'} Atelier · Dhaka</span>
                        <span>Complimentary Care · Nationwide COD · BDT (৳)</span>
                    </div>
                </div>
            </footer>

            <CartDrawer
                open={cartOpen}
                onClose={() => setCartOpen(false)}
                cartCount={cartCount}
                cartSummary={cartSummary}
            />
        </div>
    );
}
