import React from 'react';
import { Head, useForm } from '@inertiajs/react';
import AdminLayout from '../../Layouts/AdminLayout';

export default function Homepage({ sections: initialSections = [] }) {
    const form = useForm({ sections: initialSections });

    const updateField = (idx, key, val) => {
        const next = [...form.data.sections];
        next[idx] = { ...next[idx], [key]: val };
        form.setData('sections', next);
    };

    const submit = (e) => {
        e.preventDefault();
        form.put('/admin/appearance/homepage');
    };

    return (
        <AdminLayout title="Appearance › Homepage">
            <Head title="Homepage Sections — Auliro Admin" />
            <form onSubmit={submit} style={{ maxWidth: 820 }}>
                {form.data.sections.map((s, idx) => (
                    <div key={s.id} className="adm-panel">
                        <div className="adm-panel-head">
                            <span style={{ textTransform: 'uppercase', letterSpacing: '0.06em' }}>{s.type.replace('_', ' ')}</span>
                            <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 400 }}>
                                <input type="checkbox" checked={Boolean(s.is_active)} onChange={(e) => updateField(idx, 'is_active', e.target.checked)} />
                                Visible
                            </label>
                        </div>
                        <div className="adm-panel-body" style={{ display: 'grid', gridTemplateColumns: '1fr 90px', gap: 10 }}>
                            <input className="adm-input" placeholder="Section title" value={s.title || ''} onChange={(e) => updateField(idx, 'title', e.target.value)} />
                            <input type="number" className="adm-input" value={s.sort_order} onChange={(e) => updateField(idx, 'sort_order', parseInt(e.target.value, 10) || 0)} title="Sort order" />
                            <input className="adm-input" style={{ gridColumn: '1 / -1' }} placeholder="Subtitle" value={s.subtitle || ''} onChange={(e) => updateField(idx, 'subtitle', e.target.value)} />
                        </div>
                    </div>
                ))}
                <button type="submit" className="adm-btn" disabled={form.processing}>Save Homepage Layout</button>
            </form>
        </AdminLayout>
    );
}
