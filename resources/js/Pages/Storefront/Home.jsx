import React from 'react';
import { Head, Link } from '@inertiajs/react';
import { RefreshCw, ShieldCheck, Truck, Wallet } from 'lucide-react';
import StorefrontLayout from '../../Layouts/StorefrontLayout';
import ProductCard from '../../Components/ProductCard';

export default function Home({
    sections = [],
    categories = [],
    newArrivals = [],
    featuredProducts = [],
    heroProducts = [],
    editorialProduct = null,
    reviews = [],
}) {
    const hero = sections.find((s) => s.type === 'hero');
    const editorial = sections.find((s) => s.type === 'editorial_split');
    const leadHeroProduct = heroProducts[0] || newArrivals[0] || null;
    const lookbookCategories = categories.slice(0, 4);
    const secondaryCategories = categories.slice(4, 8);

    return (
        <StorefrontLayout>
            <Head title="Auliro — Bangladesh Fashion & Kidswear" />

            {/* Full-bleed Editorial Split Hero with Real Auliro Photography */}
            <section className="sf-hero-editorial">
                <div className="sf-hero-copy">
                    <div className="sf-eyebrow">New Seasonal Edit · Dhaka</div>
                    <h1 className="sf-h1">{hero?.title || 'Quiet Tailoring for Everyday Grace'}</h1>
                    <p className="sf-lead">
                        {hero?.subtitle || 'Breathable cotton, heirloom muslin, and refined silhouettes crafted for women, men, and little ones across Bangladesh.'}
                    </p>
                    <div className="sf-btn-group">
                        <Link href={hero?.config_json?.cta_url || '/shop'} className="sf-btn sf-btn-accent">
                            {hero?.config_json?.cta_label || 'Shop Collection'}
                        </Link>
                        <Link href="/collections/festive-collection" className="sf-btn sf-btn-outline">
                            Festive Edit
                        </Link>
                    </div>

                    <div className="sf-hero-meta">
                        <div>
                            <strong>Cash on Delivery</strong>
                            <span>Nationwide Bangladesh</span>
                        </div>
                        <div>
                            <strong>Dhaka 1–2 Days</strong>
                            <span>Flat ৳80 delivery</span>
                        </div>
                        <div>
                            <strong>73+ Pieces</strong>
                            <span>Small-batch releases</span>
                        </div>
                    </div>
                </div>

                <div className="sf-hero-visual">
                    {leadHeroProduct?.image_url && (
                        <img
                            src={leadHeroProduct.image_url}
                            alt={leadHeroProduct.title}
                            className="sf-hero-img-main"
                            loading="eager"
                        />
                    )}
                    {leadHeroProduct && (
                        <Link href={`/products/${leadHeroProduct.slug}`} className="sf-hero-caption">
                            <div style={{ fontSize: 10, letterSpacing: '0.14em', textTransform: 'uppercase', color: 'var(--sf-accent)', fontWeight: 700, marginBottom: 4 }}>
                                Featured Now
                            </div>
                            <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--sf-ink)', marginBottom: 2 }}>
                                {leadHeroProduct.title}
                            </div>
                            <div style={{ fontSize: 13, color: 'var(--sf-muted)' }}>
                                {leadHeroProduct.price_formatted} →
                            </div>
                        </Link>
                    )}
                </div>
            </section>

            <div className="sf-container">
                {/* Visual Category Lookbook Grid */}
                {lookbookCategories.length > 0 && (
                    <section className="sf-section">
                        <div className="sf-section-head">
                            <div>
                                <div className="sf-eyebrow" style={{ marginBottom: 4 }}>Curated Wardrobe</div>
                                <h2 className="sf-h2">Shop by Category</h2>
                            </div>
                            <Link href="/shop" className="sf-view-all">All Categories</Link>
                        </div>

                        <div className="sf-cat-grid">
                            {lookbookCategories.map((cat) => (
                                <Link key={cat.id} href={`/collections/${cat.slug}`} className="sf-cat-card">
                                    {cat.image_url && (
                                        <img src={cat.image_url} alt={cat.name} loading="lazy" />
                                    )}
                                    <div className="sf-cat-scrim">
                                        <span className="sf-cat-name">{cat.name}</span>
                                        <span className="sf-cat-count">{cat.products_count} pieces</span>
                                    </div>
                                </Link>
                            ))}
                        </div>

                        {secondaryCategories.length > 0 && (
                            <div className="sf-cat-strip" style={{ marginTop: 18 }}>
                                {secondaryCategories.map((cat) => (
                                    <Link key={cat.id} href={`/collections/${cat.slug}`} className="sf-cat-pill">
                                        {cat.name} ({cat.products_count})
                                    </Link>
                                ))}
                            </div>
                        )}
                    </section>
                )}

                {/* New Arrivals */}
                {newArrivals.length > 0 && (
                    <section className="sf-section" style={{ paddingTop: 16 }}>
                        <div className="sf-section-head">
                            <div>
                                <div className="sf-eyebrow" style={{ marginBottom: 4 }}>Just Landed</div>
                                <h2 className="sf-h2">New Arrivals</h2>
                            </div>
                            <Link href="/shop" className="sf-view-all">View All 73</Link>
                        </div>
                        <div className="sf-grid">
                            {newArrivals.map((p) => (
                                <ProductCard key={p.id} product={p} />
                            ))}
                        </div>
                    </section>
                )}

                {/* Editorial Split Campaign with real photograph */}
                <section className="sf-section" style={{ paddingTop: 16 }}>
                    <div className="sf-split-banner">
                        <div className="sf-split-media">
                            {(editorialProduct?.image_url || newArrivals[1]?.image_url) && (
                                <img
                                    src={editorialProduct?.image_url || newArrivals[1]?.image_url}
                                    alt={editorial?.title || 'Little Celebrations'}
                                    loading="lazy"
                                />
                            )}
                        </div>
                        <div className="sf-split-body">
                            <div className="sf-eyebrow">Editorial Story</div>
                            <h2 className="sf-h2" style={{ fontSize: 'clamp(30px, 3.6vw, 46px)', marginBottom: 14 }}>
                                {editorial?.title || 'Little Celebrations'}
                            </h2>
                            <p className="sf-lead" style={{ marginBottom: 28 }}>
                                {editorial?.subtitle || 'Double-lined cotton muslin, delicate embroidery, and gentle breathable fabrics designed to move effortlessly through festive days and everyday memories.'}
                            </p>
                            <Link href={editorial?.config_json?.cta_url || '/collections/kid-dress'} className="sf-btn">
                                {editorial?.config_json?.cta_label || 'Explore Collection'}
                            </Link>
                        </div>
                    </div>
                </section>

                {/* Featured / Bestsellers */}
                {featuredProducts.length > 0 && (
                    <section className="sf-section" style={{ paddingTop: 16 }}>
                        <div className="sf-section-head">
                            <div>
                                <div className="sf-eyebrow" style={{ marginBottom: 4 }}>Signature Selection</div>
                                <h2 className="sf-h2">Featured Edit</h2>
                            </div>
                            <Link href="/shop" className="sf-view-all">Shop All</Link>
                        </div>
                        <div className="sf-grid">
                            {featuredProducts.slice(0, 8).map((p) => (
                                <ProductCard key={p.id} product={p} />
                            ))}
                        </div>
                    </section>
                )}

                {/* Verified Customer Reviews */}
                {reviews.length > 0 && (
                    <section className="sf-section" style={{ paddingTop: 16 }}>
                        <div className="sf-section-head">
                            <h2 className="sf-h2">Verified Customer Notes</h2>
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 20 }}>
                            {reviews.map((r) => (
                                <div key={r.id} style={{ background: 'var(--sf-surface)', border: '1px solid var(--sf-hairline)', padding: 24 }}>
                                    <div style={{ color: 'var(--sf-accent)', fontSize: 13, marginBottom: 10 }}>
                                        {'★'.repeat(r.rating)}
                                    </div>
                                    <p style={{ margin: '0 0 14px', fontSize: 14, lineHeight: 1.65 }}>{r.body}</p>
                                    <div style={{ fontSize: 12, color: 'var(--sf-muted)' }}>
                                        <strong>{r.author_name}</strong>{r.is_verified_owner ? ' · Verified Buyer' : ''}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </section>
                )}

                {/* Service Promise Strip */}
                <section className="sf-promise-grid">
                    <div className="sf-promise-item">
                        <Wallet size={24} strokeWidth={1.5} className="sf-promise-icon" />
                        <strong>Cash on Delivery</strong>
                        <span>Pay upon arrival across Bangladesh</span>
                    </div>
                    <div className="sf-promise-item">
                        <Truck size={24} strokeWidth={1.5} className="sf-promise-icon" />
                        <strong>Fast Dhaka Delivery</strong>
                        <span>৳80 flat rate · 1–2 working days</span>
                    </div>
                    <div className="sf-promise-item">
                        <RefreshCw size={24} strokeWidth={1.5} className="sf-promise-icon" />
                        <strong>7-Day Size Exchange</strong>
                        <span>Simple hassle-free exchange</span>
                    </div>
                    <div className="sf-promise-item">
                        <ShieldCheck size={24} strokeWidth={1.5} className="sf-promise-icon" />
                        <strong>Genuine Auliro Quality</strong>
                        <span>Inspected before every dispatch</span>
                    </div>
                </section>
            </div>
        </StorefrontLayout>
    );
}
