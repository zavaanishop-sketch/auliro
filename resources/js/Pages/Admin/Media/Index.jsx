import React, { useState } from 'react';
import { Head, Link, router, useForm } from '@inertiajs/react';
import { Check, Copy, Grid, List, Trash2, X } from 'lucide-react';
import AdminLayout from '../../../Layouts/AdminLayout';

export default function MediaLibrary({ media, filters, counts }) {
    const [q, setQ] = useState(filters.q || '');
    const [selected, setSelected] = useState(null);
    const [copied, setCopied] = useState(false);

    const editForm = useForm({ alt_text: '', caption: '' });

    const openItem = (item) => {
        setSelected(item);
        setCopied(false);
        editForm.setData({ alt_text: item.alt_text || '', caption: item.caption || '' });
    };

    const applyFilter = (overrides) => {
        const next = { ...filters, ...overrides };
        const clean = Object.fromEntries(Object.entries(next).filter(([, v]) => v !== '' && v !== null));
        router.get('/admin/media', clean, { preserveState: true });
    };

    const copyUrl = (url) => {
        const fullUrl = url.startsWith('http') ? url : `${window.location.origin}${url}`;
        navigator.clipboard?.writeText(fullUrl);
        setCopied(true);
        setTimeout(() => setCopied(false), 1800);
    };

    const saveDetails = (e) => {
        e.preventDefault();
        if (!selected) return;
        editForm.patch(`/admin/media/${selected.id}`, {
            preserveScroll: true,
            onSuccess: () => setSelected((prev) => (prev ? { ...prev, ...editForm.data } : null)),
        });
    };

    const deleteItem = () => {
        if (!selected) return;
        if (!confirm(`Delete "${selected.filename}" permanently from Media Library?`)) return;
        router.delete(`/admin/media/${selected.id}`, {
            preserveScroll: true,
            onSuccess: () => setSelected(null),
        });
    };

    return (
        <AdminLayout title="Media Library">
            <Head title="Media Library — Auliro Admin" />

            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14 }}>
                <Link href="/admin/media/create" className="adm-btn">Add Media File</Link>
                <span style={{ color: 'var(--adm-muted)', fontSize: 12.5 }}>
                    Showing {media.from || 0}–{media.to || 0} of {media.total} items
                </span>
            </div>

            <div className="adm-media-toolbar">
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <button
                        type="button"
                        className={`adm-btn ${filters.view === 'grid' ? '' : 'adm-btn-secondary'}`}
                        onClick={() => applyFilter({ view: 'grid' })}
                        aria-label="Grid view"
                    >
                        <Grid size={14} /> Grid
                    </button>
                    <button
                        type="button"
                        className={`adm-btn ${filters.view === 'list' ? '' : 'adm-btn-secondary'}`}
                        onClick={() => applyFilter({ view: 'list' })}
                        aria-label="List view"
                    >
                        <List size={14} /> List
                    </button>

                    <select
                        className="adm-select"
                        style={{ width: 170 }}
                        value={filters.type}
                        onChange={(e) => applyFilter({ type: e.target.value })}
                    >
                        <option value="">All media items ({counts.all})</option>
                        <option value="image">Photos ({counts.images})</option>
                        <option value="svg">SVG / Graphics ({counts.svg})</option>
                    </select>
                </div>

                <form
                    onSubmit={(e) => { e.preventDefault(); applyFilter({ q }); }}
                    style={{ display: 'flex', gap: 6 }}
                >
                    <input
                        className="adm-input"
                        style={{ width: 220 }}
                        placeholder="Search media..."
                        value={q}
                        onChange={(e) => setQ(e.target.value)}
                    />
                    <button type="submit" className="adm-btn adm-btn-secondary">Search</button>
                </form>
            </div>

            {media.data.length === 0 ? (
                <div className="adm-panel">
                    <div className="adm-panel-body" style={{ textAlign: 'center', padding: 48 }}>
                        <p style={{ marginTop: 0 }}>No media files found.</p>
                        <Link href="/admin/media/create" className="adm-btn">Upload Media File</Link>
                    </div>
                </div>
            ) : filters.view === 'list' ? (
                <div className="adm-panel">
                    <div className="adm-table-wrap">
                        <table className="adm-table">
                            <thead>
                                <tr>
                                    <th style={{ width: 58 }}>File</th>
                                    <th>Filename / Alt</th>
                                    <th>Type</th>
                                    <th>Dimensions</th>
                                    <th>Size</th>
                                    <th>Uploaded</th>
                                </tr>
                            </thead>
                            <tbody>
                                {media.data.map((item) => (
                                    <tr key={item.id} onClick={() => openItem(item)} style={{ cursor: 'pointer' }}>
                                        <td>
                                            <img src={item.url} alt={item.alt_text} width="44" height="44" style={{ objectFit: 'cover', border: '1px solid #ddd' }} />
                                        </td>
                                        <td>
                                            <strong style={{ color: 'var(--adm-accent)' }}>{item.filename}</strong>
                                            <div style={{ fontSize: 11, color: 'var(--adm-muted)' }}>{item.alt_text}</div>
                                        </td>
                                        <td>{item.mime_type}</td>
                                        <td>{item.width && item.height ? `${item.width} × ${item.height}` : '—'}</td>
                                        <td>{item.size_label}</td>
                                        <td>{item.created_at}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            ) : (
                <div className="adm-media-grid">
                    {media.data.map((item) => (
                        <button key={item.id} type="button" className="adm-media-tile" onClick={() => openItem(item)} title={item.filename}>
                            <img src={item.url} alt={item.alt_text || item.filename} loading="lazy" />
                            <span className="adm-media-tile-label">{item.filename}</span>
                        </button>
                    ))}
                </div>
            )}

            {media.links?.length > 3 && (
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 20 }}>
                    {media.links.map((link, idx) => (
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

            {/* WordPress-style Attachment Details Modal */}
            {selected && (
                <div className="adm-modal-backdrop" onClick={() => setSelected(null)}>
                    <div className="adm-modal" onClick={(e) => e.stopPropagation()}>
                        <div className="adm-modal-head">
                            <span>Attachment details</span>
                            <button type="button" onClick={() => setSelected(null)} style={{ border: 0, background: 'none', cursor: 'pointer' }} aria-label="Close">
                                <X size={18} />
                            </button>
                        </div>
                        <div className="adm-modal-body">
                            <div style={{ background: '#F0F0F1', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20, minHeight: 320 }}>
                                <img src={selected.url} alt={selected.alt_text} style={{ maxHeight: 460, objectFit: 'contain' }} />
                            </div>
                            <div style={{ padding: 16, background: '#F6F7F7', borderLeft: '1px solid #DCDBE0', fontSize: 12.5 }}>
                                <div style={{ marginBottom: 12, paddingBottom: 12, borderBottom: '1px solid #DCDBE0', lineHeight: 1.7 }}>
                                    <div><strong>File name:</strong> {selected.filename}</div>
                                    <div><strong>File type:</strong> {selected.mime_type}</div>
                                    <div><strong>File size:</strong> {selected.size_label}</div>
                                    <div><strong>Dimensions:</strong> {selected.width && selected.height ? `${selected.width} by ${selected.height} pixels` : '—'}</div>
                                </div>

                                <form onSubmit={saveDetails} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                                    <div>
                                        <label style={{ display: 'block', marginBottom: 3, fontWeight: 600 }}>Alternative Text</label>
                                        <input className="adm-input" value={editForm.data.alt_text} onChange={(e) => editForm.setData('alt_text', e.target.value)} />
                                    </div>
                                    <div>
                                        <label style={{ display: 'block', marginBottom: 3, fontWeight: 600 }}>Caption</label>
                                        <textarea className="adm-textarea" rows="2" value={editForm.data.caption} onChange={(e) => editForm.setData('caption', e.target.value)} />
                                    </div>
                                    <div>
                                        <label style={{ display: 'block', marginBottom: 3, fontWeight: 600 }}>File URL</label>
                                        <div style={{ display: 'flex', gap: 6 }}>
                                            <input className="adm-input" readOnly value={selected.url} />
                                            <button type="button" className="adm-btn adm-btn-secondary" onClick={() => copyUrl(selected.url)}>
                                                {copied ? <Check size={14} /> : <Copy size={14} />}
                                            </button>
                                        </div>
                                    </div>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 }}>
                                        <button type="submit" className="adm-btn" disabled={editForm.processing}>Save Details</button>
                                        <button
                                            type="button"
                                            onClick={deleteItem}
                                            style={{ background: 'none', border: 0, color: 'var(--adm-danger)', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 12 }}
                                        >
                                            <Trash2 size={13} /> Delete permanently
                                        </button>
                                    </div>
                                </form>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </AdminLayout>
    );
}
