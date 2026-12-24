import React, { useRef, useState } from 'react';
import { Head, router, useForm } from '@inertiajs/react';
import { Image as ImageIcon, Trash2, Upload, X } from 'lucide-react';
import AdminLayout from '../../../Layouts/AdminLayout';

const slugify = (val) =>
    String(val || '')
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9\s-]/g, '')
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-');

export default function Brands({ brands = [], mediaList = [] }) {
    const [editing, setEditing] = useState(null);
    const [logoPreview, setLogoPreview] = useState('');
    const [mediaOpen, setMediaOpen] = useState(false);
    const fileInputRef = useRef(null);

    const form = useForm({
        name: '',
        slug: '',
        description: '',
        logo_id: '',
        logo_file: null,
        remove_logo: false,
        is_active: true,
    });

    const resetForm = () => {
        setEditing(null);
        setLogoPreview('');
        form.reset();
        form.clearErrors();
        if (fileInputRef.current) fileInputRef.current.value = '';
    };

    const startEdit = (brand) => {
        setEditing(brand);
        setLogoPreview(brand.logo_url || '');
        form.setData({
            name: brand.name,
            slug: brand.slug,
            description: brand.description || '',
            logo_id: brand.logo_id || '',
            logo_file: null,
            remove_logo: false,
            is_active: Boolean(brand.is_active),
        });
        form.clearErrors();
        if (fileInputRef.current) fileInputRef.current.value = '';
    };

    const handleFileSelect = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        form.setData((prev) => ({ ...prev, logo_file: file, logo_id: '', remove_logo: false }));
        setLogoPreview(URL.createObjectURL(file));
    };

    const pickMedia = (m) => {
        form.setData((prev) => ({ ...prev, logo_id: m.id, logo_file: null, remove_logo: false }));
        setLogoPreview(m.url);
        setMediaOpen(false);
    };

    const clearLogo = () => {
        form.setData((prev) => ({ ...prev, logo_id: '', logo_file: null, remove_logo: true }));
        setLogoPreview('');
        if (fileInputRef.current) fileInputRef.current.value = '';
    };

    const submit = (e) => {
        e.preventDefault();
        if (editing) {
            router.post(`/admin/products/brands/${editing.id}`, {
                _method: 'put',
                name: form.data.name,
                slug: form.data.slug,
                description: form.data.description,
                logo_id: form.data.logo_id || null,
                logo_file: form.data.logo_file,
                remove_logo: form.data.remove_logo ? 1 : 0,
                is_active: form.data.is_active ? 1 : 0,
            }, {
                forceFormData: true,
                preserveScroll: true,
                onSuccess: resetForm,
            });
        } else {
            form.post('/admin/products/brands', {
                forceFormData: true,
                preserveScroll: true,
                onSuccess: resetForm,
            });
        }
    };

    const remove = (brand) => {
        if (!confirm(`Delete brand "${brand.name}"? Products will remain intact.`)) return;
        router.delete(`/admin/products/brands/${brand.id}`, {
            preserveScroll: true,
            onSuccess: () => {
                if (editing?.id === brand.id) resetForm();
            },
        });
    };

    return (
        <AdminLayout title="Brands">
            <Head title="Brands — Auliro Admin" />

            <div style={{ display: 'grid', gridTemplateColumns: '340px minmax(0, 1fr)', gap: 20, alignItems: 'start' }}>
                {/* Left Column: Add / Edit Brand */}
                <form onSubmit={submit} className="adm-panel" style={{ marginBottom: 0 }}>
                    <div className="adm-panel-head" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span>{editing ? `Edit Brand: ${editing.name}` : 'Add new brand'}</span>
                        {editing && (
                            <button type="button" onClick={resetForm} style={{ border: 0, background: 'none', color: '#2271b1', cursor: 'pointer', fontSize: 12 }}>
                                Cancel
                            </button>
                        )}
                    </div>
                    <div className="adm-panel-body" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                        <label style={{ fontSize: 12.5 }}>
                            <strong>Name</strong>
                            <input
                                className="adm-input"
                                style={{ marginTop: 4 }}
                                value={form.data.name}
                                onChange={(e) => {
                                    const name = e.target.value;
                                    form.setData((prev) => ({
                                        ...prev,
                                        name,
                                        slug: editing ? prev.slug : slugify(name),
                                    }));
                                }}
                                required
                            />
                            <span style={{ display: 'block', color: '#646970', fontSize: 11.5, marginTop: 3 }}>
                                The name is how it appears on your site.
                            </span>
                            {form.errors.name && <span style={{ color: 'var(--adm-danger)', fontSize: 11.5 }}>{form.errors.name}</span>}
                        </label>

                        <label style={{ fontSize: 12.5 }}>
                            <strong>Slug</strong>
                            <input
                                className="adm-input"
                                style={{ marginTop: 4 }}
                                value={form.data.slug}
                                onChange={(e) => form.setData('slug', e.target.value)}
                                placeholder="e.g. shosti-food"
                            />
                            <span style={{ display: 'block', color: '#646970', fontSize: 11.5, marginTop: 3 }}>
                                URL: <code>/brand/{form.data.slug || slugify(form.data.name) || 'brand-slug'}</code>
                            </span>
                        </label>

                        <label style={{ fontSize: 12.5 }}>
                            <strong>Description</strong>
                            <textarea
                                className="adm-textarea"
                                rows="4"
                                style={{ marginTop: 4 }}
                                value={form.data.description}
                                onChange={(e) => form.setData('description', e.target.value)}
                                placeholder="Short brand story or details (optional)"
                            />
                        </label>

                        <div style={{ fontSize: 12.5 }}>
                            <strong>Brand logo</strong>
                            <div style={{ marginTop: 6, display: 'flex', alignItems: 'center', gap: 10 }}>
                                <div style={{
                                    width: 96, height: 52, border: '1px solid #c3c4c7', borderRadius: 3,
                                    background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    overflow: 'hidden', flexShrink: 0, padding: 4,
                                }}>
                                    {logoPreview ? (
                                        <img src={logoPreview} alt="Brand logo preview" style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} />
                                    ) : (
                                        <ImageIcon size={20} color="#a7aaad" />
                                    )}
                                </div>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                                        <button type="button" className="adm-btn adm-btn-secondary" style={{ fontSize: 12, padding: '4px 8px' }} onClick={() => fileInputRef.current?.click()}>
                                            <Upload size={12} /> Upload
                                        </button>
                                        <button type="button" className="adm-btn adm-btn-secondary" style={{ fontSize: 12, padding: '4px 8px' }} onClick={() => setMediaOpen(true)}>
                                            Library
                                        </button>
                                    </div>
                                    {logoPreview && (
                                        <button type="button" onClick={clearLogo} style={{ border: 0, background: 'none', color: 'var(--adm-danger)', fontSize: 11.5, cursor: 'pointer', padding: 0, textAlign: 'left' }}>
                                            Remove logo
                                        </button>
                                    )}
                                </div>
                            </div>
                            <input
                                ref={fileInputRef}
                                type="file"
                                accept="image/*"
                                style={{ display: 'none' }}
                                onChange={handleFileSelect}
                            />
                            {form.errors.logo_file && <span style={{ color: 'var(--adm-danger)', fontSize: 11.5 }}>{form.errors.logo_file}</span>}
                        </div>

                        <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12.5 }}>
                            <input
                                type="checkbox"
                                checked={form.data.is_active}
                                onChange={(e) => form.setData('is_active', e.target.checked)}
                            />
                            Active brand
                        </label>

                        <button type="submit" className="adm-btn" disabled={form.processing}>
                            {editing ? 'Update brand' : 'Add new brand'}
                        </button>
                    </div>
                </form>

                {/* Right Column: Brands Table */}
                <div className="adm-panel" style={{ marginBottom: 0 }}>
                    <table className="adm-table">
                        <thead>
                            <tr>
                                <th style={{ width: 84 }}>Logo</th>
                                <th>Name</th>
                                <th>Description</th>
                                <th>Slug</th>
                                <th style={{ width: 64, textAlign: 'center' }}>Count</th>
                            </tr>
                        </thead>
                        <tbody>
                            {brands.length === 0 ? (
                                <tr>
                                    <td colSpan="5" style={{ textAlign: 'center', color: '#646970', padding: 24 }}>
                                        No brands yet. Add your first brand from the left form.
                                    </td>
                                </tr>
                            ) : brands.map((b) => (
                                <tr key={b.id}>
                                    <td>
                                        <div style={{
                                            width: 68, height: 36, border: '1px solid #dcdcde', borderRadius: 3,
                                            background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center',
                                            padding: 3, overflow: 'hidden',
                                        }}>
                                            {b.logo_url ? (
                                                <img src={b.logo_url} alt={b.name} style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} />
                                            ) : (
                                                <ImageIcon size={16} color="#a7aaad" />
                                            )}
                                        </div>
                                    </td>
                                    <td>
                                        <strong>
                                            <button type="button" onClick={() => startEdit(b)} style={{ border: 0, background: 'none', color: '#2271b1', fontWeight: 600, cursor: 'pointer', padding: 0, fontSize: 13 }}>
                                                {b.name}
                                            </button>
                                        </strong>
                                        <div style={{ fontSize: 11.5, marginTop: 3, display: 'flex', gap: 6, color: '#646970' }}>
                                            <button type="button" onClick={() => startEdit(b)} style={{ border: 0, background: 'none', color: '#2271b1', cursor: 'pointer', padding: 0, fontSize: 11.5 }}>Edit</button>
                                            <span>|</span>
                                            <button type="button" onClick={() => remove(b)} style={{ border: 0, background: 'none', color: 'var(--adm-danger)', cursor: 'pointer', padding: 0, fontSize: 11.5, display: 'inline-flex', alignItems: 'center', gap: 2 }}>
                                                <Trash2 size={11} /> Delete
                                            </button>
                                            <span>|</span>
                                            <a href={b.url} target="_blank" rel="noreferrer" style={{ color: '#2271b1' }}>View</a>
                                        </div>
                                    </td>
                                    <td style={{ fontSize: 12, color: '#50575e', maxWidth: 220 }}>
                                        {b.description ? (b.description.length > 80 ? `${b.description.slice(0, 80)}…` : b.description) : '—'}
                                    </td>
                                    <td style={{ fontSize: 12, color: '#50575e' }}>{b.slug}</td>
                                    <td style={{ textAlign: 'center', fontWeight: 600 }}>{b.products_count}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Media Library Picker Modal */}
            {mediaOpen && (
                <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.55)', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
                    <div className="adm-panel" style={{ width: '100%', maxWidth: 720, maxHeight: '80vh', display: 'flex', flexDirection: 'column', marginBottom: 0 }}>
                        <div className="adm-panel-head" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span>Select brand logo</span>
                            <button type="button" onClick={() => setMediaOpen(false)} style={{ border: 0, background: 'none', cursor: 'pointer', padding: 2 }}>
                                <X size={16} />
                            </button>
                        </div>
                        <div style={{ padding: 14, overflowY: 'auto', display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(96px, 1fr))', gap: 10 }}>
                            {mediaList.map((m) => (
                                <button
                                    key={m.id}
                                    type="button"
                                    onClick={() => pickMedia(m)}
                                    style={{
                                        border: Number(form.data.logo_id) === Number(m.id) ? '2px solid #2271b1' : '1px solid #dcdcde',
                                        borderRadius: 3, background: '#fff', padding: 6, height: 84,
                                        display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer',
                                    }}
                                >
                                    <img src={m.url} alt={m.filename} style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} />
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            )}
        </AdminLayout>
    );
}
