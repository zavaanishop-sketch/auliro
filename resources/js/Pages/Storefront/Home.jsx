import React from 'react';
import { Head, Link } from '@inertiajs/react';
import { Gem, RefreshCw, Truck, Wallet } from 'lucide-react';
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
    const heroLeft = heroProducts[0] || newArrivals[0] || null;
    const heroRight = heroProducts[1] || featuredProducts[0] || newArrivals[1] || null;
    const lookbookCategories = categories.slice(0, 4);
    const secondaryCategories = categories.slice(4, 8);

    return (
        <StorefrontLayout>
            <Head title="Auliro — Luxury Fashion & Heirloom Kidswear" />

            {/* Dual-Panel Full-Bleed Cinematic Campaign Hero */}
            <section className="sf-cinematic-hero">
                <div className="sf-hero-panel">
                    {heroLeft?.image_url && (
                        <img src={heroLeft.image_url} alt={heroLeft.title} loading="eager" />
                    )}
                </div>
                <div className="sf-hero-panel sf-hero-panel-secondary">
                    {heroRight?.image_url && (
                        <img src={heroRight.image_url} alt={heroRight.title} loading="eager" />
                    )}
                </div>
                <div className="sf-hero-scrim" />

                <div className="sf-hero-overlay">
                    <div className="sf-hero-eyebrow">Auliro Atelier · Autumn–Festive Collection</div>
                    <div className="sf-brass-rule" />
                    <h1 className="sf-hero-title">
                        Timeless <em>Elegance</em>,<br />Crafted for Today
                    </h1>
                    <p className="sf-hero-sub">
                        {hero?.subtitle || 'Heritage textiles, delicate embroidery, and effortless silhouettes tailored in small batches for discerning wardrobes.'}
                    </p>
                    <div className="sf-btn-group">
                        <Link href={hero?.config_json?.cta_url || '/shop'} className="sf-btn-ghost-light">
                            Discover the Collection
                        </Link>
                    </div>
                </div>
            </section>

            {/* Quiet Luxury Manifesto Statement */}
            <section className="sf-manifesto">
                <p className="sf-manifesto-quote">
                    “True luxury never shouts — it breathes in fine cotton, quiet embroidery, and garments made to be cherished across seasons.”
                </p>
                <div className="sf-manifesto-meta">Dhaka Atelier · Small-Batch Craftsmanship</div>
            </section>

            <div className="sf-container">
                {/* Lookbook Category Showcase */}
                {lookbookCategories.length > 0 && (
                    <section className="sf-section">
                        <div className="sf-section-head">
                            <div>
                                <div className="sf-eyebrow">Curated Houses</div>
                                <h2 className="sf-h2">Shop by <em>Category</em></h2>
                            </div>
                            <Link href="/shop" className="sf-view-all">Explore All</Link>
                        </div>

                        <div className="sf-cat-grid">
                            {lookbookCategories.map((cat) => (
                                <Link key={cat.id} href={`/collections/${cat.slug}`} className="sf-cat-card">
                                    {cat.image_url && <img src={cat.image_url} alt={cat.name} loading="lazy" />}
                                    <div className="sf-cat-scrim">
                                        <span className="sf-cat-name">{cat.name}</span>
                                        <span className="sf-cat-count">{cat.products_count} Creations</span>
                                    </div>
                                </Link>
                            ))}
                        </div>

                        {secondaryCategories.length > 0 && (
                            <div className="sf-cat-strip" style={{ marginTop: 24 }}>
                                {secondaryCategories.map((cat) => (
                                    <Link key={cat.id} href={`/collections/${cat.slug}`} className="sf-cat-pill">
                                        {cat.name} · {cat.products_count}
                                    </Link>
                                ))}
                            </div>
                        )}
                    </section>
                )}

                {/* New Arrivals — Frameless Digital Runway */}
                {newArrivals.length > 0 && (
                    <section className="sf-section" style={{ paddingTop: 12 }}>
                        <div className="sf-section-head">
                            <div>
                                <div className="sf-eyebrow">Just Unveiled</div>
                                <h2 className="sf-h2">New <em>Arrivals</em></h2>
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
            </div>

            {/* Obsidian Dark-Mode Couture Spotlight Band */}
            <section className="sf-obsidian-band">
                <div className="sf-container">
                    <div className="sf-split-dark">
                        <div className="sf-split-dark-media">
                            {(editorialProduct?.image_url || newArrivals[2]?.image_url) && (
                                <img
                                    src={editorialProduct?.image_url || newArrivals[2]?.image_url}
                                    alt={editorial?.title || 'Festive Couture'}
                                    loading="lazy"
                                />
                            )}
                        </div>
                        <div>
                            <div className="sf-eyebrow" style={{ color: 'var(--sf-brass-light)' }}>Private Capsule</div>
                            <div className="sf-brass-rule-left" />
                            <h2 className="sf-h2">
                                {editorial?.title ? editorial.title : <>The <em>Festive</em> Atelier</>}
                            </h2>
                            <p className="sf-lead">
                                {editorial?.subtitle || 'Double-lined muslin, hand-finished borders, and heirloom silhouettes conceived for unforgettable family celebrations and quiet elegance.'}
                            </p>
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14 }}>
                                <Link href="/collections/festive-collection" className="sf-btn-ghost-light">
                                    Explore Festive Edit
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <div className="sf-container">
                {/* Featured Edit */}
                {featuredProducts.length > 0 && (
                    <section className="sf-section">
                        <div className="sf-section-head">
                            <div>
                                <div className="sf-eyebrow">House Signatures</div>
                                <h2 className="sf-h2">Featured <em>Edit</em></h2>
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

                {/* Verified Client Notes */}
                {reviews.length > 0 && (
                    <section className="sf-section" style={{ paddingTop: 0 }}>
                        <div className="sf-section-head">
                            <div>
                                <div className="sf-eyebrow">Client Impressions</div>
                                <h2 className="sf-h2">Words from Our <em>Patrons</em></h2>
                            </div>
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 24 }}>
                            {reviews.map((r) => (
                                <div key={r.id} style={{ background: 'var(--sf-surface)', border: '1px solid var(--sf-hairline)', padding: 28, textAlign: 'center' }}>
                                    <div style={{ color: 'var(--sf-brass)', fontSize: 12, letterSpacing: '0.2em', marginBottom: 12 }}>
                                        {'★'.repeat(r.rating)}
                                    </div>
                                    <p style={{ fontFamily: 'var(--sf-font-serif)', fontSize: 18, fontStyle: 'italic', margin: '0 0 14px', lineHeight: 1.5 }}>{r.body}</p>
                                    <div style={{ fontSize: 10.5, letterSpacing: '0.16em', textTransform: 'uppercase', color: 'var(--sf-muted)' }}>
                                        {r.author_name}{r.is_verified_owner ? ' · Verified Patron' : ''}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </section>
                )}

                {/* Service Promise Strip */}
                <section className="sf-promise-grid">
                    <div className="sf-promise-item">
                        <Gem size={22} strokeWidth={1.3} className="sf-promise-icon" />
                        <strong>Small-Batch Craft</strong>
                        <span>Individually inspected at our studio</span>
                    </div>
                    <div className="sf-promise-item">
                        <Wallet size={22} strokeWidth={1.3} className="sf-promise-icon" />
                        <strong>Cash on Delivery</strong>
                        <span>Nationwide across Bangladesh</span>
                    </div>
                    <div className="sf-promise-item">
                        <Truck size={22} strokeWidth={1.3} className="sf-promise-icon" />
                        <strong>Priority Dhaka Dispatch</strong>
                        <span>৳80 flat rate · 1–2 working days</span>
                    </div>
                    <div className="sf-promise-item">
                        <RefreshCw size={22} strokeWidth={1.3} className="sf-promise-icon" />
                        <strong>Graceful Exchanges</strong>
                        <span>7-day effortless size exchange</span>
                    </div>
                </section>
            </div>
        </StorefrontLayout>
    );
}
