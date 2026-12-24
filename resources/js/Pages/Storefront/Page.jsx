import React from 'react';
import { Head } from '@inertiajs/react';
import StorefrontLayout from '../../Layouts/StorefrontLayout';

export default function Page({ page }) {
    return (
        <StorefrontLayout>
            <Head title={`${page.title} — Auliro`} />
            <div className="sf-container" style={{ paddingTop: 40, paddingBottom: 56, maxWidth: 760 }}>
                <h1 className="sf-h2" style={{ marginBottom: 20 }}>{page.title}</h1>
                <div style={{ background: 'var(--sf-surface)', border: '1px solid var(--sf-hairline)', padding: 28, whiteSpace: 'pre-line', lineHeight: 1.75 }}>
                    {page.content}
                </div>
            </div>
        </StorefrontLayout>
    );
}
