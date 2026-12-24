import React from 'react';
import { Head, Link } from '@inertiajs/react';
import StorefrontLayout from '../../Layouts/StorefrontLayout';
import ProductCard from '../../Components/ProductCard';

export default function Home({ sections = [], categories = [], newArrivals = [], featuredProducts = [], reviews = [] }) {
    const hero = sections.find((s) => s.type === 'hero');
    const editorial = sections.find((s) => s.type === 'editorial_split');

    return (
        <StorefrontLayout>
            <Head title="Auliro — Quiet Fashion & Everyday Craft" />

            {hero && (
                <section className="sf-hero">
                    <div className="sf-hero-content">
                        <div className="sf-eyebrow">New Seasonal Collection</div>
                        <h1 className="sf-h1">{hero.title}</h1>
                        <p className="sf-lead">{hero.subtitle}</p>
                        <Link href={hero.config_json?.cta_url || '/shop'} className="sf-btn sf-btn-accent">
                            {hero.config_json?.cta_label || 'Shop Collection'}
                        </Link>
                    </div>
                </section>
            )}

            <div className="sf-container">
                {categories.length > 0 && (
                    <section className="sf-section" style={{ paddingBottom: 12 }}>
                        <div className="sf-cat-strip">
                            {categories.map((cat) => (
                                <Link key={cat.id} href={`/collections/${cat.slug}`} className="sf-cat-pill">
                                    {cat.name}
                                </Link>
                            ))}
                        </div>
                    </section>
                )}

                {newArrivals.length > 0 && (
                    <section className="sf-section">
                        <div className="sf-section-head">
                            <div>
                                <h2 className="sf-h2">New Arrivals</h2>
                                <span style={{ color: 'var(--sf-muted)', fontSize: 13 }}>Latest small-batch releases</span>
                            </div>
                            <Link href="/collections/new-arrivals" style={{ fontSize: 12, textTransform: 'uppercase', letterSpacing: '0.1em' }}>
                                View All →
                            </Link>
                        </div>
                        <div className="sf-grid">
                            {newArrivals.map((p) => (
                                <ProductCard key={p.id} product={p} />
                            ))}
                        </div>
                    </section>
                )}

                {editorial && (
                    <section
                        className="sf-section"
                        style={{
                            background: 'var(--sf-surface)',
                            border: '1px solid var(--sf-hairline)',
                            padding: '48px 32px',
                            margin: '16px 0',
                            textAlign: 'center',
                        }}
                    >
                        <div className="sf-eyebrow">Editorial Highlight</div>
                        <h2 className="sf-h2">{editorial.title}</h2>
                        <p className="sf-lead">{editorial.subtitle}</p>
                        <Link href={editorial.config_json?.cta_url || '/collections/kidswear'} className="sf-btn sf-btn-outline">
                            {editorial.config_json?.cta_label || 'Explore Collection'}
                        </Link>
                    </section>
                )}

                {featuredProducts.length > 0 && (
                    <section className="sf-section">
                        <div className="sf-section-head">
                            <h2 className="sf-h2">Featured Edit</h2>
                            <Link href="/shop" style={{ fontSize: 12, textTransform: 'uppercase', letterSpacing: '0.1em' }}>
                                Shop All →
                            </Link>
                        </div>
                        <div className="sf-grid">
                            {featuredProducts.slice(0, 4).map((p) => (
                                <ProductCard key={p.id} product={p} />
                            ))}
                        </div>
                    </section>
                )}

                {reviews.length > 0 && (
                    <section className="sf-section">
                        <div className="sf-section-head">
                            <h2 className="sf-h2">Verified Customer Notes</h2>
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 20 }}>
                            {reviews.map((r) => (
                                <div key={r.id} style={{ background: 'var(--sf-surface)', border: '1px solid var(--sf-hairline)', padding: 20 }}>
                                    <div style={{ color: 'var(--sf-accent)', fontSize: 13, marginBottom: 8 }}>
                                        {'★'.repeat(r.rating)}
                                    </div>
                                    <p style={{ margin: '0 0 12px', fontSize: 14 }}>{r.body}</p>
                                    <div style={{ fontSize: 12, color: 'var(--sf-muted)' }}>
                                        <strong>{r.author_name}</strong>{r.is_verified_owner ? ' · Verified Buyer' : ''}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </section>
                )}

                <section className="sf-section" style={{ borderTop: '1px solid var(--sf-hairline)' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 20, textAlign: 'center', fontSize: 13 }}>
                        <div>
                            <strong>Cash on Delivery</strong>
                            <div style={{ color: 'var(--sf-muted)' }}>Available nationwide across Bangladesh</div>
                        </div>
                        <div>
                            <strong>Fast Dhaka Delivery</strong>
                            <div style={{ color: 'var(--sf-muted)' }}>৳80 flat rate · 1–2 working days</div>
                        </div>
                        <div>
                            <strong>Easy Size Exchange</strong>
                            <div style={{ color: 'var(--sf-muted)' }}>Within 7 days on unworn pieces</div>
                        </div>
                        <div>
                            <strong>Order Tracking</strong>
                            <div style={{ color: 'var(--sf-muted)' }}><Link href="/track-order" style={{ textDecoration: 'underline' }}>Track with Order # & mobile</Link></div>
                        </div>
                    </div>
                </section>
            </div>
        </StorefrontLayout>
    );
}
