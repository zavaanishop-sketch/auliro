import React from 'react';
import { Link, router } from '@inertiajs/react';

export default function ProductCard({ product }) {
    const quickAdd = (e) => {
        e.preventDefault();
        e.stopPropagation();
        router.post('/cart/add', { product_id: product.id, quantity: 1 }, { preserveScroll: true });
    };

    const discountPct = product.on_sale && product.regular_price_minor > 0
        ? Math.round(((product.regular_price_minor - product.price_minor) / product.regular_price_minor) * 100)
        : 0;

    return (
        <article className="sf-card">
            <div className="sf-card-media">
                <Link href={`/products/${product.slug}`} style={{ display: 'block', width: '100%', height: '100%' }}>
                    {product.image_url && (
                        <img
                            src={product.image_url}
                            alt={product.title}
                            loading="lazy"
                            width="450"
                            height="600"
                        />
                    )}
                </Link>

                {!product.in_stock && <span className="sf-badge sf-badge-dark">Sold Out</span>}
                {product.in_stock && discountPct > 0 && (
                    <span className="sf-badge">−{discountPct}%</span>
                )}

                {product.type === 'simple' && product.in_stock ? (
                    <button type="button" className="sf-card-quick" onClick={quickAdd}>
                        + Quick Add
                    </button>
                ) : (
                    <Link href={`/products/${product.slug}`} className="sf-card-quick">
                        {product.in_stock ? 'Select Size' : 'View Details'}
                    </Link>
                )}
            </div>

            <div className="sf-card-body">
                <Link href={`/products/${product.slug}`} className="sf-card-title">
                    {product.title}
                </Link>

                <div className="sf-price-row">
                    <span className="sf-price-now">{product.price_formatted}</span>
                    {product.on_sale && (
                        <span className="sf-price-was">{product.regular_price_formatted}</span>
                    )}
                    {product.on_sale && product.savings_formatted && (
                        <span className="sf-price-save">Save {product.savings_formatted}</span>
                    )}
                </div>

                {product.swatches?.length > 0 && (
                    <div className="sf-swatches" aria-label="Available colors">
                        {product.swatches.slice(0, 6).map((sw) => (
                            <span
                                key={sw.slug}
                                className="sf-swatch"
                                title={sw.name}
                                style={{ backgroundColor: sw.color }}
                            />
                        ))}
                    </div>
                )}
            </div>
        </article>
    );
}
