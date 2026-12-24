import React from 'react';
import { Head, router, useForm } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/AdminLayout';

function MethodRowEditor({ method }) {
    const form = useForm({
        type: method.type,
        title: method.title,
        cost: method.cost,
        per_kg: method.per_kg,
        base_weight_grams: method.base_weight_grams,
        free_shipping_min: method.free_shipping_min,
    });

    const save = (e) => {
        e.preventDefault();
        form.put(`/admin/ecommerce/shipping/methods/${method.id}`, { preserveScroll: true });
    };

    return (
        <form onSubmit={save} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: 8, alignItems: 'end', padding: '12px 0', borderTop: '1px solid #F0F0F1' }}>
            <div>
                <label style={{ fontSize: 11, color: 'var(--adm-muted)', display: 'block' }}>Title</label>
                <input className="adm-input" value={form.data.title} onChange={(e) => form.setData('title', e.target.value)} />
            </div>
            <div>
                <label style={{ fontSize: 11, color: 'var(--adm-muted)', display: 'block' }}>Rate Type</label>
                <select className="adm-select" value={form.data.type} onChange={(e) => form.setData('type', e.target.value)}>
                    <option value="flat_rate">Flat Rate</option>
                    <option value="per_kg">Per KG Weight</option>
                </select>
            </div>
            <div>
                <label style={{ fontSize: 11, color: 'var(--adm-muted)', display: 'block' }}>
                    {form.data.type === 'per_kg' ? 'Base Charge (BDT)' : 'Flat Cost (BDT)'}
                </label>
                <input type="number" step="0.01" className="adm-input" value={form.data.cost} onChange={(e) => form.setData('cost', e.target.value)} />
            </div>
            {form.data.type === 'per_kg' && (
                <div>
                    <label style={{ fontSize: 11, color: 'var(--adm-muted)', display: 'block' }}>Extra per KG (BDT)</label>
                    <input type="number" step="0.01" className="adm-input" value={form.data.per_kg} onChange={(e) => form.setData('per_kg', e.target.value)} />
                </div>
            )}
            <div>
                <label style={{ fontSize: 11, color: 'var(--adm-muted)', display: 'block' }}>Free Min Order (BDT)</label>
                <input type="number" step="0.01" className="adm-input" placeholder="Optional" value={form.data.free_shipping_min} onChange={(e) => form.setData('free_shipping_min', e.target.value)} />
            </div>
            <button type="submit" className="adm-btn" disabled={form.processing}>Save Rate</button>
        </form>
    );
}

export default function Shipping({ zones = [] }) {
    const newZone = useForm({
        name: '',
        region_type: 'outside_dhaka',
        districts: '',
        priority: 5,
        method_type: 'flat_rate',
        method_title: 'Standard Delivery',
        cost: '120',
        per_kg: '30',
        base_weight_grams: 1000,
        free_shipping_min: '',
    });

    const addZone = (e) => {
        e.preventDefault();
        newZone.post('/admin/ecommerce/shipping/zones', { onSuccess: () => newZone.reset() });
    };

    return (
        <AdminLayout title="eCommerce › Shipping Zones & Rates">
            <Head title="Shipping — Auliro Admin" />

            <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 320px', gap: 18, alignItems: 'start' }}>
                <div>
                    {zones.map((zone) => (
                        <div key={zone.id} className="adm-panel">
                            <div className="adm-panel-head">
                                <div>
                                    <strong>{zone.name}</strong>{' '}
                                    <span className="adm-pill adm-pill-blue" style={{ marginLeft: 6 }}>{zone.region_type}</span>
                                    <div style={{ fontSize: 11, color: 'var(--adm-muted)', fontWeight: 400, marginTop: 2 }}>
                                        Districts: {zone.districts.length > 0 ? zone.districts.join(', ') : 'All fallback districts'}
                                    </div>
                                </div>
                                <button
                                    type="button"
                                    className="adm-btn adm-btn-danger"
                                    style={{ padding: '4px 8px', fontSize: 11 }}
                                    onClick={() => { if (confirm(`Delete zone "${zone.name}"?`)) router.delete(`/admin/ecommerce/shipping/zones/${zone.id}`); }}
                                >
                                    Delete Zone
                                </button>
                            </div>
                            <div className="adm-panel-body" style={{ paddingTop: 4 }}>
                                {zone.methods.map((m) => (
                                    <MethodRowEditor key={m.id} method={m} />
                                ))}
                            </div>
                        </div>
                    ))}
                </div>

                <div className="adm-panel">
                    <div className="adm-panel-head">Add Shipping Zone</div>
                    <form className="adm-panel-body" onSubmit={addZone} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                        <input className="adm-input" placeholder="Zone Name (e.g. Inside Dhaka)" value={newZone.data.name} onChange={(e) => newZone.setData('name', e.target.value)} required />
                        <select className="adm-select" value={newZone.data.region_type} onChange={(e) => newZone.setData('region_type', e.target.value)}>
                            <option value="dhaka_city">Inside Dhaka (dhaka_city)</option>
                            <option value="dhaka_suburbs">Dhaka Suburbs</option>
                            <option value="outside_dhaka">Outside Dhaka</option>
                            <option value="fallback">Fallback (All Other Districts)</option>
                        </select>
                        <textarea className="adm-textarea" rows="2" placeholder="Districts (comma separated, e.g. Dhaka or Gazipur, Narayanganj)" value={newZone.data.districts} onChange={(e) => newZone.setData('districts', e.target.value)} />
                        <select className="adm-select" value={newZone.data.method_type} onChange={(e) => newZone.setData('method_type', e.target.value)}>
                            <option value="flat_rate">Flat Rate</option>
                            <option value="per_kg">Per KG Weight-based</option>
                        </select>
                        <input className="adm-input" placeholder="Method Title" value={newZone.data.method_title} onChange={(e) => newZone.setData('method_title', e.target.value)} required />
                        <input type="number" step="0.01" className="adm-input" placeholder="Base / Flat Cost (BDT)" value={newZone.data.cost} onChange={(e) => newZone.setData('cost', e.target.value)} required />
                        {newZone.data.method_type === 'per_kg' && (
                            <input type="number" step="0.01" className="adm-input" placeholder="Extra per KG (BDT)" value={newZone.data.per_kg} onChange={(e) => newZone.setData('per_kg', e.target.value)} />
                        )}
                        <input type="number" step="0.01" className="adm-input" placeholder="Free Shipping Min Order (BDT, optional)" value={newZone.data.free_shipping_min} onChange={(e) => newZone.setData('free_shipping_min', e.target.value)} />
                        <button type="submit" className="adm-btn" style={{ justifyContent: 'center' }} disabled={newZone.processing}>
                            Create Zone
                        </button>
                    </form>
                </div>
            </div>
        </AdminLayout>
    );
}
