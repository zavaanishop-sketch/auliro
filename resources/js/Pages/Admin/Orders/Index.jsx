import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/AdminLayout';

export default function OrdersIndex({ orders, filters, counts }) {
    const [q, setQ] = useState(filters.q || '');

    const search = (e) => {
        e.preventDefault();
        router.get('/admin/orders', { ...filters, q });
    };

    return (
        <AdminLayout title="Orders">
            <Head title="Orders — Auliro Admin" />

            <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, marginBottom: 12 }}>
                <div style={{ display: 'flex', gap: 12, fontSize: 13 }}>
                    <Link href="/admin/orders" style={{ fontWeight: !filters.status ? 600 : 400 }}>All ({counts.all})</Link>
                    <Link href="/admin/orders?status=processing" style={{ fontWeight: filters.status === 'processing' ? 600 : 400 }}>Processing ({counts.processing})</Link>
                    <Link href="/admin/orders?status=on_hold" style={{ fontWeight: filters.status === 'on_hold' ? 600 : 400 }}>On Hold ({counts.on_hold})</Link>
                    <Link href="/admin/orders?status=completed" style={{ fontWeight: filters.status === 'completed' ? 600 : 400 }}>Completed ({counts.completed})</Link>
                </div>

                <form onSubmit={search} style={{ display: 'flex', gap: 6 }}>
                    <input className="adm-input" style={{ width: 220 }} placeholder="Order #, name or phone..." value={q} onChange={(e) => setQ(e.target.value)} />
                    <button type="submit" className="adm-btn adm-btn-secondary">Filter</button>
                </form>
            </div>

            <div className="adm-panel">
                <div className="adm-table-wrap">
                    <table className="adm-table">
                        <thead>
                            <tr>
                                <th>Order</th>
                                <th>Customer</th>
                                <th>Phone</th>
                                <th>District</th>
                                <th>Status</th>
                                <th>Payment</th>
                                <th>Fulfillment</th>
                                <th>Total</th>
                                <th>Date</th>
                            </tr>
                        </thead>
                        <tbody>
                            {orders.data.map((o) => (
                                <tr key={o.id}>
                                    <td><Link href={`/admin/orders/${o.id}`} style={{ color: 'var(--adm-accent)', fontWeight: 600 }}>{o.order_number}</Link></td>
                                    <td>{o.customer_name}</td>
                                    <td>{o.customer_phone}</td>
                                    <td>{o.district}</td>
                                    <td><span className="adm-pill adm-pill-blue">{o.status.replace('_', ' ')}</span></td>
                                    <td><span className={`adm-pill ${o.payment_status === 'paid' ? 'adm-pill-green' : o.payment_status === 'refunded' ? 'adm-pill-red' : 'adm-pill-amber'}`}>{o.payment_status.replace('_', ' ')}</span></td>
                                    <td><span className="adm-pill">{o.fulfillment_status.replace('_', ' ')}</span></td>
                                    <td><strong>{o.total_formatted}</strong></td>
                                    <td>{o.created_at}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </AdminLayout>
    );
}
