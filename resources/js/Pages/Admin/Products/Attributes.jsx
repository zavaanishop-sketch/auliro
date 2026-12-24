import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Head, router, useForm } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/AdminLayout';

const slugify = (s) =>
    (s || '').toLowerCase().trim().replace(/[^a-z0-9\s-]/g, '').replace(/\s+/g, '-').replace(/-+/g, '-');

const TYPE_LABELS = {
    button: 'Button / Label',
    color: 'Color',
    select: 'Select',
};

const WP_PALETTE = [
    '#000000', '#FFFFFF', '#6B7280', '#D1D5DB',
    '#DC2626', '#991B1B', '#E11D48', '#F472B6',
    '#EA580C', '#F59E0B', '#FACC15', '#FEF3C7',
    '#15803D', '#004D40', '#0D9488', '#84CC16',
    '#1E3A8A', '#2563EB', '#0284C7', '#7E22CE',
    '#78350F', '#A16207', '#D6C7B2', '#4D7C0F',
];

function WpColorPicker({ value, onChange, defaultColor = '#004D40' }) {
    const [open, setOpen] = useState(false);
    const wrapRef = useRef(null);
    const safeColor = /^#[0-9A-Fa-f]{6}$/.test(value || '') ? value : defaultColor;

    useEffect(() => {
        const handleOutside = (e) => {
            if (wrapRef.current && !wrapRef.current.contains(e.target)) {
                setOpen(false);
            }
        };
        document.addEventListener('mousedown', handleOutside);
        return () => document.removeEventListener('mousedown', handleOutside);
    }, []);

    return (
        <div ref={wrapRef} style={{ position: 'relative', display: 'inline-block' }}>
            {/* Authentic WordPress "Select Color" split button */}
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <button
                    type="button"
                    onClick={() => setOpen((v) => !v)}
                    style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        padding: 0,
                        border: '1px solid #8c8f94',
                        borderRadius: 3,
                        overflow: 'hidden',
                        background: '#f6f7f7',
                        cursor: 'pointer',
                        height: 32,
                    }}
                >
                    <span style={{
                        width: 32,
                        height: '100%',
                        backgroundColor: safeColor,
                        borderRight: '1px solid #8c8f94',
                        display: 'inline-block',
                    }} />
                    <span style={{ padding: '0 10px', fontSize: 12.5, color: '#2c3338', fontWeight: 500 }}>
                        Select Color
                    </span>
                </button>
                <input
                    type="text"
                    className="adm-input"
                    value={value || ''}
                    onChange={(e) => onChange(e.target.value)}
                    placeholder="#004D40"
                    style={{ width: 92, height: 32, fontFamily: 'monospace', fontSize: 12 }}
                />
            </div>

            {open && (
                <div
                    style={{
                        position: 'absolute',
                        top: 'calc(100% + 6px)',
                        left: 0,
                        width: 248,
                        background: '#fff',
                        border: '1px solid #c3c4c7',
                        borderRadius: 3,
                        boxShadow: '0 4px 14px rgba(0,0,0,0.14)',
                        padding: 10,
                        zIndex: 60,
                    }}
                >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8, gap: 6 }}>
                        <input
                            type="text"
                            className="adm-input"
                            value={value || ''}
                            onChange={(e) => onChange(e.target.value)}
                            style={{ width: 102, height: 28, fontFamily: 'monospace', fontSize: 12, padding: '0 6px' }}
                        />
                        <div style={{ display: 'flex', gap: 4 }}>
                            <button
                                type="button"
                                className="adm-btn adm-btn-secondary"
                                style={{ padding: '2px 8px', fontSize: 11.5, height: 28 }}
                                onClick={() => onChange(defaultColor)}
                            >
                                Default
                            </button>
                            <button
                                type="button"
                                className="adm-btn adm-btn-secondary"
                                style={{ padding: '2px 8px', fontSize: 11.5, height: 28 }}
                                onClick={() => onChange('#FFFFFF')}
                            >
                                Clear
                            </button>
                        </div>
                    </div>

                    {/* Full native spectrum picker */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10, paddingBottom: 10, borderBottom: '1px solid #eee' }}>
                        <input
                            type="color"
                            value={safeColor}
                            onChange={(e) => onChange(e.target.value.toUpperCase())}
                            aria-label="Open full color spectrum"
                            style={{ width: '100%', height: 34, padding: 1, border: '1px solid #c3c4c7', borderRadius: 2, cursor: 'pointer', background: '#fff' }}
                        />
                    </div>

                    {/* Quick Palette Swatches */}
                    <div style={{ fontSize: 11, color: '#646970', marginBottom: 6 }}>Palette</div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(8, 1fr)', gap: 5 }}>
                        {WP_PALETTE.map((hex) => {
                            const active = safeColor.toLowerCase() === hex.toLowerCase();
                            return (
                                <button
                                    key={hex}
                                    type="button"
                                    title={hex}
                                    onClick={() => {
                                        onChange(hex);
                                        setOpen(false);
                                    }}
                                    style={{
                                        width: 24,
                                        height: 24,
                                        padding: 0,
                                        borderRadius: 2,
                                        backgroundColor: hex,
                                        border: active ? '2px solid #2271b1' : '1px solid rgba(0,0,0,0.2)',
                                        cursor: 'pointer',
                                    }}
                                />
                            );
                        })}
                    </div>
                </div>
            )}
        </div>
    );
}

