import React, { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import StorefrontLayout from '../../Layouts/StorefrontLayout';

export default function TrackOrder({ order, error, query = {} }) {
    const [orderNumber, setOrderNumber] = useState(query.order_number || '');
    const [phone, setPhone] = useState(query.phone || '');

    const handleSubmit = (e) => {
        e.preventDefault();
        router.get('/track-order', { order_number: orderNumber, phone });
    };

    return (
        <StorefrontLayout>
            <Head title="Track Order — Auliro" />

            <div className="sf-container" style={{ paddingTop: 40, paddingBottom: 56, maxWidth: 720 }}>
                <h1 className="sf-h2">Track Your Order</h1>
                <p style={{ color: 'var(--sf-muted)', fontSize: 14, marginTop: 0, marginBottom: 20 }}>
                    Enter your order number and the mobile number used at checkout.
                </p>

                <form onSubmit={handleSubmit} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 12, marginBottom: 24 }}>
                    <input className="sf-input" placeholder="Order # (e.g. AUL-...)" value={orderNumber} onChange={(e) => setOrderNumber(e.target.value)} required />
                    <input className="sf-input" placeholder="Mobile (017XXXXXXXX)" value={phone} onChange={(e) => setPhone(e.target.value)} required />
                    <button type="submit" className="sf-btn">Track Order</button>
                </form>

                {error && <div className="sf-flash sf-flash-error" style={{ marginBottom: 20 }}>{error}</div>}

                {order && (
                    <div style={{ background: 'var(--sf-surface)', border: '1px solid var(--sf-hairline)', padding: 24 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, marginBottom: 16 }}>
                            <div>
                                <div className="sf-eyebrow" style={{ marginBottom: 4 }}>Order {order.order_number}</div>
                                <div style={{ fontSize: 13, color: 'var(--sf-muted)' }}>Placed {order.created_at}</div>
                            </div>
                            <div style={{ textAlign: 'right', fontSize: 13 }}>
                                <div>Status: <strong style={{ textTransform: 'capitalize' }}>{order.status.replace('_', ' ')}</strong></div>
                                <div>Delivery: <strong style={{ textTransform: 'capitalize' }}>{order.fulfillment_status.replace('_', ' ')}</strong></div>
                                <div>Payment: <strong style={{ textTransform: 'capitalize' }}>{order.payment_status.replace('_', ' ')}</strong></div>
                            </div>
                        </div>

                        <div style={{ borderTop: '1px solid var(--sf-hairline)', paddingTop: 14, marginBottom: 16 }}>
                            {order.items.map((item, idx) => (
                                <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', fontSize: 14 }}>
                                    <span>{item.title}{item.variant_label ? ` (${item.variant_label})` : ''} × {item.quantity}</span>
                                    <strong>{item.total_formatted}</strong>
                                </div>
                            ))}
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 600, borderTop: '1px solid var(--sf-hairline)', paddingTop: 10, marginTop: 8 }}>
                                <span>Total</span><span>{order.total_formatted}</span>
                            </div>
                        </div>

                        {order.events?.length > 0 && (
                            <div style={{ borderTop: '1px solid var(--sf-hairline)', paddingTop: 14 }}>
                                <strong style={{ display: 'block', marginBottom: 8, fontSize: 13 }}>Order Timeline</strong>
                                {order.events.map((ev, idx) => (
                                    <div key={idx} style={{ fontSize: 13, padding: '6px 0', borderBottom: '1px dashed var(--sf-hairline)' }}>
                                        <div>{ev.description}</div>
                                        <div style={{ fontSize: 11, color: 'var(--sf-muted)' }}>{ev.created_at}</div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}
            </div>
        </StorefrontLayout>
    );
}
