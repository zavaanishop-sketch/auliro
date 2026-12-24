import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import { Image as ImageIcon } from 'lucide-react';
import AdminLayout from '../../../Layouts/AdminLayout';

export default function ProductsIndex({ products, categories = [], filters, counts }) {
    const [q, setQ] = useState(filters.q || '');
    const [selectedIds, setSelectedIds] = useState([]);
    const [bulkAction, setBulkAction] = useState('');

    const isTrashView = filters.status === 'trash';
    const allIds = products.data.map((p) => p.id);
    const allSelected = allIds.length > 0 && selectedIds.length === allIds.length;

    const toggleAll = () => {
        setSelectedIds(allSelected ? [] : allIds);
    };

    const toggleOne = (id) => {
        setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
    };

    const applyFilter = (overrides) => {
        const next = { ...filters, ...overrides };
        const clean = Object.fromEntries(Object.entries(next).filter(([, v]) => v !== '' && v !== null));
        setSelectedIds([]);
        router.get('/admin/products', clean, { preserveState: true });
    };

    const runBulk = () => {
        if (!bulkAction || selectedIds.length === 0) return;
        if (bulkAction === 'force_delete' && !confirm(`Permanently delete ${selectedIds.length} product(s)? This cannot be undone.`)) {
            return;
        }
        router.post('/admin/products/bulk', { action: bulkAction, ids: selectedIds }, {
            preserveScroll: true,
            onSuccess: () => {
                setSelectedIds([]);
                setBulkAction('');
            },
        });
    };

    return (
        <AdminLayout title="Products">
            <Head title="Products — Auliro Admin" />

            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
                <Link href="/admin/products/create" className="adm-btn">Add new product</Link>
                <Link href="/admin/products/categories" className="adm-btn adm-btn-secondary">Categories</Link>
                <Link href="/admin/products/attributes" className="adm-btn adm-btn-secondary">Attributes</Link>
            </div>

            {/* WordPress Status Links + Search */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 10 }}>
                <div style={{ display: 'flex', gap: 8, fontSize: 13, flexWrap: 'wrap' }}>
                    <Link href="/admin/products" style={{ fontWeight: !filters.status ? 600 : 400, color: !filters.status ? '#1D2327' : '#2271B1' }}>
                        All ({counts.all})
                    </Link> |
                    <Link href="/admin/products?status=published" style={{ fontWeight: filters.status === 'published' ? 600 : 400, color: filters.status === 'published' ? '#1D2327' : '#2271B1' }}>
                        Published ({counts.published})
                    </Link> |
                    <Link href="/admin/products?status=draft" style={{ fontWeight: filters.status === 'draft' ? 600 : 400, color: filters.status === 'draft' ? '#1D2327' : '#2271B1' }}>
                        Draft ({counts.draft})
                    </Link> |
                    <Link href="/admin/products?status=trash" style={{ fontWeight: isTrashView ? 600 : 400, color: isTrashView ? '#B32D2E' : '#2271B1' }}>
                        Trash ({counts.trash || 0})
                    </Link>
                </div>

                <form onSubmit={(e) => { e.preventDefault(); applyFilter({ q }); }} style={{ display: 'flex', gap: 6 }}>
                    <input className="adm-input" style={{ width: 220 }} placeholder="Search products or SKU..." value={q} onChange={(e) => setQ(e.target.value)} />
                    <button type="submit" className="adm-btn adm-btn-secondary">Search products</button>
                </form>
            </div>

            {/* WordPress Bulk Actions + Filters Toolbar */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
                <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 6 }}>
                    <select className="adm-select" style={{ width: 170 }} value={bulkAction} onChange={(e) => setBulkAction(e.target.value)}>
                        <option value="">Bulk actions</option>
                        {isTrashView ? (
                            <>
                                <option value="restore">Restore</option>
                                <option value="force_delete">Delete permanently</option>
                            </>
                        ) : (
                            <>
                                <option value="publish">Set to Published</option>
                                <option value="draft">Set to Draft</option>
                                <option value="trash">Move to Trash</option>
                            </>
                        )}
                    </select>
                    <button type="button" className="adm-btn adm-btn-secondary" onClick={runBulk} disabled={!bulkAction || selectedIds.length === 0}>
                        Apply {selectedIds.length > 0 ? `(${selectedIds.length})` : ''}
                    </button>

                    <span style={{ width: 1, height: 20, background: '#C3C4C7', margin: '0 4px' }} />

                    <select className="adm-select" style={{ width: 160 }} value={filters.category_id || ''} onChange={(e) => applyFilter({ category_id: e.target.value })}>
                        <option value="">Select a category</option>
                        {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>

                    <select className="adm-select" style={{ width: 150 }} value={filters.type || ''} onChange={(e) => applyFilter({ type: e.target.value })}>
                        <option value="">Filter by type</option>
                        <option value="simple">Simple product</option>
                        <option value="variable">Variable product</option>
                        <option value="grouped">Grouped product</option>
                        <option value="external">External product</option>
                    </select>

                    <select className="adm-select" style={{ width: 150 }} value={filters.stock || ''} onChange={(e) => applyFilter({ stock: e.target.value })}>
                        <option value="">Filter by stock</option>
                        <option value="instock">In stock</option>
                        <option value="outofstock">Out of stock</option>
                    </select>
                </div>

                <div style={{ fontSize: 12, color: 'var(--adm-muted)' }}>
                    {products.total} items
                </div>
            </div>

            <div className="adm-panel">
                <div className="adm-table-wrap">
                    <table className="adm-table">
                        <thead>
                            <tr>
                                <th style={{ width: 34 }}>
                                    <input type="checkbox" checked={allSelected} onChange={toggleAll} aria-label="Select all products" />
                                </th>
                                <th style={{ width: 48 }}><ImageIcon size={14} color="#50575E" /></th>
                                <th>Name</th>
                                <th>SKU</th>
                                <th>Stock</th>
                                <th>Price</th>
                                <th>Categories</th>
                                <th>Type</th>
                                <th>Date</th>
                            </tr>
                        </thead>
                        <tbody>
                            {products.data.length === 0 ? (
                                <tr><td colSpan="9" style={{ textAlign: 'center', padding: 32, color: 'var(--adm-muted)' }}>No products found.</td></tr>
                            ) : products.data.map((p) => (
                                <tr key={p.id}>
                                    <td>
                                        <input type="checkbox" checked={selectedIds.includes(p.id)} onChange={() => toggleOne(p.id)} aria-label={`Select ${p.title}`} />
                                    </td>
                                    <td>
                                        {p.image_url && <img src={p.image_url} alt="" width="38" height="48" style={{ objectFit: 'cover', border: '1px solid #ddd' }} />}
                                    </td>
                                    <td>
                                        {isTrashView ? (
                                            <strong>{p.title}</strong>
                                        ) : (
                                            <Link href={`/admin/products/${p.id}/edit`} style={{ color: 'var(--adm-accent)', fontWeight: 600 }}>
                                                {p.title}
                                            </Link>
                                        )}
                                        {p.status === 'draft' && !isTrashView && <strong style={{ color: '#50575E', marginLeft: 5, fontSize: 12 }}>— Draft</strong>}
                                        <div style={{ fontSize: 11, color: 'var(--adm-muted)', marginTop: 3 }}>
                                            <span>ID: {p.id}</span>
                                            {isTrashView ? (
                                                <>
                                                    {' | '}
                                                    <button type="button" onClick={() => router.post(`/admin/products/${p.id}/restore`)} style={{ border: 0, background: 'none', color: '#2271B1', cursor: 'pointer', padding: 0, fontSize: 11 }}>
                                                        Restore
                                                    </button>
                                                </>
                                            ) : (
                                                <>
                                                    {' | '}
                                                    <Link href={`/admin/products/${p.id}/edit`} style={{ color: '#2271B1' }}>Edit</Link>
                                                    {' | '}
                                                    <button type="button" onClick={() => { if (confirm(`Move "${p.title}" to Trash?`)) router.delete(`/admin/products/${p.id}`); }} style={{ border: 0, background: 'none', color: '#B32D2E', cursor: 'pointer', padding: 0, fontSize: 11 }}>
                                                        Trash
                                                    </button>
                                                    {' | '}
                                                    <a href={`/products/${p.slug}`} target="_blank" rel="noreferrer" style={{ color: '#2271B1' }}>View</a>
                                                    {' | '}
                                                    <button type="button" onClick={() => router.post(`/admin/products/${p.id}/duplicate`)} style={{ border: 0, background: 'none', color: '#2271B1', cursor: 'pointer', padding: 0, fontSize: 11 }}>
                                                        Duplicate
                                                    </button>
                                                </>
                                            )}
                                        </div>
                                    </td>
                                    <td>{p.sku || '—'}</td>
                                    <td>
                                        <span className={`adm-pill ${p.stock_status === 'instock' ? 'adm-pill-green' : 'adm-pill-red'}`}>
                                            {p.stock_status === 'instock' ? 'In stock' : 'Out of stock'}
                                        </span>
                                    </td>
                                    <td>{p.price_formatted}</td>
                                    <td style={{ fontSize: 12, color: '#2271B1' }}>{p.categories.slice(0, 3).join(', ') || '—'}</td>
                                    <td style={{ textTransform: 'capitalize', fontSize: 12 }}>
                                        {p.type}
                                        {p.variant_count > 0 && <div style={{ fontSize: 11, color: 'var(--adm-muted)' }}>{p.variant_count} vars</div>}
                                    </td>
                                    <td style={{ fontSize: 12 }}>{p.updated_at}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {products.links?.length > 3 && (
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 14 }}>
                    {products.links.map((link, idx) => (
                        link.url ? (
                            <Link
                                key={idx}
                                href={link.url}
                                className={`adm-btn ${link.active ? '' : 'adm-btn-secondary'}`}
                                dangerouslySetInnerHTML={{ __html: link.label }}
                            />
                        ) : null
                    ))}
                </div>
            )}
        </AdminLayout>
    );
}
