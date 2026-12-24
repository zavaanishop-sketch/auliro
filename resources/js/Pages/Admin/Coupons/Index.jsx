import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/AdminLayout';

export default function CouponsIndex({ coupons, filters, counts }) {
    const [q, setQ] = useState(filters.q || '');
    const [selectedIds, setSelectedIds] = useState([]);
    const [bulkAction, setBulkAction] = useState('');

    const allIds = coupons.data.map((c) => c.id);
    const allSelected = allIds.length > 0 && selectedIds.length === allIds.length;

    const toggleAll = () => setSelectedIds(allSelected ? [] : allIds);
    const toggleOne = (id) => setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

    const runBulk = () => {
        if (!bulkAction || selectedIds.length === 0) return;
        if (bulkAction === 'delete' && !confirm(`Delete ${selectedIds.length} coupon(s)?`)) return;
        router.post('/admin/coupons/bulk', { action: bulkAction, ids: selectedIds }, {
            preserveScroll: true,
            onSuccess: () => {
                setSelectedIds([]);
                setBulkAction('');
            },
        });
    };

    return (
        <AdminLayout title="Coupons">
            <Head title="Coupons — Auliro Admin" />

            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
                <Link href="/admin/coupons/create" className="adm-btn">Add coupon</Link>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 10 }}>
                <div style={{ display: 'flex', gap: 8, fontSize: 13 }}>
                    <Link href="/admin/coupons" style={{ fontWeight: !filters.status ? 600 : 400, color: !filters.status ? '#1D2327' : '#2271B1' }}>
                        All ({counts.all})
                    </Link> |
                    <Link href="/admin/coupons?status=active" style={{ fontWeight: filters.status === 'active' ? 600 : 400, color: filters.status === 'active' ? '#1D2327' : '#2271B1' }}>
                        Active ({counts.active})
                    </Link> |
                    <Link href="/admin/coupons?status=inactive" style={{ fontWeight: filters.status === 'inactive' ? 600 : 400, color: filters.status === 'inactive' ? '#1D2327' : '#2271B1' }}>
                        Inactive ({counts.inactive})
                    </Link>
                </div>

                <form onSubmit={(e) => { e.preventDefault(); router.get('/admin/coupons', { ...filters, q }); }} style={{ display: 'flex', gap: 6 }}>
                    <input className="adm-input" style={{ width: 210 }} placeholder="Search coupons..." value={q} onChange={(e) => setQ(e.target.value)} />
                    <button type="submit" className="adm-btn adm-btn-secondary">Search coupons</button>
                </form>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
                <select className="adm-select" style={{ width: 160 }} value={bulkAction} onChange={(e) => setBulkAction(e.target.value)}>
                    <option value="">Bulk actions</option>
                    <option value="activate">Activate</option>
                    <option value="deactivate">Deactivate</option>
                    <option value="delete">Delete</option>
                </select>
                <button type="button" className="adm-btn adm-btn-secondary" onClick={runBulk} disabled={!bulkAction || selectedIds.length === 0}>
                    Apply {selectedIds.length > 0 ? `(${selectedIds.length})` : ''}
                </button>
            </div>

            <div className="adm-panel">
                <div className="adm-table-wrap">
                    <table className="adm-table">
                        <thead>
                            <tr>
                                <th style={{ width: 34 }}>
                                    <input type="checkbox" checked={allSelected} onChange={toggleAll} aria-label="Select all coupons" />
                                </th>
                                <th>Code</th>
                                <th>Coupon type</th>
                                <th>Coupon amount</th>
                                <th>Description</th>
                                <th>Usage / Limit</th>
                                <th>Expiry date</th>
                                <th>Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {coupons.data.length === 0 ? (
                                <tr><td colSpan="8" style={{ textAlign: 'center', padding: 32, color: 'var(--adm-muted)' }}>No coupons found.</td></tr>
                            ) : coupons.data.map((c) => (
                                <tr key={c.id}>
                                    <td>
                                        <input type="checkbox" checked={selectedIds.includes(c.id)} onChange={() => toggleOne(c.id)} aria-label={`Select ${c.code}`} />
                                    </td>
                                    <td>
                                        <Link href={`/admin/coupons/${c.id}/edit`} style={{ color: 'var(--adm-accent)', fontWeight: 700, fontSize: 14 }}>
                                            {c.code}
                                        </Link>
                                        <div style={{ fontSize: 11, color: 'var(--adm-muted)', marginTop: 2 }}>
                                            <Link href={`/admin/coupons/${c.id}/edit`} style={{ color: '#2271B1' }}>Edit</Link>
                                            {' | '}
                                            <button type="button" onClick={() => { if (confirm(`Delete coupon "${c.code}"?`)) router.delete(`/admin/coupons/${c.id}`); }} style={{ border: 0, background: 'none', color: '#B32D2E', cursor: 'pointer', padding: 0, fontSize: 11 }}>
                                                Delete
                                            </button>
                                        </div>
                                    </td>
                                    <td>{c.type_label}</td>
                                    <td>
                                        <strong>{c.value_label}</strong>
                                        {c.free_shipping && <div style={{ fontSize: 11, color: '#007017' }}>+ Free shipping</div>}
                                    </td>
                                    <td style={{ maxWidth: 220, fontSize: 12, color: 'var(--adm-muted)' }}>{c.description || '—'}</td>
                                    <td>{c.usage_count} / {c.usage_limit ?? '∞'}</td>
                                    <td>{c.expires_at}</td>
                                    <td>
                                        <span className={`adm-pill ${c.is_active ? 'adm-pill-green' : 'adm-pill-amber'}`}>
                                            {c.is_active ? 'Active' : 'Inactive'}
                                        </span>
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
