import React, { useState } from 'react';
import { Head, Link, router, useForm } from '@inertiajs/react';
import { Lock, Settings, ShieldAlert } from 'lucide-react';
import AdminLayout from '../../../Layouts/AdminLayout';

const TABS = [
    { id: 'general', label: 'General', icon: Settings },
    { id: 'restriction', label: 'Usage restriction', icon: ShieldAlert },
    { id: 'limits', label: 'Usage limits', icon: Lock },
];

export default function CouponEdit({ coupon, products = [], categories = [] }) {
    const isEdit = Boolean(coupon);
    const [activeTab, setActiveTab] = useState('general');

    const form = useForm({
        code: coupon?.code || '',
        description: coupon?.description || '',
        type: coupon?.type || 'fixed_cart',
        value: coupon?.value || '0',
        min_spend: coupon?.min_spend || '',
        max_spend: coupon?.max_spend || '',
        individual_use: coupon?.individual_use ?? false,
        exclude_sale_items: coupon?.exclude_sale_items ?? false,
        free_shipping: coupon?.free_shipping ?? false,
        usage_limit: coupon?.usage_limit || '',
        usage_limit_per_user: coupon?.usage_limit_per_user || '',
        product_ids: coupon?.product_ids || [],
        excluded_product_ids: coupon?.excluded_product_ids || [],
        category_ids: coupon?.category_ids || [],
        excluded_category_ids: coupon?.excluded_category_ids || [],
        email_restrictions: coupon?.email_restrictions || '',
        starts_at: coupon?.starts_at || '',
        expires_at: coupon?.expires_at || '',
        is_active: coupon?.is_active ?? true,
    });

    const generateCode = () => {
        const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
        let out = '';
        for (let i = 0; i < 8; i++) out += chars[Math.floor(Math.random() * chars.length)];
        form.setData('code', out);
    };

    const toggleId = (field, id) => {
        const list = form.data[field] || [];
        form.setData(field, list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);
    };

    const submit = (e) => {
        e.preventDefault();
        if (isEdit) {
            form.put(`/admin/coupons/${coupon.id}`, { preserveScroll: true });
        } else {
            form.post('/admin/coupons');
        }
    };

    return (
        <AdminLayout title={isEdit ? 'Edit coupon' : 'Add new coupon'}>
            <Head title={`${isEdit ? 'Edit' : 'Add'} Coupon — Auliro Admin`} />

            <form onSubmit={submit} style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 280px', gap: 18, alignItems: 'start' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                    <div>
                        <div style={{ display: 'flex', gap: 8 }}>
                            <input
                                className="adm-input"
                                placeholder="Coupon code"
                                style={{ fontSize: 18, padding: '8px 12px', fontWeight: 600, textTransform: 'uppercase' }}
                                value={form.data.code}
                                onChange={(e) => form.setData('code', e.target.value.toUpperCase())}
                                required
                            />
                            <button type="button" className="adm-btn adm-btn-secondary" style={{ whiteSpace: 'nowrap' }} onClick={generateCode}>
                                Generate coupon code
                            </button>
                        </div>
                        {form.errors.code && <div style={{ color: 'var(--adm-danger)', fontSize: 12, marginTop: 4 }}>{form.errors.code}</div>}
                    </div>

                    <textarea
                        className="adm-textarea"
                        rows="2"
                        placeholder="Description (optional)"
                        value={form.data.description}
                        onChange={(e) => form.setData('description', e.target.value)}
                    />

                    {/* Classic WooCommerce Coupon Data Meta Box */}
                    <div className="adm-panel" style={{ marginBottom: 0 }}>
                        <div className="adm-panel-head">Coupon data</div>
                        <div style={{ display: 'grid', gridTemplateColumns: '175px minmax(0, 1fr)', minHeight: 260 }}>
                            <div style={{ background: '#FAFAFA', borderRight: '1px solid #DCDBE0' }}>
                                {TABS.map((t) => {
                                    const Icon = t.icon;
                                    const active = activeTab === t.id;
                                    return (
                                        <button
                                            key={t.id}
                                            type="button"
                                            onClick={() => setActiveTab(t.id)}
                                            style={{
                                                width: '100%', display: 'flex', alignItems: 'center', gap: 8,
                                                padding: '11px 12px', border: 0, borderBottom: '1px solid #EEEEEE',
                                                background: active ? '#EEEEEE' : 'transparent',
                                                color: active ? '#1D2327' : '#2271B1',
                                                fontWeight: active ? 600 : 400, cursor: 'pointer', fontSize: 12.5, textAlign: 'left',
                                            }}
                                        >
                                            <Icon size={14} /> {t.label}
                                        </button>
                                    );
                                })}
                            </div>

                            <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 12, fontSize: 13 }}>
                                {activeTab === 'general' && (
                                    <>
                                        <div style={{ display: 'grid', gridTemplateColumns: '160px 1fr', alignItems: 'center', gap: 10 }}>
                                            <label>Discount type</label>
                                            <select className="adm-select" style={{ maxWidth: 240 }} value={form.data.type} onChange={(e) => form.setData('type', e.target.value)}>
                                                <option value="fixed_cart">Fixed cart discount</option>
                                                <option value="percent">Percentage discount</option>
                                                <option value="fixed_product">Fixed product discount</option>
                                            </select>
                                        </div>
                                        <div style={{ display: 'grid', gridTemplateColumns: '160px 1fr', alignItems: 'center', gap: 10 }}>
                                            <label>Coupon amount {form.data.type === 'percent' ? '(%)' : '(৳)'}</label>
                                            <input type="number" step="0.01" className="adm-input" style={{ maxWidth: 200 }} value={form.data.value} onChange={(e) => form.setData('value', e.target.value)} required />
                                        </div>
                                        <div style={{ display: 'grid', gridTemplateColumns: '160px 1fr', alignItems: 'center', gap: 10 }}>
                                            <label>Allow free shipping</label>
                                            <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                                                <input type="checkbox" checked={form.data.free_shipping} onChange={(e) => form.setData('free_shipping', e.target.checked)} />
                                                Check this box if the coupon grants free shipping
                                            </label>
                                        </div>
                                        <div style={{ display: 'grid', gridTemplateColumns: '160px 1fr', alignItems: 'center', gap: 10 }}>
                                            <label>Coupon start date</label>
                                            <input type="datetime-local" className="adm-input" style={{ maxWidth: 240 }} value={form.data.starts_at} onChange={(e) => form.setData('starts_at', e.target.value)} />
                                        </div>
                                        <div style={{ display: 'grid', gridTemplateColumns: '160px 1fr', alignItems: 'center', gap: 10 }}>
                                            <label>Coupon expiry date</label>
                                            <input type="datetime-local" className="adm-input" style={{ maxWidth: 240 }} value={form.data.expires_at} onChange={(e) => form.setData('expires_at', e.target.value)} />
                                        </div>
                                    </>
                                )}

                                {activeTab === 'restriction' && (
                                    <>
                                        <div style={{ display: 'grid', gridTemplateColumns: '160px 1fr', alignItems: 'center', gap: 10 }}>
                                            <label>Minimum spend (৳)</label>
                                            <input type="number" step="0.01" className="adm-input" style={{ maxWidth: 200 }} placeholder="No minimum" value={form.data.min_spend} onChange={(e) => form.setData('min_spend', e.target.value)} />
                                        </div>
                                        <div style={{ display: 'grid', gridTemplateColumns: '160px 1fr', alignItems: 'center', gap: 10 }}>
                                            <label>Maximum spend (৳)</label>
                                            <input type="number" step="0.01" className="adm-input" style={{ maxWidth: 200 }} placeholder="No maximum" value={form.data.max_spend} onChange={(e) => form.setData('max_spend', e.target.value)} />
                                        </div>
                                        <div style={{ display: 'grid', gridTemplateColumns: '160px 1fr', alignItems: 'center', gap: 10 }}>
                                            <label>Individual use only</label>
                                            <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                                                <input type="checkbox" checked={form.data.individual_use} onChange={(e) => form.setData('individual_use', e.target.checked)} />
                                                Cannot be used with other coupons
                                            </label>
                                        </div>
                                        <div style={{ display: 'grid', gridTemplateColumns: '160px 1fr', alignItems: 'center', gap: 10 }}>
                                            <label>Exclude sale items</label>
                                            <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                                                <input type="checkbox" checked={form.data.exclude_sale_items} onChange={(e) => form.setData('exclude_sale_items', e.target.checked)} />
                                                Do not apply to items on sale
                                            </label>
                                        </div>
                                        <div style={{ display: 'grid', gridTemplateColumns: '160px 1fr', gap: 10 }}>
                                            <label>Allowed categories</label>
                                            <div style={{ maxHeight: 130, overflowY: 'auto', border: '1px solid #C3C4C7', padding: 8, display: 'flex', flexDirection: 'column', gap: 4 }}>
                                                {categories.map((c) => (
                                                    <label key={c.id} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12 }}>
                                                        <input type="checkbox" checked={form.data.category_ids.includes(c.id)} onChange={() => toggleId('category_ids', c.id)} />
                                                        {c.name}
                                                    </label>
                                                ))}
                                            </div>
                                        </div>
                                        <div style={{ display: 'grid', gridTemplateColumns: '160px 1fr', gap: 10 }}>
                                            <label>Allowed products</label>
                                            <div style={{ maxHeight: 130, overflowY: 'auto', border: '1px solid #C3C4C7', padding: 8, display: 'flex', flexDirection: 'column', gap: 4 }}>
                                                {products.map((p) => (
                                                    <label key={p.id} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12 }}>
                                                        <input type="checkbox" checked={form.data.product_ids.includes(p.id)} onChange={() => toggleId('product_ids', p.id)} />
                                                        {p.title}
                                                    </label>
                                                ))}
                                            </div>
                                        </div>
                                        <div style={{ display: 'grid', gridTemplateColumns: '160px 1fr', alignItems: 'center', gap: 10 }}>
                                            <label>Allowed emails</label>
                                            <input className="adm-input" placeholder="Comma separated (optional)" value={form.data.email_restrictions} onChange={(e) => form.setData('email_restrictions', e.target.value)} />
                                        </div>
                                    </>
                                )}

                                {activeTab === 'limits' && (
                                    <>
                                        <div style={{ display: 'grid', gridTemplateColumns: '180px 1fr', alignItems: 'center', gap: 10 }}>
                                            <label>Usage limit per coupon</label>
                                            <input type="number" className="adm-input" style={{ maxWidth: 160 }} placeholder="Unlimited usage" value={form.data.usage_limit} onChange={(e) => form.setData('usage_limit', e.target.value)} />
                                        </div>
                                        <div style={{ display: 'grid', gridTemplateColumns: '180px 1fr', alignItems: 'center', gap: 10 }}>
                                            <label>Usage limit per user</label>
                                            <input type="number" className="adm-input" style={{ maxWidth: 160 }} placeholder="Unlimited usage" value={form.data.usage_limit_per_user} onChange={(e) => form.setData('usage_limit_per_user', e.target.value)} />
                                        </div>
                                    </>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right Publish Box */}
                <div className="adm-panel">
                    <div className="adm-panel-head">Publish</div>
                    <div className="adm-panel-body" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                        <label style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                            <input type="checkbox" checked={form.data.is_active} onChange={(e) => form.setData('is_active', e.target.checked)} />
                            Active coupon
                        </label>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 10, borderTop: '1px solid #DCDBE0' }}>
                            {isEdit ? (
                                <button type="button" onClick={() => { if (confirm('Delete this coupon?')) router.delete(`/admin/coupons/${coupon.id}`); }} style={{ border: 0, background: 'none', color: 'var(--adm-danger)', cursor: 'pointer', fontSize: 12, padding: 0 }}>
                                    Delete coupon
                                </button>
                            ) : <Link href="/admin/coupons" style={{ fontSize: 12, color: '#2271B1' }}>← All Coupons</Link>}
                            <button type="submit" className="adm-btn" disabled={form.processing}>
                                {isEdit ? 'Update' : 'Publish'}
                            </button>
                        </div>
                    </div>
                </div>
            </form>
        </AdminLayout>
    );
}
