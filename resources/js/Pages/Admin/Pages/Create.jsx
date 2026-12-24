import React from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import { LayoutTemplate } from 'lucide-react';
import AdminLayout from '../../../Layouts/AdminLayout';

export default function PageCreate() {
    const form = useForm({
        title: '',
        slug: '',
        status: 'draft',
        content: '',
        seo_title: '',
        seo_description: '',
        open_builder: true,
    });

    const submit = (openBuilder) => {
        form.transform((data) => ({ ...data, open_builder: openBuilder }));
        form.post('/admin/pages');
    };

    return (
        <AdminLayout title="Add New Page">
            <Head title="Add Page — Auliro Admin" />

            <div style={{ marginBottom: 14 }}>
                <Link href="/admin/pages" className="adm-btn adm-btn-secondary">← All Pages</Link>
            </div>

            <div className="adm-panel" style={{ maxWidth: 720 }}>
                <div className="adm-panel-head">Page Details</div>
                <div className="adm-panel-body" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                    <div>
                        <label style={{ display: 'block', fontWeight: 600, marginBottom: 4 }}>Page Title *</label>
                        <input
                            className="adm-input"
                            style={{ fontSize: 16, padding: 8 }}
                            placeholder="e.g. Eid Campaign 2026, Lookbook, Our Story"
                            value={form.data.title}
                            onChange={(e) => form.setData('title', e.target.value)}
                            required
                        />
                        {form.errors.title && <div style={{ color: 'var(--adm-danger)', fontSize: 12 }}>{form.errors.title}</div>}
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 180px', gap: 12 }}>
                        <div>
                            <label style={{ display: 'block', fontWeight: 600, marginBottom: 4 }}>Slug (optional)</label>
                            <input
                                className="adm-input"
                                placeholder="auto-generated-from-title"
                                value={form.data.slug}
                                onChange={(e) => form.setData('slug', e.target.value)}
                            />
                        </div>
                        <div>
                            <label style={{ display: 'block', fontWeight: 600, marginBottom: 4 }}>Status</label>
                            <select className="adm-select" value={form.data.status} onChange={(e) => form.setData('status', e.target.value)}>
                                <option value="draft">Draft</option>
                                <option value="published">Published</option>
                            </select>
                        </div>
                    </div>

                    <div>
                        <label style={{ display: 'block', fontWeight: 600, marginBottom: 4 }}>SEO Title (optional)</label>
                        <input className="adm-input" value={form.data.seo_title} onChange={(e) => form.setData('seo_title', e.target.value)} />
                    </div>

                    <div>
                        <label style={{ display: 'block', fontWeight: 600, marginBottom: 4 }}>SEO Meta Description (optional)</label>
                        <textarea className="adm-textarea" rows="2" value={form.data.seo_description} onChange={(e) => form.setData('seo_description', e.target.value)} />
                    </div>

                    <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', paddingTop: 8 }}>
                        <button
                            type="button"
                            className="adm-btn"
                            disabled={form.processing || !form.data.title.trim()}
                            onClick={() => submit(true)}
                            style={{ background: '#92003B', borderColor: '#92003B' }}
                        >
                            <LayoutTemplate size={15} /> Create & Edit with Visual Builder
                        </button>
                        <button
                            type="button"
                            className="adm-btn adm-btn-secondary"
                            disabled={form.processing || !form.data.title.trim()}
                            onClick={() => submit(false)}
                        >
                            Save Page Only
                        </button>
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
}
