import React from 'react';
import { Head } from '@inertiajs/react';
import StorefrontLayout from '../../Layouts/StorefrontLayout';
import PageBuilderRenderer from '../../Components/PageBuilderRenderer';

export default function Page({ page, products = [] }) {
    const hasBuilder = Array.isArray(page.builder_json) && page.builder_json.length > 0;

    return (
        <StorefrontLayout>
            <Head title={`${page.seo_title || page.title} — Auliro`} />
            {hasBuilder ? (
                <PageBuilderRenderer blocks={page.builder_json} products={products} interactive={true} />
            ) : (
                <div className="sf-container" style={{ paddingTop: 44, paddingBottom: 64, maxWidth: 780 }}>
                    <h1 className="sf-h2" style={{ marginBottom: 20 }}>{page.title}</h1>
                    <div style={{ background: 'var(--sf-surface)', border: '1px solid var(--sf-hairline)', padding: 32, whiteSpace: 'pre-line', lineHeight: 1.75 }}>
                        {page.content}
                    </div>
                </div>
            )}
        </StorefrontLayout>
    );
}
