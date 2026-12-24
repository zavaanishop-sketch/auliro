import React, { useState } from 'react';
import { Head, router, useForm } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/AdminLayout';

const slugify = (text) =>
    (text || '')
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9\s-]/g, '')
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-');

export default function ProductCategories({ categories = [] }) {
    const [editingId, setEditingId] = useState(null);
    const form = useForm({
        name: '',
        slug: '',
        parent_id: '',
        description: '',
        is_active: true,
    });

    const startEdit = (cat) => {
        setEditingId(cat.id);
        form.setData({
            name: cat.name,
            slug: cat.slug,
            parent_id: cat.parent_id ? String(cat.parent_id) : '',
            description: cat.description || '',
            is_active: Boolean(cat.is_active),
        });
    };

    const resetForm = () => {
        setEditingId(null);
        form.reset();
    };

    const submit = (e) => {
        e.preventDefault();
        if (editingId) {
            form.put(`/admin/products/categories/${editingId}`, { onSuccess: resetForm });
        } else {
            form.post('/admin/products/categories', { onSuccess: resetForm });
        }
    };

    const previewSlug = form.data.slug ? slugify(form.data.slug) : slugify(form.data.name) || 'category-slug';

    return (
        <AdminLayout title="Product Categories">
            <Head title="Categories — Auliro Admin" />

            <div style={{ display: 'grid', gridTemplateColumns: 'minmax(280px, 340px) minmax(0, 1fr)', gap: 20, alignItems: 'start' }}>
                {/* Left: WordPress-style Add/Edit Category */}
                <div className="adm-panel">
                    <div className="adm-panel-head">
                        <span>{editingId ? 'Edit Category' : 'Add New Category'}</span>
                        {editingId && (
                            <button type="button" onClick={resetForm} style={{ border: 0, background: 'none', color: 'var(--adm-accent)', cursor: 'pointer', fontSize: 12 }}>
                                Cancel Edit
                            </button>
                        )}
                    </div>
                    <form className="adm-panel-body" onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                        <div>
                            <label style={{ display: 'block', fontWeight: 600, marginBottom: 4 }}>Name *</label>
                            <input
                                className="adm-input"
                                value={form.data.name}
                                onChange={(e) => {
                                    const val = e.target.value;
                                    form.setData((prev) => ({
                                        ...prev,
                                        name: val,
                                        slug: editingId ? prev.slug : slugify(val),
                                    }));
                                }}
                                required
                            />
                            {form.errors.name && <div style={{ color: 'var(--adm-danger)', fontSize: 12 }}>{form.errors.name}</div>}
                        </div>

                        <div>
                            <label style={{ display: 'block', fontWeight: 600, marginBottom: 4 }}>Slug</label>
                            <input
                                className="adm-input"
                                value={form.data.slug}
                                onChange={(e) => form.setData('slug', e.target.value)}
                                placeholder="e.g. eid-collection"
                            />
                            <div style={{ fontSize: 11, color: 'var(--adm-muted)', marginTop: 4 }}>
                                Live URL: <code>/product-category/{previewSlug}</code>
                            </div>
                        </div>

                        <div>
                            <label style={{ display: 'block', fontWeight: 600, marginBottom: 4 }}>Parent Category</label>
                            <select
                                className="adm-select"
                                value={form.data.parent_id}
                                onChange={(e) => form.setData('parent_id', e.target.value)}
                            >
                                <option value="">None</option>
                                {categories
                                    .filter((c) => c.id !== editingId)
                                    .map((c) => (
                                        <option key={c.id} value={c.id}>
                                            {c.parent_name ? `— ${c.name}` : c.name}
                                        </option>
                                    ))}
                            </select>
                        </div>

                        <div>
                            <label style={{ display: 'block', fontWeight: 600, marginBottom: 4 }}>Description</label>
                            <textarea
                                className="adm-textarea"
                                rows="3"
                                value={form.data.description}
                                onChange={(e) => form.setData('description', e.target.value)}
                                placeholder="Optional category description..."
                            />
                        </div>

                        <label style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                            <input
                                type="checkbox"
                                checked={form.data.is_active}
                                onChange={(e) => form.setData('is_active', e.target.checked)}
                            />
                            Visible on storefront
                        </label>

                        <button type="submit" className="adm-btn" style={{ justifyContent: 'center' }} disabled={form.processing}>
                            {editingId ? 'Update Category' : 'Add New Category'}
                        </button>
                    </form>
                </div>

                {/* Right: Existing Categories Table */}
                <div className="adm-panel">
                    <div className="adm-panel-head">Existing Categories ({categories.length})</div>
                    <div className="adm-table-wrap">
                        <table className="adm-table">
                            <thead>
                                <tr>
                                    <th>Name</th>
                                    <th>Description</th>
                                    <th>Slug / Link</th>
                                    <th>Count</th>
                                    <th>Status</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {categories.map((c) => (
                                    <tr key={c.id}>
                                        <td>
                                            <strong style={{ color: 'var(--adm-accent)' }}>
                                                {c.parent_name ? `— ${c.name}` : c.name}
                                            </strong>
                                            {c.parent_name && (
                                                <div style={{ fontSize: 11, color: 'var(--adm-muted)' }}>Parent: {c.parent_name}</div>
                                            )}
                                        </td>
                                        <td style={{ maxWidth: 200, fontSize: 12, color: 'var(--adm-muted)' }}>{c.description || '—'}</td>
                                        <td>
                                            <a href={c.url} target="_blank" rel="noreferrer" style={{ color: 'var(--adm-accent)', fontSize: 12 }}>
                                                /product-category/{c.slug}
                                            </a>
                                        </td>
                                        <td>{c.products_count}</td>
                                        <td>
                                            <span className={`adm-pill ${c.is_active ? 'adm-pill-green' : ''}`}>
                                                {c.is_active ? 'Active' : 'Hidden'}
                                            </span>
                                        </td>
                                        <td style={{ display: 'flex', gap: 6 }}>
                                            <button type="button" className="adm-btn adm-btn-secondary" style={{ padding: '4px 8px', fontSize: 12 }} onClick={() => startEdit(c)}>
                                                Edit
                                            </button>
                                            <button
                                                type="button"
                                                className="adm-btn adm-btn-danger"
                                                style={{ padding: '4px 8px', fontSize: 12 }}
                                                onClick={() => { if (confirm(`Delete category "${c.name}"?`)) router.delete(`/admin/products/categories/${c.id}`); }}
                                            >
                                                Delete
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
}