const fieldLabel = {
    display: 'block',
    fontSize: 12.5,
    fontWeight: 600,
    color: '#1d2327',
    marginBottom: 4,
};

const fieldDesc = {
    display: 'block',
    fontSize: 11.5,
    color: '#646970',
    marginTop: 4,
    lineHeight: 1.4,
    fontStyle: 'italic',
};

function ConfigureTermsView({ attr, onBack }) {
    const [editingTerm, setEditingTerm] = useState(null);
    const isColor = attr.type === 'color';

    const form = useForm({
        name: '',
        slug: '',
        swatch_value: '#004D40',
    });

    const reset = () => {
        setEditingTerm(null);
        form.setData({ name: '', slug: '', swatch_value: '#004D40' });
        form.clearErrors();
    };

    const startEdit = (term) => {
        setEditingTerm(term);
        form.setData({
            name: term.name,
            slug: term.slug,
            swatch_value: term.swatch_value || '#004D40',
        });
    };

    const submit = (e) => {
        e.preventDefault();
        if (editingTerm) {
            form.put(`/admin/products/attributes/${attr.id}/terms/${editingTerm.id}`, {
                preserveScroll: true,
                onSuccess: reset,
            });
        } else {
            form.post(`/admin/products/attributes/${attr.id}/terms`, {
                preserveScroll: true,
                onSuccess: reset,
            });
        }
    };

    const removeTerm = (term) => {
        if (!confirm(`Delete "${term.name}" from ${attr.name}?`)) return;
        router.delete(`/admin/products/attributes/${attr.id}/terms/${term.id}`, {
            preserveScroll: true,
            onSuccess: () => {
                if (editingTerm?.id === term.id) reset();
            },
        });
    };

    return (
        <div>
            <div style={{ marginBottom: 14, display: 'flex', alignItems: 'center', gap: 10, fontSize: 13 }}>
                <button
                    type="button"
                    onClick={onBack}
                    style={{ border: 0, background: 'none', color: '#2271b1', cursor: 'pointer', padding: 0, fontSize: 13 }}
                >
                    ← Back to Attributes
                </button>
                <span style={{ color: '#c3c4c7' }}>|</span>
                <span style={{ color: '#50575e' }}>
                    Attribute: <strong style={{ color: '#1d2327' }}>{attr.name}</strong> ({TYPE_LABELS[attr.type] || attr.type})
                </span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'minmax(280px, 340px) minmax(0, 1fr)', gap: 22, alignItems: 'start' }}>
                {/* Left Column: Add / Edit Term */}
                <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                    <h2 style={{ fontSize: 14, fontWeight: 600, margin: 0, color: '#1d2327' }}>
                        {editingTerm ? `Edit ${attr.name}: ${editingTerm.name}` : `Add new ${attr.name}`}
                    </h2>

                    <div>
                        <label htmlFor="term-name" style={fieldLabel}>Name</label>
                        <input
                            id="term-name"
                            className="adm-input"
                            value={form.data.name}
                            onChange={(e) => {
                                const name = e.target.value;
                                form.setData({ ...form.data, name, slug: editingTerm ? form.data.slug : slugify(name) });
                            }}
                            required
                        />
                        <span style={fieldDesc}>The name is how it appears on your site.</span>
                        {form.errors.name && <span style={{ color: 'var(--adm-danger)', fontSize: 11.5 }}>{form.errors.name}</span>}
                    </div>

                    <div>
                        <label htmlFor="term-slug" style={fieldLabel}>Slug</label>
                        <input
                            id="term-slug"
                            className="adm-input"
                            value={form.data.slug}
                            onChange={(e) => form.setData('slug', e.target.value)}
                        />
                        <span style={fieldDesc}>The &ldquo;slug&rdquo; is the URL-friendly version of the name.</span>
                    </div>

                    {isColor && (
                        <div>
                            <label style={fieldLabel}>Color</label>
                            <WpColorPicker
                                value={form.data.swatch_value}
                                onChange={(val) => form.setData('swatch_value', val)}
                                defaultColor="#004D40"
                            />
                            <span style={fieldDesc}>Click <strong>Select Color</strong> to open the WordPress-style color palette or pick any custom shade.</span>
                        </div>
                    )}

                    <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                        <button type="submit" className="adm-btn" disabled={form.processing}>
                            {editingTerm ? 'Update' : `Add new ${attr.name}`}
                        </button>
                        {editingTerm && (
                            <button type="button" className="adm-btn adm-btn-secondary" onClick={reset}>
                                Cancel
                            </button>
                        )}
                    </div>
                </form>

                {/* Right Column: Classic WP Terms List Table */}
                <div style={{ background: '#fff', border: '1px solid #c3c4c7', boxShadow: '0 1px 1px rgba(0,0,0,0.04)' }}>
                    <table className="adm-table" style={{ margin: 0 }}>
                        <thead>
                            <tr>
                                {isColor && <th style={{ width: 64 }}>Color</th>}
                                <th>Name</th>
                                <th style={{ width: '32%' }}>Slug</th>
                            </tr>
                        </thead>
                        <tbody>
                            {attr.terms.length === 0 ? (
                                <tr>
                                    <td colSpan={isColor ? 3 : 2} style={{ textAlign: 'center', color: '#646970', padding: 24 }}>
                                        No {attr.name.toLowerCase()} terms found.
                                    </td>
                                </tr>
                            ) : attr.terms.map((t) => (
                                <tr key={t.id}>
                                    {isColor && (
                                        <td>
                                            <input
                                                type="color"
                                                value={t.swatch_value || '#141716'}
                                                onChange={(e) => {
                                                    router.put(`/admin/products/attributes/${attr.id}/terms/${t.id}`, {
                                                        name: t.name,
                                                        slug: t.slug,
                                                        swatch_value: e.target.value,
                                                    }, { preserveScroll: true });
                                                }}
                                                title={`Change color for ${t.name}`}
                                                style={{
                                                    width: 28,
                                                    height: 28,
                                                    padding: 0,
                                                    border: '1px solid rgba(0,0,0,0.2)',
                                                    borderRadius: 3,
                                                    cursor: 'pointer',
                                                    background: 'none',
                                                }}
                                            />
                                        </td>
                                    )}
                                    <td>
                                        <strong>
                                            <button
                                                type="button"
                                                onClick={() => startEdit(t)}
                                                style={{ border: 0, background: 'none', color: '#2271b1', fontWeight: 600, cursor: 'pointer', padding: 0, fontSize: 13 }}
                                            >
                                                {t.name}
                                            </button>
                                        </strong>
                                        <div style={{ fontSize: 11.5, marginTop: 3, display: 'flex', gap: 6, color: '#a7aaad' }}>
                                            <button
                                                type="button"
                                                onClick={() => startEdit(t)}
                                                style={{ border: 0, background: 'none', color: '#2271b1', cursor: 'pointer', padding: 0, fontSize: 11.5 }}
                                            >
                                                Edit
                                            </button>
                                            <span>|</span>
                                            <button
                                                type="button"
                                                onClick={() => removeTerm(t)}
                                                style={{ border: 0, background: 'none', color: '#b32d2e', cursor: 'pointer', padding: 0, fontSize: 11.5 }}
                                            >
                                                Delete
                                            </button>
                                        </div>
                                    </td>
                                    <td style={{ fontSize: 12.5, color: '#50575e' }}>
                                        {t.slug}
                                        {isColor && t.swatch_value && (
                                            <div style={{ fontSize: 11, color: '#646970', fontFamily: 'monospace' }}>
                                                {t.swatch_value.toUpperCase()}
                                            </div>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}

export default function ProductAttributes({ attributes = [] }) {
    const [configureId, setConfigureId] = useState(null);
    const [editingAttr, setEditingAttr] = useState(null);
    const form = useForm({ name: '', slug: '', type: 'select' });

    const activeAttr = useMemo(
        () => attributes.find((a) => a.id === configureId) || null,
        [attributes, configureId],
    );

    const startEdit = (attr) => {
        setEditingAttr(attr);
        form.setData({ name: attr.name, slug: attr.slug, type: attr.type });
        form.clearErrors();
    };

    const resetForm = () => {
        setEditingAttr(null);
        form.setData({ name: '', slug: '', type: 'select' });
        form.clearErrors();
    };

    const submit = (e) => {
        e.preventDefault();
        if (editingAttr) {
            form.put(`/admin/products/attributes/${editingAttr.id}`, {
                preserveScroll: true,
                onSuccess: resetForm,
            });
        } else {
            form.post('/admin/products/attributes', {
                preserveScroll: true,
                onSuccess: resetForm,
            });
        }
    };

    const removeAttr = (attr) => {
        if (!confirm(`Are you sure you want to delete "${attr.name}"? All its terms will also be removed.`)) return;
        router.delete(`/admin/products/attributes/${attr.id}`, {
            preserveScroll: true,
            onSuccess: () => {
                if (editingAttr?.id === attr.id) resetForm();
            },
        });
    };

    return (
        <AdminLayout title={activeAttr ? `Product ${activeAttr.name}` : 'Attributes'}>
            <Head title="Attributes — Auliro Admin" />

            {activeAttr ? (
                <ConfigureTermsView attr={activeAttr} onBack={() => setConfigureId(null)} />
            ) : (
                <div>
                    <p style={{ fontSize: 13, color: '#50575e', margin: '0 0 18px', maxWidth: 820 }}>
                        Attributes let you define extra product data, such as size or color. You can use these attributes in the shop sidebar using the &ldquo;layered nav&rdquo; widgets.
                    </p>

                    <div style={{ display: 'grid', gridTemplateColumns: 'minmax(280px, 340px) minmax(0, 1fr)', gap: 22, alignItems: 'start' }}>
                        {/* Left Column: Add new attribute */}
                        <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                            <h2 style={{ fontSize: 14, fontWeight: 600, margin: 0, color: '#1d2327' }}>
                                {editingAttr ? `Edit attribute: ${editingAttr.name}` : 'Add new attribute'}
                            </h2>

                            <div>
                                <label htmlFor="attr-name" style={fieldLabel}>Name</label>
                                <input
                                    id="attr-name"
                                    className="adm-input"
                                    value={form.data.name}
                                    onChange={(e) => {
                                        const name = e.target.value;
                                        form.setData({ ...form.data, name, slug: editingAttr ? form.data.slug : slugify(name) });
                                    }}
                                    required
                                />
                                <span style={fieldDesc}>Name for the attribute (shown on the front-end).</span>
                                {form.errors.name && <span style={{ color: 'var(--adm-danger)', fontSize: 11.5 }}>{form.errors.name}</span>}
                            </div>

                            <div>
                                <label htmlFor="attr-slug" style={fieldLabel}>Slug</label>
                                <input
                                    id="attr-slug"
                                    className="adm-input"
                                    value={form.data.slug}
                                    onChange={(e) => form.setData('slug', e.target.value)}
                                />
                                <span style={fieldDesc}>Unique slug/reference for the attribute; must be no more than 28 characters.</span>
                            </div>

                            <div>
                                <label htmlFor="attr-type" style={fieldLabel}>Type</label>
                                <select
                                    id="attr-type"
                                    className="adm-select"
                                    value={form.data.type}
                                    onChange={(e) => form.setData('type', e.target.value)}
                                >
                                    <option value="select">Select</option>
                                    <option value="color">Color</option>
                                    <option value="button">Button / Label</option>
                                </select>
                                <span style={fieldDesc}>Determines how this attribute&apos;s values are displayed. Choose <strong>Color</strong> to show real color swatches.</span>
                            </div>

                            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                                <button type="submit" className="adm-btn" disabled={form.processing}>
                                    {editingAttr ? 'Update attribute' : 'Add attribute'}
                                </button>
                                {editingAttr && (
                                    <button type="button" className="adm-btn adm-btn-secondary" onClick={resetForm}>
                                        Cancel
                                    </button>
                                )}
                            </div>
                        </form>

                        {/* Right Column: Classic WooCommerce Attributes WP List Table */}
                        <div style={{ background: '#fff', border: '1px solid #c3c4c7', boxShadow: '0 1px 1px rgba(0,0,0,0.04)' }}>
                            <table className="adm-table" style={{ margin: 0 }}>
                                <thead>
                                    <tr>
                                        <th style={{ width: '24%' }}>Name</th>
                                        <th style={{ width: '18%' }}>Slug</th>
                                        <th style={{ width: '14%' }}>Type</th>
                                        <th>Terms</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {attributes.length === 0 ? (
                                        <tr>
                                            <td colSpan="4" style={{ textAlign: 'center', color: '#646970', padding: 24 }}>
                                                No attributes currently exist.
                                            </td>
                                        </tr>
                                    ) : attributes.map((attr) => (
                                        <tr key={attr.id}>
                                            <td>
                                                <strong>
                                                    <button
                                                        type="button"
                                                        onClick={() => startEdit(attr)}
                                                        style={{ border: 0, background: 'none', color: '#2271b1', fontWeight: 600, cursor: 'pointer', padding: 0, fontSize: 13 }}
                                                    >
                                                        {attr.name}
                                                    </button>
                                                </strong>
                                                <div style={{ fontSize: 11.5, marginTop: 3, display: 'flex', gap: 6, color: '#a7aaad' }}>
                                                    <button
                                                        type="button"
                                                        onClick={() => startEdit(attr)}
                                                        style={{ border: 0, background: 'none', color: '#2271b1', cursor: 'pointer', padding: 0, fontSize: 11.5 }}
                                                    >
                                                        Edit
                                                    </button>
                                                    <span>|</span>
                                                    <button
                                                        type="button"
                                                        onClick={() => removeAttr(attr)}
                                                        style={{ border: 0, background: 'none', color: '#b32d2e', cursor: 'pointer', padding: 0, fontSize: 11.5 }}
                                                    >
                                                        Delete
                                                    </button>
                                                </div>
                                            </td>
                                            <td style={{ fontSize: 12.5, color: '#50575e' }}>{attr.slug}</td>
                                            <td style={{ fontSize: 12.5, color: '#50575e' }}>{TYPE_LABELS[attr.type] || attr.type}</td>
                                            <td style={{ fontSize: 12.5, color: '#50575e' }}>
                                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center', marginBottom: 4 }}>
                                                    {attr.terms.length === 0 ? (
                                                        <span style={{ color: '#8c8f94' }}>—</span>
                                                    ) : attr.type === 'color' ? (
                                                        attr.terms.map((t) => (
                                                            <span key={t.id} style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                                                                <span style={{ width: 11, height: 11, borderRadius: 2, background: t.swatch_value || '#141716', border: '1px solid rgba(0,0,0,0.2)', display: 'inline-block' }} />
                                                                <span>{t.name}</span>
                                                            </span>
                                                        ))
                                                    ) : (
                                                        <span>{attr.terms.map((t) => t.name).join(', ')}</span>
                                                    )}
                                                </div>
                                                <button
                                                    type="button"
                                                    onClick={() => setConfigureId(attr.id)}
                                                    style={{ border: 0, background: 'none', color: '#2271b1', cursor: 'pointer', padding: 0, fontSize: 12 }}
                                                >
                                                    Configure terms
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            )}
        </AdminLayout>
    );
}
