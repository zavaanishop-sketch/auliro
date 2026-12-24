import React, { useEffect } from 'react';
import { Link, router } from '@inertiajs/react';
import { ShoppingBag, Trash2, X } from 'lucide-react';

export default function CartDrawer({ open, onClose, cartCount = 0, cartSummary }) {
    const lines = cartSummary?.lines || [];
    const subtotalFormatted = cartSummary?.subtotal_formatted
        || `৳${Math.round((cartSummary?.subtotal_minor || 0) / 100).toLocaleString('en-IN')}`;

    useEffect(() => {
        if (!open) return;
        const onKey = (e) => { if (e.key === 'Escape') onClose(); };
        document.addEventListener('keydown', onKey);
        const prevOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        return () => {
            document.removeEventListener('keydown', onKey);
            document.body.style.overflow = prevOverflow;
        };
    }, [open, onClose]);

    const updateQty = (itemId, quantity) => {
        if (quantity < 1) {
            router.delete(`/cart/items/${itemId}`, { preserveScroll: true });
            return;
        }
        router.patch(`/cart/items/${itemId}`, { quantity }, { preserveScroll: true });
    };

    const removeItem = (itemId) => {
        router.delete(`/cart/items/${itemId}`, { preserveScroll: true });
    };

    return (
        <div
            aria-hidden={!open}
            style={{
                position: 'fixed',
                inset: 0,
                zIndex: 100,
                pointerEvents: open ? 'auto' : 'none',
            }}
        >
            {/* Backdrop */}
            <div
                onClick={onClose}
                style={{
                    position: 'absolute',
                    inset: 0,
                    background: 'rgba(15, 23, 42, 0.48)',
                    opacity: open ? 1 : 0,
                    transition: 'opacity 0.25s ease',
                }}
            />

            {/* Slide-in Right Panel */}
            <aside
                role="dialog"
                aria-modal="true"
                aria-label="Shopping Cart"
                style={{
                    position: 'absolute',
                    top: 0,
                    right: 0,
                    bottom: 0,
                    width: 'min(410px, 100vw)',
                    background: '#FFFFFF',
                    color: '#0F172A',
                    display: 'flex',
                    flexDirection: 'column',
                    boxShadow: '-12px 0 40px rgba(0, 0, 0, 0.18)',
                    transform: open ? 'translateX(0)' : 'translateX(100%)',
                    transition: 'transform 0.28s cubic-bezier(0.22, 1, 0.36, 1)',
                }}
            >
                {/* Header */}
                <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '16px 20px',
                    borderBottom: '1px solid #E2E8F0',
                }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 15, fontWeight: 600 }}>
                        <ShoppingBag size={18} />
                        <span>Shopping Cart ({cartCount})</span>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close cart drawer"
                        style={{
                            border: 0,
                            background: 'transparent',
                            color: '#334155',
                            cursor: 'pointer',
                            padding: 4,
                            display: 'inline-flex',
                        }}
                    >
                        <X size={20} />
                    </button>
                </div>

                {/* Items */}
                <div style={{ flex: 1, overflowY: 'auto', padding: '8px 20px' }}>
                    {lines.length === 0 ? (
                        <div style={{ textAlign: 'center', padding: '64px 16px', color: '#64748B' }}>
                            <ShoppingBag size={36} strokeWidth={1.3} style={{ margin: '0 auto 12px', color: '#CBD5E1' }} />
                            <div style={{ fontSize: 14, marginBottom: 18 }}>Your cart is currently empty.</div>
                            <button
                                type="button"
                                onClick={() => {
                                    onClose();
                                    router.visit('/shop');
                                }}
                                style={{
                                    padding: '10px 22px',
                                    background: '#F2802E',
                                    color: '#FFFFFF',
                                    border: 0,
                                    fontSize: 12,
                                    fontWeight: 600,
                                    letterSpacing: '0.12em',
                                    textTransform: 'uppercase',
                                    cursor: 'pointer',
                                }}
                            >
                                Continue Shopping
                            </button>
                        </div>
                    ) : (
                        lines.map((line) => (
                            <div
                                key={line.cart_item_id}
                                style={{
                                    display: 'grid',
                                    gridTemplateColumns: '70px 1fr',
                                    gap: 14,
                                    padding: '14px 0',
                                    borderBottom: '1px solid #F1F5F9',
                                }}
                            >
                                <Link
                                    href={`/products/${line.slug}`}
                                    onClick={onClose}
                                    style={{
                                        width: 70,
                                        height: 86,
                                        background: '#F1F5F9',
                                        overflow: 'hidden',
                                        display: 'block',
                                    }}
                                >
                                    {line.image_url && (
                                        <img
                                            src={line.image_url}
                                            alt={line.title}
                                            style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top center', display: 'block' }}
                                        />
                                    )}
                                </Link>

                                <div style={{ minWidth: 0, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                                    <div>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                                            <Link
                                                href={`/products/${line.slug}`}
                                                onClick={onClose}
                                                style={{ fontSize: 13, fontWeight: 500, color: '#0F172A', lineHeight: 1.35 }}
                                            >
                                                {line.title}
                                            </Link>
                                            <button
                                                type="button"
                                                onClick={() => removeItem(line.cart_item_id)}
                                                aria-label={`Remove ${line.title}`}
                                                style={{ border: 0, background: 'transparent', color: '#94A3B8', cursor: 'pointer', padding: 2, flexShrink: 0 }}
                                            >
                                                <Trash2 size={14} />
                                            </button>
                                        </div>
                                        {line.variant_label && (
                                            <div style={{ fontSize: 11.5, color: '#64748B', marginTop: 2 }}>{line.variant_label}</div>
                                        )}
                                    </div>

                                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 8 }}>
                                        <div style={{ display: 'inline-flex', alignItems: 'center', border: '1px solid #E2E8F0', height: 30 }}>
                                            <button
                                                type="button"
                                                onClick={() => updateQty(line.cart_item_id, line.quantity - 1)}
                                                aria-label="Decrease quantity"
                                                style={{ width: 26, height: '100%', border: 0, background: '#F8FAFC', cursor: 'pointer', fontSize: 14, color: '#0F172A' }}
                                            >
                                                −
                                            </button>
                                            <span style={{ width: 28, textAlign: 'center', fontSize: 12.5, fontWeight: 500 }}>{line.quantity}</span>
                                            <button
                                                type="button"
                                                onClick={() => updateQty(line.cart_item_id, line.quantity + 1)}
                                                aria-label="Increase quantity"
                                                style={{ width: 26, height: '100%', border: 0, background: '#F8FAFC', cursor: 'pointer', fontSize: 14, color: '#0F172A' }}
                                            >
                                                +
                                            </button>
                                        </div>

                                        <div style={{ fontSize: 13.5, fontWeight: 700, color: '#0F172A' }}>
                                            ৳{Math.round((line.subtotal_minor || 0) / 100).toLocaleString('en-IN')}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>

                {/* Sticky Footer */}
                {lines.length > 0 && (
                    <div style={{
                        padding: '16px 20px 20px',
                        borderTop: '1px solid #E2E8F0',
                        background: '#F8FAFC',
                    }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                            <span style={{ fontSize: 13.5, color: '#475569', fontWeight: 500 }}>Subtotal</span>
                            <span style={{ fontSize: 18, fontWeight: 700, color: '#0F172A' }}>{subtotalFormatted}</span>
                        </div>
                        <Link
                            href="/checkout"
                            onClick={onClose}
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                width: '100%',
                                height: 44,
                                background: '#F2802E',
                                color: '#FFFFFF',
                                fontSize: 12,
                                fontWeight: 700,
                                letterSpacing: '0.12em',
                                textTransform: 'uppercase',
                                marginBottom: 8,
                            }}
                        >
                            Proceed to Checkout
                        </Link>
                        <Link
                            href="/cart"
                            onClick={onClose}
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                width: '100%',
                                height: 38,
                                border: '1px solid #CBD5E1',
                                background: '#FFFFFF',
                                color: '#0F172A',
                                fontSize: 12,
                                fontWeight: 600,
                            }}
                        >
                            View Full Cart
                        </Link>
                    </div>
                )}
            </aside>
        </div>
    );
}
