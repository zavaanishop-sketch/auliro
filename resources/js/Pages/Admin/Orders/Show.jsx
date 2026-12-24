import React, { useState } from 'react';
import { Head, router, useForm } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/AdminLayout';

export default function OrderShow({ order }) {
    const statusForm = useForm({
        status: order.status,
        fulfillment_status: order.fulfillment_status,
        courier_name: 'Steadfast (Manual)',
        tracking_code: '',
    });
    const payForm = useForm({
        amount: (order.balance_due_minor / 100).toFixed(2),
        provider: order.payment_method,
        transaction_ref: '',
    });
    const refundForm = useForm({
        amount: '',
        reason: '',
        restock_items: false,
    });
    const [note, setNote] = useState('');

    const addNote = (e) => {
        e.preventDefault();
        router.post(`/admin/orders/${order.id}/notes`, { note, visibility: 'private' }, { onSuccess: () => setNote('') });
    };

    return (
        <AdminLayout title={`Order ${order.order_number}`}>
            <Head title={`Order ${order.order_number} — Auliro Admin`} />

            <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 320px', gap: 16, alignItems: 'start' }}>
                <div>
                    <div className="adm-panel">
                        <div className="adm-panel-head">
                            <span>Order Summary</span>
                            <span style={{ fontWeight: 400, color: 'var(--adm-muted)' }}>Placed {order.created_at}</span>
                        </div>
                        <div className="adm-panel-body" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16 }}>
                            <div>
                                <strong>Customer & Shipping</strong>
                                <div style={{ marginTop: 6 }}>{order.customer_name}</div>
                                <div>{order.customer_phone}</div>
                                {order.customer_email && <div>{order.customer_email}</div>}
                                <div style={{ marginTop: 4, color: 'var(--adm-muted)' }}>{order.shipping_address}, {order.area}, {order.district}</div>
                            </div>
                            <div>
                                <strong>Payment & Status</strong>
                                <div style={{ marginTop: 6 }}>Method: {order.payment_method_title}</div>
                                <div>Core Status: <span className="adm-pill adm-pill-blue">{order.status}</span></div>
                                <div>Payment: <span className={`adm-pill ${order.payment_status === 'paid' ? 'adm-pill-green' : 'adm-pill-amber'}`}>{order.payment_status}</span></div>
                                <div>Fulfillment: <span className="adm-pill">{order.fulfillment_status}</span></div>
                            </div>
                        </div>
                    </div>

                    <div className="adm-panel">
                        <div className="adm-panel-head">Line Items</div>
                        <div className="adm-table-wrap">
                            <table className="adm-table">
                                <thead>
                                    <tr>
                                        <th>Item</th>
                                        <th>SKU</th>
                                        <th>Unit</th>
                                        <th>Qty</th>
                                        <th>Total</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {order.items.map((i) => (
                                        <tr key={i.id}>
                                            <td>{i.title}{i.variant_label ? ` (${i.variant_label})` : ''}</td>
                                            <td>{i.sku}</td>
                                            <td>{i.unit_price_formatted}</td>
                                            <td>{i.quantity}</td>
                                            <td><strong>{i.total_formatted}</strong></td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        <div className="adm-panel-body" style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 4 }}>
                            <div>Subtotal: <strong>{order.subtotal_formatted}</strong></div>
                            <div>Discount: <strong>-{order.discount_formatted}</strong></div>
                            <div>Shipping: <strong>{order.shipping_formatted}</strong></div>
                            <div style={{ fontSize: 16 }}>Total: <strong>{order.total_formatted}</strong></div>
                            <div style={{ color: 'var(--adm-success)' }}>Paid: {order.paid_formatted} · Refunded: {order.refunded_formatted}</div>
                        </div>
                    </div>

                    <div className="adm-panel">
                        <div className="adm-panel-head">Timeline & Audit Trail</div>
                        <div className="adm-panel-body">
                            {order.events.map((ev) => (
                                <div key={ev.id} style={{ padding: '6px 0', borderBottom: '1px solid #F0F0F1' }}>
                                    <div>{ev.description}</div>
                                    <div style={{ fontSize: 11, color: 'var(--adm-muted)' }}>{ev.user_name} · {ev.created_at}</div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                <div>
                    <div className="adm-panel">
                        <div className="adm-panel-head">Update Status & Dispatch</div>
                        <form className="adm-panel-body" onSubmit={(e) => { e.preventDefault(); statusForm.patch(`/admin/orders/${order.id}/status`); }} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                            <div>
                                <label style={{ display: 'block', marginBottom: 4 }}>Core Status</label>
                                <select className="adm-select" value={statusForm.data.status} onChange={(e) => statusForm.setData('status', e.target.value)}>
                                    {['pending_payment', 'on_hold', 'processing', 'completed', 'cancelled', 'failed', 'refunded'].map((s) => (
                                        <option key={s} value={s}>{s.replace('_', ' ')}</option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label style={{ display: 'block', marginBottom: 4 }}>Fulfillment Status</label>
                                <select className="adm-select" value={statusForm.data.fulfillment_status} onChange={(e) => statusForm.setData('fulfillment_status', e.target.value)}>
                                    {['unfulfilled', 'confirmed', 'packing', 'dispatched', 'delivered', 'failed_delivery', 'return_to_origin'].map((s) => (
                                        <option key={s} value={s}>{s.replace('_', ' ')}</option>
                                    ))}
                                </select>
                            </div>
                            <input className="adm-input" placeholder="Courier name" value={statusForm.data.courier_name} onChange={(e) => statusForm.setData('courier_name', e.target.value)} />
                            <input className="adm-input" placeholder="Tracking code" value={statusForm.data.tracking_code} onChange={(e) => statusForm.setData('tracking_code', e.target.value)} />
                            <button type="submit" className="adm-btn" style={{ justifyContent: 'center' }}>Save Status</button>
                        </form>
                    </div>

                    {order.balance_due_minor > 0 && (
                        <div className="adm-panel">
                            <div className="adm-panel-head">Record Payment / COD Collection</div>
                            <form className="adm-panel-body" onSubmit={(e) => { e.preventDefault(); payForm.post(`/admin/orders/${order.id}/payments`); }} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                                <input type="number" step="0.01" className="adm-input" value={payForm.data.amount} onChange={(e) => payForm.setData('amount', e.target.value)} required />
                                <input className="adm-input" placeholder="Ref / Courier Slip #" value={payForm.data.transaction_ref} onChange={(e) => payForm.setData('transaction_ref', e.target.value)} />
                                <button type="submit" className="adm-btn adm-btn-secondary" style={{ justifyContent: 'center' }}>Record Payment</button>
                            </form>
                        </div>
                    )}

                    {order.remaining_paid_minor > 0 && (
                        <div className="adm-panel">
                            <div className="adm-panel-head">Issue Refund</div>
                            <form className="adm-panel-body" onSubmit={(e) => { e.preventDefault(); refundForm.post(`/admin/orders/${order.id}/refund`); }} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                                <input type="number" step="0.01" className="adm-input" placeholder={`Max ${(order.remaining_paid_minor / 100).toFixed(2)}`} value={refundForm.data.amount} onChange={(e) => refundForm.setData('amount', e.target.value)} required />
                                <input className="adm-input" placeholder="Reason" value={refundForm.data.reason} onChange={(e) => refundForm.setData('reason', e.target.value)} />
                                <label style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                                    <input type="checkbox" checked={refundForm.data.restock_items} onChange={(e) => refundForm.setData('restock_items', e.target.checked)} />
                                    Restock returned items
                                </label>
                                <button type="submit" className="adm-btn adm-btn-danger" style={{ justifyContent: 'center' }}>Process Refund</button>
                            </form>
                        </div>
                    )}

                    <div className="adm-panel">
                        <div className="adm-panel-head">Private Note</div>
                        <form className="adm-panel-body" onSubmit={addNote} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                            <textarea className="adm-textarea" rows="2" placeholder="Add internal note..." value={note} onChange={(e) => setNote(e.target.value)} required />
                            <button type="submit" className="adm-btn adm-btn-secondary" style={{ justifyContent: 'center' }}>Add Note</button>
                        </form>
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
}
