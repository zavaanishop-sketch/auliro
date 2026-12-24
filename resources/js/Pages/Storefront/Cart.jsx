import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import StorefrontLayout from '../../Layouts/StorefrontLayout';

export default function Cart({ cart }) {
    const [couponCode, setCouponCode] = useState('');

    const updateQty = (itemId, quantity) => {
        router.patch(`/cart/items/${itemId}`, { quantity }, { preserveScroll: true });
    };

    const removeItem = (itemId) => {
        router.delete(`/cart/items/${itemId}`, { preserveScroll: true });
    };

    const applyCoupon = (e) => {
        e.preventDefault();
        router.post('/cart/coupon', { code: couponCode }, { preserveScroll: true, onSuccess: () => setCouponCode('') });
    };

    return (
        <StorefrontLayout>
            <Head title="Shopping Bag — Auliro" />

            <div className="sf-container" style={{ paddingTop: 32, paddingBottom: 48 }}>
                <h1 className="sf-h2" style={{ marginBottom: 24 }}>Shopping Bag</h1>

                {cart.lines.length === 0 ? (
                    <div style={{ background: 'var(--sf-surface)', border: '1px solid var(--sf-hairline)', padding: 48, textAlign: 'center' }}>
                        <p style={{ marginBottom: 16 }}>Your bag is currently empty.</p>
                        <Link href="/shop" className="sf-btn">Continue Shopping</Link>
                    </div>
                ) : (
                    <div className="sf-two-col">
                        <div>
                            {cart.lines.map((line) => (
                                <div
                                    key={line.cart_item_id}
                                    style={{
                                        display: 'grid',
                                        gridTemplateColumns: '84px 1fr auto',
                                        gap: 16,
                                        padding: '16px 0',
                                        borderBottom: '1px solid var(--sf-hairline)',
                                        alignItems: 'center',
                                    }}
                                >
                                    <Link href={`/products/${line.slug}`} style={{ aspectRatio: '3 / 4', background: '#EFEAE2', border: '1px solid var(--sf-hairline)', overflow: 'hidden' }}>
                                        {line.image_url && <img src={line.image_url} alt={line.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />}
                                    </Link>
                                    <div>
                                        <Link href={`/products/${line.slug}`} style={{ fontWeight: 500 }}>{line.title}</Link>
                                        {line.variant_label && <div style={{ fontSize: 12, color: 'var(--sf-muted)' }}>{line.variant_label}</div>}
                                        <div style={{ fontSize: 12, color: 'var(--sf-muted)', marginTop: 2 }}>SKU: {line.sku}</div>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 10 }}>
                                            <input
                                                type="number"
                                                min="1"
                                                max="20"
                                                className="sf-input"
                                                style={{ width: 72, minHeight: 38 }}
                                                value={line.quantity}
                                                onChange={(e) => updateQty(line.cart_item_id, Math.max(1, parseInt(e.target.value, 10) || 1))}
                                            />
                                            <button
                                                type="button"
                                                onClick={() => removeItem(line.cart_item_id)}
                                                style={{ background: 'none', border: 0, textDecoration: 'underline', color: 'var(--sf-muted)', cursor: 'pointer', fontSize: 12 }}
                                            >
                                                Remove
                                            </button>
                                        </div>
                                    </div>
                                    <div style={{ fontWeight: 600, fontSize: 14 }}>
                                        ৳{(line.subtotal_minor / 100).toLocaleString('en-IN')}
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div style={{ background: 'var(--sf-surface)', border: '1px solid var(--sf-hairline)', padding: 24, alignSelf: 'start' }}>
                            <h2 style={{ fontFamily: 'var(--sf-font-serif)', fontSize: 22, margin: '0 0 16px' }}>Order Summary</h2>

                            <form onSubmit={applyCoupon} style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
                                <input
                                    type="text"
                                    className="sf-input"
                                    placeholder="Coupon code (e.g. WELCOME10)"
                                    value={couponCode}
                                    onChange={(e) => setCouponCode(e.target.value)}
                                />
                                <button type="submit" className="sf-btn sf-btn-outline">Apply</button>
                            </form>

                            {cart.coupon && (
                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 12, color: 'var(--sf-accent)' }}>
                                    <span>Coupon: <strong>{cart.coupon.code}</strong></span>
                                    <button
                                        type="button"
                                        onClick={() => router.delete('/cart/coupon')}
                                        style={{ background: 'none', border: 0, textDecoration: 'underline', cursor: 'pointer', color: 'inherit' }}
                                    >
                                        Remove
                                    </button>
                                </div>
                            )}

                            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 14, borderTop: '1px solid var(--sf-hairline)', paddingTop: 14 }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                    <span>Subtotal</span>
                                    <span>{cart.subtotal_formatted}</span>
                                </div>
                                {cart.discount_minor > 0 && (
                                    <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--sf-accent)' }}>
                                        <span>Discount</span>
                                        <span>-{cart.discount_formatted}</span>
                                    </div>
                                )}
                                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                    <span>Estimated Delivery ({cart.shipping_zone?.name || 'Dhaka'})</span>
                                    <span>{cart.shipping_formatted}</span>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 600, fontSize: 16, borderTop: '1px solid var(--sf-hairline)', paddingTop: 12, marginTop: 4 }}>
                                    <span>Total</span>
                                    <span>{cart.total_formatted}</span>
                                </div>
                            </div>

                            <Link href="/checkout" className="sf-btn sf-btn-accent" style={{ width: '100%', marginTop: 20 }}>
                                Proceed to Checkout
                            </Link>
                        </div>
                    </div>
                )}
            </div>
        </StorefrontLayout>
    );
}
