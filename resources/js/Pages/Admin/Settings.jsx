import React from 'react';
import { Head, useForm } from '@inertiajs/react';
import AdminLayout from '../../Layouts/AdminLayout';

export default function Settings({ settings, zones = [] }) {
    const form = useForm({
        store: {
            name: settings?.store?.name || 'Auliro',
            tagline: settings?.store?.tagline || '',
            phone: settings?.store?.phone || '',
            email: settings?.store?.email || '',
            announcement_text: settings?.store?.announcement_text || '',
            announcement_active: Boolean(settings?.store?.announcement_active),
        },
        payments: {
            cod_enabled: Boolean(settings?.payments?.cod_enabled),
            bank_transfer_enabled: Boolean(settings?.payments?.bank_transfer_enabled),
            bkash_sandbox_enabled: Boolean(settings?.payments?.bkash_sandbox_enabled),
        },
    });

    const submit = (e) => {
        e.preventDefault();
        form.put('/admin/settings');
    };

    return (
        <AdminLayout title="Settings">
            <Head title="Settings — Auliro Admin" />
            <form onSubmit={submit} style={{ maxWidth: 820 }}>
                <div className="adm-panel">
                    <div className="adm-panel-head">General Store Settings</div>
                    <div className="adm-panel-body" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                        <div>
                            <label style={{ display: 'block', marginBottom: 4 }}>Store Name</label>
                            <input className="adm-input" value={form.data.store.name} onChange={(e) => form.setData('store', { ...form.data.store, name: e.target.value })} />
                        </div>
                        <div>
                            <label style={{ display: 'block', marginBottom: 4 }}>Contact Phone</label>
                            <input className="adm-input" value={form.data.store.phone} onChange={(e) => form.setData('store', { ...form.data.store, phone: e.target.value })} />
                        </div>
                        <div>
                            <label style={{ display: 'block', marginBottom: 4 }}>Contact Email</label>
                            <input type="email" className="adm-input" value={form.data.store.email} onChange={(e) => form.setData('store', { ...form.data.store, email: e.target.value })} />
                        </div>
                        <div>
                            <label style={{ display: 'block', marginBottom: 4 }}>Tagline</label>
                            <input className="adm-input" value={form.data.store.tagline} onChange={(e) => form.setData('store', { ...form.data.store, tagline: e.target.value })} />
                        </div>
                        <div style={{ gridColumn: '1 / -1' }}>
                            <label style={{ display: 'block', marginBottom: 4 }}>Announcement Bar Text</label>
                            <input className="adm-input" value={form.data.store.announcement_text} onChange={(e) => form.setData('store', { ...form.data.store, announcement_text: e.target.value })} />
                            <label style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 8 }}>
                                <input type="checkbox" checked={form.data.store.announcement_active} onChange={(e) => form.setData('store', { ...form.data.store, announcement_active: e.target.checked })} />
                                Show announcement bar on storefront
                            </label>
                        </div>
                    </div>
                </div>

                <div className="adm-panel">
                    <div className="adm-panel-head">Payments</div>
                    <div className="adm-panel-body" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                        <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <input type="checkbox" checked={form.data.payments.cod_enabled} onChange={(e) => form.setData('payments', { ...form.data.payments, cod_enabled: e.target.checked })} />
                            Cash on Delivery (COD) — Nationwide Bangladesh
                        </label>
                        <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <input type="checkbox" checked={form.data.payments.bank_transfer_enabled} onChange={(e) => form.setData('payments', { ...form.data.payments, bank_transfer_enabled: e.target.checked })} />
                            Direct Bank Transfer (Manual verification)
                        </label>
                        <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <input type="checkbox" checked={form.data.payments.bkash_sandbox_enabled} onChange={(e) => form.setData('payments', { ...form.data.payments, bkash_sandbox_enabled: e.target.checked })} />
                            bKash Sandbox Adapter (Local testing only — disabled in production)
                        </label>
                    </div>
                </div>

                <div className="adm-panel">
                    <div className="adm-panel-head">Configured Shipping Zones (Read-only Preview)</div>
                    <div className="adm-table-wrap">
                        <table className="adm-table">
                            <thead>
                                <tr>
                                    <th>Zone</th>
                                    <th>Type</th>
                                    <th>Rate</th>
                                    <th>Free Shipping Min</th>
                                </tr>
                            </thead>
                            <tbody>
                                {zones.map((z) => (
                                    <tr key={z.id}>
                                        <td><strong>{z.name}</strong></td>
                                        <td>{z.region_type}</td>
                                        <td>৳{((z.methods?.[0]?.cost_minor || 0) / 100).toLocaleString('en-IN')}</td>
                                        <td>{z.methods?.[0]?.free_shipping_min_minor ? `৳${(z.methods[0].free_shipping_min_minor / 100).toLocaleString('en-IN')}` : '—'}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                <button type="submit" className="adm-btn" disabled={form.processing}>Save Changes</button>
            </form>
        </AdminLayout>
    );
}
