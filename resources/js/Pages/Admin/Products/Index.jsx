import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/AdminLayout';

export default function ProductsIndex({ products, filters, counts }) {
    const [q, setQ] = useState(filters.q || '');

    const search = (e) => {
        e.preventDefault();
        router.get('/admin/products', { ...filters, q });
    };

    return (
        <AdminLayout title="Products">
            <Head title="Products — Auliro Admin" />

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 12 }}>
                <div style={{ display: 'flex', gap: 12, fontSize: 13 }}>
                    <Link href="/admin/products" style={{ fontWeight: !filters.status ? 600 : 400 }}>All ({counts.all})</Link>
                    <Link href="/admin/products?status=published" style={{ fontWeight: filters.status === 'published' ? 600 : 400 }}>Published ({counts.published})</Link>
                    <Link href="/admin/products?status=draft" style={{ fontWeight: filters.status === 'draft' ? 600 : 400 }}>Draft ({counts.draft})</Link>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                    <form onSubmit={search} style={{ display: 'flex', gap: 6 }}>
                        <input className="adm-input" style={{ width: 200 }} placeholder="Search title or SKU..." value={q} onChange={(e) => setQ(e.target.value)} />
                        <button type="submit" className="adm-btn adm-btn-secondary">Search</button>
                    </form>
                    <Link href="/admin/products/create" className="adm-btn">Add New</Link>
                </div>
            </div>

            <div className="adm-panel">
                <div className="adm-table-wrap">
                    <table className="adm-table">
                        <thead>
                            <tr>
                                <th style={{ width: 52 }}>Img</th>
                                <th>Name</th>
                                <th>SKU</th>
                                <th>Type</th>
                                <th>Price</th>
                                <th>Stock</th>
                                <th>Status</th>
                                <th>Updated</th>
                            </tr>
                        </thead>
                        <tbody>
                            {products.data.map((p) => (
                                <tr key={p.id}>
                                    <td>
                                        {p.image_url && <img src={p.image_url} alt="" width="36" height="48" style={{ objectFit: 'cover', border: '1px solid #ddd' }} />}
                                    </td>
                                    <td>
                                        <Link href={`/admin/products/${p.id}/edit`} style={{ color: 'var(--adm-accent)', fontWeight: 600 }}>
                                            {p.title}
                                        </Link>
                                        <div style={{ fontSize: 11, color: 'var(--adm-muted)' }}>
                                            <Link href={`/admin/products/${p.id}/edit`}>Edit</Link> ·{' '}
                                            <Link href={`/products/${p.slug}`} target="_blank">View</Link>
                                        </div>
                                    </td>
                                    <td>{p.sku}</td>
                                    <td style={{ textTransform: 'capitalize' }}>{p.type}</td>
                                    <td>{p.price_formatted}</td>
                                    <td>
                                        <span className={`adm-pill ${p.stock_status === 'instock' ? 'adm-pill-green' : 'adm-pill-red'}`}>
                                            {p.stock_status === 'instock' ? 'In stock' : 'Out of stock'}
                                        </span>
                                    </td>
                                    <td><span className={`adm-pill ${p.status === 'published' ? 'adm-pill-green' : 'adm-pill-amber'}`}>{p.status}</span></td>
                                    <td>{p.updated_at}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </AdminLayout>
    );
}
