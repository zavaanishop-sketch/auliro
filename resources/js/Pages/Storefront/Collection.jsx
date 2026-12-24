import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import StorefrontLayout from '../../Layouts/StorefrontLayout';
import ProductCard from '../../Components/ProductCard';

export default function Collection({ category, products, filters, categories = [] }) {
    const [q, setQ] = useState(filters.q || '');

    const applyFilter = (overrides) => {
        const next = { ...filters, ...overrides };
        const clean = Object.fromEntries(Object.entries(next).filter(([, v]) => v !== '' && v !== null));
        const basePath = category ? `/collections/${category.slug}` : '/shop';
        router.get(basePath, clean, { preserveState: true, preserveScroll: false });
    };

    const handleSearch = (e) => {
        e.preventDefault();
        applyFilter({ q });
    };

    return (
        <StorefrontLayout>
            <Head title={category ? `${category.name} — Auliro` : 'Shop All — Auliro'} />

            <div className="sf-container" style={{ paddingTop: 32, paddingBottom: 48 }}>
                <div style={{ fontSize: 12, color: 'var(--sf-muted)', marginBottom: 12 }}>
                    <Link href="/">Home</Link> / {category ? category.name : 'Shop All'}
                </div>

                <div className="sf-section-head" style={{ flexWrap: 'wrap' }}>
                    <div>
                        <h1 className="sf-h2" style={{ margin: 0 }}>{category ? category.name : 'All Collections'}</h1>
                        <div style={{ fontSize: 13, color: 'var(--sf-muted)' }}>{products.total} pieces</div>
                    </div>

                    <form onSubmit={handleSearch} style={{ display: 'flex', gap: 8, width: '100%', maxWidth: 420 }}>
                        <input
                            type="search"
                            className="sf-input"
                            placeholder="Search dresses, SKU, fabric..."
                            value={q}
                            onChange={(e) => setQ(e.target.value)}
                        />
                        <button type="submit" className="sf-btn">Search</button>
                    </form>
                </div>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginBottom: 24, alignItems: 'center' }}>
                    <select
                        className="sf-select"
                        style={{ width: 'auto', minWidth: 160 }}
                        value={filters.sort}
                        onChange={(e) => applyFilter({ sort: e.target.value })}
                        aria-label="Sort products"
                    >
                        <option value="newest">Sort: Newest</option>
                        <option value="price_asc">Price: Low to High</option>
                        <option value="price_desc">Price: High to Low</option>
                    </select>

                    <select
                        className="sf-select"
                        style={{ width: 'auto', minWidth: 140 }}
                        value={filters.size}
                        onChange={(e) => applyFilter({ size: e.target.value })}
                        aria-label="Filter by size"
                    >
                        <option value="">All Sizes</option>
                        {['xs', 's', 'm', 'l', 'xl', '2-3y', '4-5y', '6-7y'].map((s) => (
                            <option key={s} value={s}>{s.toUpperCase()}</option>
                        ))}
                    </select>

                    <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 13, minHeight: 44 }}>
                        <input
                            type="checkbox"
                            checked={filters.in_stock === '1'}
                            onChange={(e) => applyFilter({ in_stock: e.target.checked ? '1' : '' })}
                        />
                        In stock only
                    </label>

                    {(filters.q || filters.size || filters.color || filters.in_stock) && (
                        <button
                            type="button"
                            className="sf-btn sf-btn-outline"
                            style={{ minHeight: 38, padding: '0 14px' }}
                            onClick={() => router.get(category ? `/collections/${category.slug}` : '/shop')}
                        >
                            Clear All
                        </button>
                    )}
                </div>

                {products.data.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '56px 24px', background: 'var(--sf-surface)', border: '1px solid var(--sf-hairline)' }}>
                        <p style={{ fontSize: 15, marginBottom: 16 }}>No products match your selected filters.</p>
                        <Link href="/shop" className="sf-btn">Browse All Products</Link>
                    </div>
                ) : (
                    <div className="sf-grid">
                        {products.data.map((p) => (
                            <ProductCard key={p.id} product={p} />
                        ))}
                    </div>
                )}

                {products.links?.length > 3 && (
                    <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 32, flexWrap: 'wrap' }}>
                        {products.links.map((link, idx) => (
                            link.url ? (
                                <Link
                                    key={idx}
                                    href={link.url}
                                    className={`sf-btn ${link.active ? '' : 'sf-btn-outline'}`}
                                    style={{ minHeight: 40, padding: '0 14px' }}
                                    dangerouslySetInnerHTML={{ __html: link.label }}
                                />
                            ) : null
                        ))}
                    </div>
                )}
            </div>
        </StorefrontLayout>
    );
}
