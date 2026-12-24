import React from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import StorefrontLayout from '../../Layouts/StorefrontLayout';

export default function Account({ orders = [] }) {
    const { auth } = usePage().props;

    return (
        <StorefrontLayout>
            <Head title="My Account — Auliro" />

            <div className="sf-container" style={{ paddingTop: 36, paddingBottom: 56 }}>
                <div className="sf-section-head">
                    <div>
                        <h1 className="sf-h2" style={{ margin: 0 }}>Welcome, {auth?.user?.name}</h1>
                        <div style={{ fontSize: 13, color: 'var(--sf-muted)' }}>{auth?.user?.email}</div>
                    </div>
                    <button type="button" className="sf-btn sf-btn-outline" onClick={() => router.post('/logout')}>Log Out</button>
                </div>

                <h2 style={{ fontFamily: 'var(--sf-font-serif)', fontSize: 24, marginBottom: 12 }}>Order History</h2>
                {orders.length === 0 ? (
                    <div style={{ background: 'var(--sf-surface)', border: '1px solid var(--sf-hairline)', padding: 32 }}>
                        <p style={{ marginTop: 0 }}>You haven't placed any orders yet.</p>
                        <Link href="/shop" className="sf-btn">Start Shopping</Link>
                    </div>
                ) : (
                    <div style={{ background: 'var(--sf-surface)', border: '1px solid var(--sf-hairline)', overflowX: 'auto' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
                            <thead>
                                <tr style={{ borderBottom: '1px solid var(--sf-hairline)', textAlign: 'left' }}>
                                    <th style={{ padding: 12 }}>Order #</th>
                                    <th style={{ padding: 12 }}>Date</th>
                                    <th style={{ padding: 12 }}>Status</th>
                                    <th style={{ padding: 12 }}>Payment</th>
                                    <th style={{ padding: 12 }}>Total</th>
                                    <th style={{ padding: 12 }}></th>
                                </tr>
                            </thead>
                            <tbody>
                                {orders.map((o) => (
                                    <tr key={o.id} style={{ borderBottom: '1px solid var(--sf-hairline)' }}>
                                        <td style={{ padding: 12, fontWeight: 600 }}>{o.order_number}</td>
                                        <td style={{ padding: 12 }}>{o.created_at}</td>
                                        <td style={{ padding: 12, textTransform: 'capitalize' }}>{o.status.replace('_', ' ')}</td>
                                        <td style={{ padding: 12, textTransform: 'capitalize' }}>{o.payment_status.replace('_', ' ')}</td>
                                        <td style={{ padding: 12 }}>{o.total_formatted}</td>
                                        <td style={{ padding: 12 }}>
                                            <Link href={`/account/orders/${o.order_number}`} style={{ textDecoration: 'underline' }}>View</Link>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </StorefrontLayout>
    );
}
