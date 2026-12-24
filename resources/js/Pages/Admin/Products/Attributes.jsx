import React, { useState } from 'react';
import { Head, router, useForm } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/AdminLayout';

const slugify = (s) =>
    (s || '').toLowerCase().trim().replace(/[^a-z0-9\s-]/g, '').replace(/\s+/g, '-').replace(/-+/g, '-');

function TermManager({ attr }) {
    const termForm = useForm({
        name: '',
        slug: '',
        swatch_value: '#0B5D43',
    });

    const addTerm = (e) => {
        e.preventDefault();
        termForm.post(`/admin/products/attributes/${attr.id}/terms`, {
            preserveScroll: true,
            onSuccess: () => termForm.reset('name', 'slug'),
        });
    };

    return (
        <div style={{ marginTop: 12, paddingTop: 12, borderTop: '1px solid #DCDBE0' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 12 }}>
                {attr.terms.length === 0 ? (
                    <span style={{ fontSize: 12, color: 'var(--adm-muted)' }}>No terms yet. Add your first term below.</span>
                ) : attr.terms.map((t) => (
                    <span
                        key={t.id}
                        style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 6,
                            padding: '4px 10px',
                            border: '1px solid #C3C4C7',
                            background: '#F6F7F7',
                            borderRadius: 3,
                            fontSize: 12,
                        }}
                    >
                        {attr.type === 'color' && t.swatch_value && (
                            <span style={{ width: 12, height: 12, borderRadius: '50%', background: t.swatch_value, border: '1px solid rgba(0,0,0,0.2)' }} />
                        )}
                        <span>{t.name}</span>
                        <button
                            type="button"
                            onClick={() => router.delete(`/admin/products/attributes/${attr.id}/terms/${t.id}`, { preserveScroll: true })}
                            style={{ border: 0, background: 'none', color: 'var(--adm-danger)', cursor: 'pointer', padding: 0, fontWeight: 700 }}
                            title="Delete term"
                        >
                            ×
                        </button>
                    </span>
                ))}
            </div>

            <form onSubmit={addTerm} style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
                <input
                    className="adm-input"
                    style={{ width: 180 }}
                    placeholder={attr.type === 'color' ? 'e.g. Emerald Green' : 'e.g. XXL or 8-9Y'}
                    value={termForm.data.name}
                    onChange={(e) => termForm.setData({ ...termForm.data, name: e.target.value, slug: slugify(e.target.value) })}
                    required
                />
                {attr.type === 'color' && (
                    <input
                        type="color"
                        value={termForm.data.swatch_value}
                        onChange={(e) => termForm.setData('swatch_value', e.target.value)}
                        style={{ width: 42, height: 34, padding: 2, border: '1px solid #8C8F94', background: '#fff', cursor: 'pointer' }}
                        title="Pick color swatch"
                    />
                )}
                <button type="submit" className="adm-btn adm-btn-secondary" disabled={termForm.processing}>
                    + Add {attr.name}
                </button>
            </form>
        </div>
    );
}

export default function ProductAttributes({ attributes = [] }) {
    const [openId, setOpenId] = useState(attributes[0]?.id ?? null);
    const form = useForm({ name: '', slug: '', type: 'button' });

    const submit = (e) => {
        e.preventDefault();
        form.post('/admin/products/attributes', {
            preserveScroll: true,
            onSuccess: () => form.reset('name', 'slug'),
        });
    };

    return (
        <AdminLayout title="Product Attributes">
            <Head title="Attributes — Auliro Admin" />

            <div style={{ display: 'grid', gridTemplateColumns: 'minmax(280px, 340px) minmax(0, 1fr)', gap: 20, alignItems: 'start' }}>
                {/* Left: Add New Attribute */}
                <div className="adm-panel">
                    <div className="adm-panel-head">Add new attribute</div>
                    <form className="adm-panel-body" onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                        <div>
                            <label style={{ display: 'block', fontWeight: 600, marginBottom: 4 }}>Name *</label>
                            <input
                                className="adm-input"
                                placeholder="e.g. Size, Color, Fabric, Age"
                                value={form.data.name}
                                onChange={(e) => form.setData({ ...form.data, name: e.target.value, slug: slugify(e.target.value) })}
                                required
                            />
                        </div>
                        <div>
                            <label style={{ display: 'block', fontWeight: 600, marginBottom: 4 }}>Slug</label>
                            <input
                                className="adm-input"
                                placeholder="e.g. size, color, fabric"
                                value={form.data.slug}
                                onChange={(e) => form.setData('slug', e.target.value)}
                            />
                        </div>
                        <div>
                            <label style={{ display: 'block', fontWeight: 600, marginBottom: 4 }}>Display Type</label>
                            <select className="adm-select" value={form.data.type} onChange={(e) => form.setData('type', e.target.value)}>
                                <option value="button">Button / Label (Size, Age, Fabric)</option>
                                <option value="color">Color Swatch (Hex Color Picker)</option>
                                <option value="select">Dropdown Select</option>
                            </select>
                        </div>
                        <button type="submit" className="adm-btn" style={{ justifyContent: 'center' }} disabled={form.processing}>
                            Add attribute
                        </button>
                    </form>
                </div>

                {/* Right: Attributes List + Term Manager */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                    {attributes.map((attr) => (
                        <div key={attr.id} className="adm-panel" style={{ marginBottom: 0 }}>
                            <div className="adm-panel-head">
                                <div>
                                    <strong>{attr.name}</strong>{' '}
                                    <span className="adm-pill adm-pill-blue" style={{ marginLeft: 6 }}>{attr.type}</span>
                                    <span style={{ color: 'var(--adm-muted)', fontWeight: 400, marginLeft: 8, fontSize: 12 }}>
                                        slug: <code>{attr.slug}</code> · {attr.terms.length} terms
                                    </span>
                                </div>
                                <div style={{ display: 'flex', gap: 8 }}>
                                    <button
                                        type="button"
                                        className="adm-btn adm-btn-secondary"
                                        style={{ padding: '4px 10px', fontSize: 12 }}
                                        onClick={() => setOpenId(openId === attr.id ? null : attr.id)}
                                    >
                                        {openId === attr.id ? 'Hide terms' : 'Configure terms'}
                                    </button>
                                    <button
                                        type="button"
                                        className="adm-btn adm-btn-danger"
                                        style={{ padding: '4px 8px', fontSize: 12 }}
                                        onClick={() => { if (confirm(`Delete attribute "${attr.name}" and all its terms?`)) router.delete(`/admin/products/attributes/${attr.id}`); }}
                                    >
                                        Delete
                                    </button>
                                </div>
                            </div>
                            <div className="adm-panel-body" style={{ paddingTop: 10 }}>
                                <div style={{ fontSize: 12, color: 'var(--adm-muted)' }}>
                                    {attr.terms.length > 0 ? attr.terms.map((t) => t.name).join(', ') : 'No terms configured'}
                                </div>
                                {openId === attr.id && <TermManager attr={attr} />}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </AdminLayout>
    );
}
