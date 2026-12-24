import React from 'react';
import { Head, Link, router, useForm } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/AdminLayout';

export default function ProductEdit({ product, categories = [], mediaList = [] }) {
    const isEdit = Boolean(product);
    const form = useForm({
        title: product?.title || '',
        title_bn: product?.title_bn || '',
        slug: product?.slug || '',
        type: product?.type || 'simple',
        status: product?.status || 'published',
        sku: product?.sku || '',
        short_description: product?.short_description || '',
        description: product?.description || '',
        regular_price: product?.regular_price || '',
        sale_price: product?.sale_price || '',
        manage_stock: product?.manage_stock ?? false,
        stock_quantity: product?.stock_quantity ?? 0,
        fabric: product?.fabric || '',
        fit: product?.fit || '',
        care: product?.care || '',
        is_featured: product?.is_featured ?? false,
        featured_media_id: product?.featured_media_id || (mediaList[0]?.id ?? ''),
        category_ids: product?.category_ids || [],
        variants: product?.variants || [],
    });

    const toggleCategory = (id) => {
        const exists = form.data.category_ids.includes(id);
        form.setData('category_ids', exists ? form.data.category_ids.filter((c) => c !== id) : [...form.data.category_ids, id]);
    };

    const addVariantRow = () => {
        form.setData('variants', [
            ...form.data.variants,
            { sku: '', title: '', regular_price: form.data.regular_price, sale_price: '', stock_quantity: 5, is_active: true },
        ]);
    };

    const updateVariant = (idx, key, val) => {
        const next = [...form.data.variants];
        next[idx] = { ...next[idx], [key]: val };
        form.setData('variants', next);
    };

    const submit = (e) => {
        e.preventDefault();
        if (isEdit) {
            form.put(`/admin/products/${product.id}`);
        } else {
            form.post('/admin/products');
        }
    };

    return (
        <AdminLayout title={isEdit ? 'Edit Product' : 'Add New Product'}>
            <Head title={`${isEdit ? 'Edit' : 'New'} Product — Auliro Admin`} />

            <form onSubmit={submit} style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 280px', gap: 16, alignItems: 'start' }}>
                <div>
                    <div className="adm-panel">
                        <div className="adm-panel-body" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                            <div>
                                <label style={{ fontWeight: 600, display: 'block', marginBottom: 4 }}>Product Name *</label>
                                <input className="adm-input" style={{ fontSize: 16, padding: 8 }} value={form.data.title} onChange={(e) => form.setData('title', e.target.value)} required />
                                {form.errors.title && <div style={{ color: 'var(--adm-danger)', fontSize: 12 }}>{form.errors.title}</div>}
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                                <div>
                                    <label style={{ display: 'block', marginBottom: 4 }}>Bangla Title (optional)</label>
                                    <input className="adm-input" value={form.data.title_bn} onChange={(e) => form.setData('title_bn', e.target.value)} />
                                </div>
                                <div>
                                    <label style={{ display: 'block', marginBottom: 4 }}>Slug</label>
                                    <input className="adm-input" value={form.data.slug} onChange={(e) => form.setData('slug', e.target.value)} placeholder="auto-generated" />
                                </div>
                            </div>
                            <div>
                                <label style={{ display: 'block', marginBottom: 4 }}>Short Description</label>
                                <textarea className="adm-textarea" rows="2" value={form.data.short_description} onChange={(e) => form.setData('short_description', e.target.value)} />
                            </div>
                            <div>
                                <label style={{ display: 'block', marginBottom: 4 }}>Full Description</label>
                                <textarea className="adm-textarea" rows="4" value={form.data.description} onChange={(e) => form.setData('description', e.target.value)} />
                            </div>
                        </div>
                    </div>

                    <div className="adm-panel">
                        <div className="adm-panel-head">Product Data</div>
                        <div className="adm-panel-body" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 12 }}>
                            <div>
                                <label style={{ display: 'block', marginBottom: 4 }}>Product Type</label>
                                <select className="adm-select" value={form.data.type} onChange={(e) => form.setData('type', e.target.value)}>
                                    <option value="simple">Simple Product</option>
                                    <option value="variable">Variable Product</option>
                                    <option value="grouped">Grouped Product</option>
                                    <option value="external">External / Affiliate</option>
                                </select>
                            </div>
                            <div>
                                <label style={{ display: 'block', marginBottom: 4 }}>SKU</label>
                                <input className="adm-input" value={form.data.sku} onChange={(e) => form.setData('sku', e.target.value)} />
                            </div>
                            <div>
                                <label style={{ display: 'block', marginBottom: 4 }}>Regular Price (BDT) *</label>
                                <input type="number" step="0.01" className="adm-input" value={form.data.regular_price} onChange={(e) => form.setData('regular_price', e.target.value)} required />
                            </div>
                            <div>
                                <label style={{ display: 'block', marginBottom: 4 }}>Sale Price (BDT)</label>
                                <input type="number" step="0.01" className="adm-input" value={form.data.sale_price} onChange={(e) => form.setData('sale_price', e.target.value)} />
                            </div>
                            <div>
                                <label style={{ display: 'block', marginBottom: 4 }}>Fabric</label>
                                <input className="adm-input" value={form.data.fabric} onChange={(e) => form.setData('fabric', e.target.value)} />
                            </div>
                            <div>
                                <label style={{ display: 'block', marginBottom: 4 }}>Fit</label>
                                <input className="adm-input" value={form.data.fit} onChange={(e) => form.setData('fit', e.target.value)} />
                            </div>
                            {form.data.type !== 'variable' && (
                                <>
                                    <label style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 22 }}>
                                        <input type="checkbox" checked={form.data.manage_stock} onChange={(e) => form.setData('manage_stock', e.target.checked)} />
                                        Manage stock?
                                    </label>
                                    <div>
                                        <label style={{ display: 'block', marginBottom: 4 }}>Stock Quantity</label>
                                        <input type="number" className="adm-input" value={form.data.stock_quantity} onChange={(e) => form.setData('stock_quantity', parseInt(e.target.value, 10) || 0)} />
                                    </div>
                                </>
                            )}
                        </div>
                    </div>

                    {form.data.type === 'variable' && (
                        <div className="adm-panel">
                            <div className="adm-panel-head">
                                <span>Variations ({form.data.variants.length})</span>
                                <button type="button" className="adm-btn adm-btn-secondary" onClick={addVariantRow}>+ Add Variation</button>
                            </div>
                            <div className="adm-table-wrap">
                                <table className="adm-table">
                                    <thead>
                                        <tr>
                                            <th>Title (e.g. Ivory / M)</th>
                                            <th>SKU</th>
                                            <th>Regular (BDT)</th>
                                            <th>Sale (BDT)</th>
                                            <th>Stock Qty</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {form.data.variants.map((v, idx) => (
                                            <tr key={idx}>
                                                <td><input className="adm-input" value={v.title || ''} onChange={(e) => updateVariant(idx, 'title', e.target.value)} /></td>
                                                <td><input className="adm-input" value={v.sku || ''} onChange={(e) => updateVariant(idx, 'sku', e.target.value)} /></td>
                                                <td><input type="number" step="0.01" className="adm-input" value={v.regular_price || ''} onChange={(e) => updateVariant(idx, 'regular_price', e.target.value)} /></td>
                                                <td><input type="number" step="0.01" className="adm-input" value={v.sale_price || ''} onChange={(e) => updateVariant(idx, 'sale_price', e.target.value)} /></td>
                                                <td><input type="number" className="adm-input" style={{ width: 80 }} value={v.stock_quantity ?? 0} onChange={(e) => updateVariant(idx, 'stock_quantity', parseInt(e.target.value, 10) || 0)} /></td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}
                </div>

                <div>
                    <div className="adm-panel">
                        <div className="adm-panel-head">Publish</div>
                        <div className="adm-panel-body" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                            <div>
                                <label style={{ display: 'block', marginBottom: 4 }}>Status</label>
                                <select className="adm-select" value={form.data.status} onChange={(e) => form.setData('status', e.target.value)}>
                                    <option value="published">Published</option>
                                    <option value="draft">Draft</option>
                                    <option value="pending">Pending Review</option>
                                    <option value="private">Private</option>
                                </select>
                            </div>
                            <label style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                                <input type="checkbox" checked={form.data.is_featured} onChange={(e) => form.setData('is_featured', e.target.checked)} />
                                Featured product
                            </label>
                            <button type="submit" className="adm-btn" style={{ justifyContent: 'center' }} disabled={form.processing}>
                                {isEdit ? 'Update Product' : 'Publish Product'}
                            </button>
                            {isEdit && (
                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12 }}>
                                    <Link href={`/products/${product.slug}`} target="_blank" style={{ color: 'var(--adm-accent)' }}>View on store ↗</Link>
                                    <button
                                        type="button"
                                        style={{ background: 'none', border: 0, color: 'var(--adm-danger)', cursor: 'pointer', padding: 0 }}
                                        onClick={() => { if (confirm('Move this product to Trash?')) router.delete(`/admin/products/${product.id}`); }}
                                    >
                                        Move to Trash
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="adm-panel">
                        <div className="adm-panel-head">Product Categories</div>
                        <div className="adm-panel-body" style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                            {categories.map((c) => (
                                <label key={c.id} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                                    <input
                                        type="checkbox"
                                        checked={form.data.category_ids.includes(c.id)}
                                        onChange={() => toggleCategory(c.id)}
                                    />
                                    {c.name}
                                </label>
                            ))}
                        </div>
                    </div>

                    <div className="adm-panel">
                        <div className="adm-panel-head">Featured Image</div>
                        <div className="adm-panel-body">
                            <select
                                className="adm-select"
                                value={form.data.featured_media_id || ''}
                                onChange={(e) => form.setData('featured_media_id', e.target.value ? parseInt(e.target.value, 10) : null)}
                            >
                                <option value="">None</option>
                                {mediaList.map((m) => (
                                    <option key={m.id} value={m.id}>{m.filename}</option>
                                ))}
                            </select>
                        </div>
                    </div>
                </div>
            </form>
        </AdminLayout>
    );
}
