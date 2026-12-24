import React from 'react';
import { Head, router, useForm } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/AdminLayout';

export default function FreeShipping({ rules = [], products = [], categories = [] }) {
    const form = useForm({
        scope: 'category',
        target_id: categories[0]?.id || '',
        note: '',
    });

    const submit = (e) => {
        e.preventDefault();
        form.post('/admin/ecommerce/free-shipping', { preserveScroll: true });
    };

    const options = form.data.scope === 'product' ? products : categories;

    return (
        <AdminLayout title="eCommerce › Free Shipping Rules">
            <Head title="Free Shipping — Auliro Admin" />

            <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 320px', gap: 18, alignItems: 'start' }}>
                <div className="adm-panel">
                    <div className="adm-panel-head">Active Free Shipping Rules ({rules.length})</div>
                    <div className="adm-table-wrap">
                        <table className="adm-table">
                            <thead>
                                <tr>
                                    <th>Type</th>
                                    <th>Product / Category</th>
                                    <th>Note</th>
                                    <th>Status</th>
                                    <th>Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {rules.length === 0 ? (
                                    <tr>
                                        <td colSpan="5" style={{ textAlign: 'center', padding: 32, color: 'var(--adm-muted)' }}>
                                            No free shipping rules yet. Add a product or category on the right.
                                        </td>
                                    </tr>
                                ) : rules.map((r) => (
                                    <tr key={r.id}>
                                        <td>
                                            <span className={`adm-pill ${r.scope === 'category' ? 'adm-pill-blue' : 'adm-pill-amber'}`}>
                                                {r.scope === 'category' ? 'Entire Category' : 'Single Product'}
                                            </span>
                                        </td>
                                        <td><strong>{r.target_name}</strong></td>
                                        <td>{r.note || '—'}</td>
                                        <td><span className="adm-pill adm-pill-green">Active</span></td>
                                        <td>
                                            <button
                                                type="button"
                                                className="adm-btn adm-btn-danger"
                                                style={{ padding: '4px 8px', fontSize: 12 }}
                                                onClick={() => router.delete(`/admin/ecommerce/free-shipping/${r.id}`)}
                                            >
                                                Remove
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                <div className="adm-panel">
                    <div className="adm-panel-head">Add Free Shipping Rule</div>
                    <form className="adm-panel-body" onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                        <div>
                            <label style={{ display: 'block', fontWeight: 600, marginBottom: 4 }}>Apply To</label>
                            <select
                                className="adm-select"
                                value={form.data.scope}
                                onChange={(e) => {
                                    const scope = e.target.value;
                                    const firstId = scope === 'product' ? (products[0]?.id || '') : (categories[0]?.id || '');
                                    form.setData({ ...form.data, scope, target_id: firstId });
                                }}
                            >
                                <option value="category">Entire Category (all products inside)</option>
                                <option value="product">Specific Product</option>
                            </select>
                        </div>

                        <div>
                            <label style={{ display: 'block', fontWeight: 600, marginBottom: 4 }}>
                                Select {form.data.scope === 'product' ? 'Product' : 'Category'}
                            </label>
                            <select
                                className="adm-select"
                                value={form.data.target_id}
                                onChange={(e) => form.setData('target_id', e.target.value)}
                                required
                            >
                                {options.map((o) => (
                                    <option key={o.id} value={o.id}>{o.title || o.name}</option>
                                ))}
                            </select>
                        </div>

                        <input className="adm-input" placeholder="Note (optional, e.g. Eid offer)" value={form.data.note} onChange={(e) => form.setData('note', e.target.value)} />

                        <button type="submit" className="adm-btn" style={{ justifyContent: 'center' }} disabled={form.processing}>
                            Add Free Shipping Rule
                        </button>
                    </form>
                </div>
            </div>
        </AdminLayout>
    );
}
