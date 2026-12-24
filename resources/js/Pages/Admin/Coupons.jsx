import React from 'react';
import { Head, useForm } from '@inertiajs/react';
import AdminLayout from '../../Layouts/AdminLayout';

export default function Coupons({ coupons = [] }) {
    const form = useForm({ code: '', type: 'percent', value: '10', min_spend: '', description: '' });

    const submit = (e) => {
        e.preventDefault();
        form.post('/admin/coupons', { onSuccess: () => form.reset() });
    };

    return (
        <AdminLayout title="Coupons">
            <Head title="Coupons — Auliro Admin" />
            <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 300px', gap: 16, alignItems: 'start' }}>
                <div className="adm-panel">
                    <div className="adm-table-wrap">
                        <table className="adm-table">
                            <thead>
                                <tr>
                                    <th>Code</th>
                                    <th>Type</th>
                                    <th>Value</th>
                                    <th>Min Spend</th>
                                    <th>Usage</th>
                                    <th>Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {coupons.map((c) => (
                                    <tr key={c.id}>
                                        <td><strong>{c.code}</strong></td>
                                        <td>{c.type}</td>
                                        <td>{c.value_label}</td>
                                        <td>{c.min_spend_formatted}</td>
                                        <td>{c.usage_count}{c.usage_limit ? ` / ${c.usage_limit}` : ''}</td>
                                        <td><span className={`adm-pill ${c.is_active ? 'adm-pill-green' : 'adm-pill-red'}`}>{c.is_active ? 'Active' : 'Inactive'}</span></td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                <div className="adm-panel">
                    <div className="adm-panel-head">Create Coupon</div>
                    <form className="adm-panel-body" onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                        <input className="adm-input" placeholder="Code (e.g. EID15)" value={form.data.code} onChange={(e) => form.setData('code', e.target.value)} required />
                        <select className="adm-select" value={form.data.type} onChange={(e) => form.setData('type', e.target.value)}>
                            <option value="percent">Percentage (%)</option>
                            <option value="fixed_cart">Fixed Cart (BDT)</option>
                            <option value="fixed_product">Fixed Product (BDT)</option>
                        </select>
                        <input type="number" step="0.01" className="adm-input" placeholder="Value" value={form.data.value} onChange={(e) => form.setData('value', e.target.value)} required />
                        <input type="number" step="0.01" className="adm-input" placeholder="Min Spend (BDT, optional)" value={form.data.min_spend} onChange={(e) => form.setData('min_spend', e.target.value)} />
                        <input className="adm-input" placeholder="Description" value={form.data.description} onChange={(e) => form.setData('description', e.target.value)} />
                        <button type="submit" className="adm-btn" style={{ justifyContent: 'center' }}>Add Coupon</button>
                    </form>
                </div>
            </div>
        </AdminLayout>
    );
}
