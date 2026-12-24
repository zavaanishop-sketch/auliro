import React from 'react';
import { Link, router } from '@inertiajs/react';

export default function ProductCard({ product }) {
    const quickAdd = (e) => {
        e.preventDefault();
        router.post('/cart/add', { product_id: product.id, quantity: 1 }, { preserveScroll: true });
    };

    return (
        <article className="sf-card">
            <Link href={`/products/${product.slug}`} className="sf-card-media">
                {product.image_url && (
                    <img
                        src={product.image_url}
                        alt={product.title}
                        loading="lazy"
                        width="360"
                        height="480"
                    />
                )}
                {!product.in_stock && <span className="sf-badge">Sold Out</span>}
                {product.in_stock && product.on_sale && product.savings_formatted && (
                    <span className="sf-badge">Save {product.savings_formatted}</span>
                )}
            </Link>

            <div className="sf-card-body">
                <Link href={`/products/${product.slug}`} className="sf-card-title">
                    {product.title}
                </Link>

                <div className="sf-price-row">
                    <span className="sf-price-now">{product.price_formatted}</span>
                    {product.on_sale && (
                        <span className="sf-price-was">{product.regular_price_formatted}</span>
                    )}
                </div>

                {product.swatches?.length > 0 && (
                    <div className="sf-swatches" aria-label="Available colors">
                        {product.swatches.map((sw) => (
                            <span
                                key={sw.slug}
                                className="sf-swatch"
                                title={sw.name}
                                style={{ backgroundColor: sw.color }}
                            />
                        ))}
                    </div>
                )}

                <div style={{ marginTop: 8 }}>
                    {product.type === 'simple' && product.in_stock ? (
                        <button
                            type="button"
                            className="sf-btn sf-btn-outline"
                            style={{ width: '100%', minHeight: 38, padding: '0 12px' }}
                            onClick={quickAdd}
                        >
                            Add to Bag
                        </button>
                    ) : (
                        <Link
                            href={`/products/${product.slug}`}
                            className="sf-btn sf-btn-outline"
                            style={{ width: '100%', minHeight: 38, padding: '0 12px' }}
                        >
                            {product.in_stock ? 'Select Size' : 'View Details'}
                        </Link>
                    )}
                </div>
            </div>
        </article>
    );
}
