import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import { LayoutTemplate } from 'lucide-react';
import AdminLayout from '../../../Layouts/AdminLayout';

export default function PagesIndex({ pages, filters, counts }) {
    const [q, setQ] = useState(filters.q || '');

    return (
        <AdminLayout title="Pages">
            <Head title="All Pages — Auliro Admin" />

            <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, marginBottom: 12 }}>
                <div style={{ display: 'flex', gap: 14, fontSize: 13 }}>
                    <Link href="/admin/pages" style={{ fontWeight: !filters.status ? 600 : 400 }}>All ({counts.all})</Link>
                    <Link href="/admin/pages?status=published" style={{ fontWeight: filters.status === 'published' ? 600 : 400 }}>Published ({counts.published})</Link>
                    <Link href="/admin/pages?status=draft" style={{ fontWeight: filters.status === 'draft' ? 600 : 400 }}>Draft ({counts.draft})</Link>
                </div>

                <div style={{ display: 'flex', gap: 8 }}>
                    <form onSubmit={(e) => { e.preventDefault(); router.get('/admin/pages', { ...filters, q }); }} style={{ display: 'flex', gap: 6 }}>
                        <input className="adm-input" style={{ width: 200 }} placeholder="Search pages..." value={q} onChange={(e) => setQ(e.target.value)} />
                        <button type="submit" className="adm-btn adm-btn-secondary">Search</button>
                    </form>
                    <Link href="/admin/pages/create" className="adm-btn">Add Page</Link>
                </div>
            </div>

            <div className="adm-panel">
                <div className="adm-table-wrap">
                    <table className="adm-table">
                        <thead>
                            <tr>
                                <th>Title</th>
                                <th>Slug</th>
                                <th>Builder</th>
                                <th>Status</th>
                                <th>Last Updated</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {pages.data.map((p) => (
                                <tr key={p.id}>
                                    <td>
                                        <Link href={`/admin/pages/${p.id}/builder`} style={{ color: 'var(--adm-accent)', fontWeight: 600 }}>
                                            {p.title}
                                        </Link>
                                        {p.is_front_page && (
                                            <span style={{ fontWeight: 600, color: '#50575E', marginLeft: 6 }}>— Front Page</span>
                                        )}
                                    </td>
                                    <td><code>{p.is_front_page ? '/' : `/pages/${p.slug}`}</code></td>
                                    <td>
                                        {p.has_builder ? (
                                            <span className="adm-pill adm-pill-blue">{p.blocks_count} blocks</span>
                                        ) : (
                                            <span className="adm-pill">Classic</span>
                                        )}
                                    </td>
                                    <td>
                                        <span className={`adm-pill ${p.status === 'published' ? 'adm-pill-green' : 'adm-pill-amber'}`}>
                                            {p.status}
                                        </span>
                                    </td>
                                    <td>{p.updated_at}</td>
                                    <td style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                                        <Link href={`/admin/pages/${p.id}/builder`} className="adm-btn" style={{ padding: '4px 10px', fontSize: 12 }}>
                                            <LayoutTemplate size={13} /> Edit with Builder
                                        </Link>
                                        <a href={p.view_url} target="_blank" rel="noreferrer" className="adm-btn adm-btn-secondary" style={{ padding: '4px 10px', fontSize: 12 }}>
                                            View
                                        </a>
                                        <button
                                            type="button"
                                            className="adm-btn adm-btn-secondary"
                                            style={{ padding: '4px 10px', fontSize: 12 }}
                                            onClick={() => router.post(`/admin/pages/${p.id}/duplicate`)}
                                        >
                                            Duplicate
                                        </button>
                                        <button
                                            type="button"
                                            className="adm-btn adm-btn-danger"
                                            style={{ padding: '4px 10px', fontSize: 12 }}
                                            onClick={() => { if (confirm(`Move "${p.title}" to Trash?`)) router.delete(`/admin/pages/${p.id}`); }}
                                        >
                                            Trash
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </AdminLayout>
    );
}
