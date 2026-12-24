import React from 'react';
import { Head } from '@inertiajs/react';
import AdminLayout from '../../Layouts/AdminLayout';

export default function Inventory({ movements = [] }) {
    return (
        <AdminLayout title="Inventory Ledger">
            <Head title="Inventory — Auliro Admin" />
            <div className="adm-panel">
                <div className="adm-panel-head">Recent Stock Movements</div>
                <div className="adm-table-wrap">
                    <table className="adm-table">
                        <thead>
                            <tr>
                                <th>Product</th>
                                <th>SKU</th>
                                <th>Type</th>
                                <th>Delta</th>
                                <th>Balance</th>
                                <th>Reason</th>
                                <th>Actor</th>
                                <th>Time</th>
                            </tr>
                        </thead>
                        <tbody>
                            {movements.length === 0 ? (
                                <tr><td colSpan="8" style={{ textAlign: 'center', color: 'var(--adm-muted)', padding: 24 }}>No stock movements recorded yet.</td></tr>
                            ) : movements.map((m) => (
                                <tr key={m.id}>
                                    <td>{m.product}</td>
                                    <td>{m.sku || '—'}</td>
                                    <td><span className="adm-pill adm-pill-blue">{m.type}</span></td>
                                    <td style={{ color: m.quantity_delta < 0 ? 'var(--adm-danger)' : 'var(--adm-success)', fontWeight: 600 }}>
                                        {m.quantity_delta > 0 ? `+${m.quantity_delta}` : m.quantity_delta}
                                    </td>
                                    <td>{m.balance_after}</td>
                                    <td>{m.reason}</td>
                                    <td>{m.actor}</td>
                                    <td>{m.created_at}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </AdminLayout>
    );
}
