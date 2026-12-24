import React from 'react';
import { Head, Link } from '@inertiajs/react';
import StorefrontLayout from '../../Layouts/StorefrontLayout';

export default function OrderConfirmation({ order }) {
    return (
        <StorefrontLayout>
            <Head title={`Order Confirmed ${order.order_number} — Auliro`} />

            <div className="sf-container" style={{ paddingTop: 40, paddingBottom: 56, maxWidth: 760 }}>
                <div style={{ background: 'var(--sf-surface)', border: '1px solid var(--sf-hairline)', padding: 32 }}>
                    <div className="sf-eyebrow">Thank You</div>
                    <h1 className="sf-h2" style={{ marginBottom: 8 }}>Order Confirmed</h1>
                    <p style={{ color: 'var(--sf-muted)', marginTop: 0, marginBottom: 24 }}>
                        Order number: <strong style={{ color: 'var(--sf-ink)' }}>{order.order_number}</strong>
                    </p>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 16, padding: 16, background: 'var(--sf-bg)', border: '1px solid var(--sf-hairline)', marginBottom: 24, fontSize: 13 }}>
                        <div><strong>Recipient:</strong><br />{order.customer_name}<br />{order.customer_phone}</div>
                        <div><strong>Delivery Address:</strong><br />{order.shipping_address}<br />{order.area}, {order.district}</div>
                        <div><strong>Payment:</strong><br />{order.payment_method_title}<br />Status: {order.payment_status}</div>
                    </div>

                    <div style={{ borderTop: '1px solid var(--sf-hairline)', paddingTop: 16, marginBottom: 16 }}>
                        {order.items.map((item, idx) => (
                            <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', fontSize: 14 }}>
                                <span>{item.title}{item.variant_label ? ` (${item.variant_label})` : ''} × {item.quantity}</span>
                                <strong>{item.total_formatted}</strong>
                            </div>
                        ))}
                    </div>

                    <div style={{ borderTop: '1px solid var(--sf-hairline)', paddingTop: 14, display: 'flex', flexDirection: 'column', gap: 6, fontSize: 14 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Subtotal</span><span>{order.subtotal_formatted}</span></div>
                        <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Delivery</span><span>{order.shipping_formatted}</span></div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 600, fontSize: 17, marginTop: 6 }}>
                            <span>Total</span><span>{order.total_formatted}</span>
                        </div>
                    </div>

                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginTop: 28 }}>
                        <Link href={order.tracking_url} className="sf-btn sf-btn-accent">Track Order Status</Link>
                        <Link href="/shop" className="sf-btn sf-btn-outline">Continue Shopping</Link>
                    </div>
                </div>
            </div>
        </StorefrontLayout>
    );
}
