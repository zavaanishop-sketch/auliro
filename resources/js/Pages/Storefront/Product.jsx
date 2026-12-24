import React, { useMemo, useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import StorefrontLayout from '../../Layouts/StorefrontLayout';
import ProductCard from '../../Components/ProductCard';

export default function Product({ product, related = [] }) {
    const [selectedAttrs, setSelectedAttrs] = useState({});
    const [quantity, setQuantity] = useState(1);
    const [showSizeGuide, setShowSizeGuide] = useState(false);

    const isVariable = product.type === 'variable' && product.variants?.length > 0;

    const matchedVariant = useMemo(() => {
        if (!isVariable) return null;
        return product.variants.find((v) =>
            product.attributes.every((attr) => selectedAttrs[attr.slug] && v.attributes?.[attr.slug] === selectedAttrs[attr.slug])
        ) || null;
    }, [isVariable, product.variants, product.attributes, selectedAttrs]);

    const displayPrice = matchedVariant ? matchedVariant.price_formatted : product.price_formatted;
    const displayRegular = matchedVariant ? matchedVariant.regular_price_formatted : product.regular_price_formatted;
    const displayOnSale = matchedVariant ? matchedVariant.on_sale : product.on_sale;
    const displayImage = matchedVariant?.image_url || product.image_url;
    const canBuy = isVariable ? (matchedVariant && matchedVariant.in_stock) : product.in_stock;

    const submitBag = (buyNow = false) => {
        if (isVariable && !matchedVariant) {
            return;
        }
        router.post('/cart/add', {
            product_id: product.id,
            variant_id: matchedVariant?.id || null,
            quantity,
            buy_now: buyNow,
        });
    };

    const isTermAvailable = (attrSlug, termSlug) => {
        return product.variants.some((v) => {
            if (!v.in_stock) return false;
            if (v.attributes?.[attrSlug] !== termSlug) return false;
            return Object.entries(selectedAttrs).every(([k, val]) => {
                if (k === attrSlug || !val) return true;
                return v.attributes?.[k] === val;
            });
        });
    };

    return (
        <StorefrontLayout>
            <Head title={`${product.title} — Auliro`} />

            <div className="sf-container" style={{ paddingTop: 28, paddingBottom: 48 }}>
                <div style={{ fontSize: 12, color: 'var(--sf-muted)', marginBottom: 18 }}>
                    <Link href="/">Home</Link> /{' '}
                    {product.categories?.[0] && (
                        <>
                            <Link href={`/collections/${product.categories[0].slug}`}>{product.categories[0].name}</Link> /{' '}
                        </>
                    )}
                    <span>{product.title}</span>
                </div>

                <div className="sf-two-col">
                    <div style={{ background: '#EFEAE2', border: '1px solid var(--sf-hairline)', aspectRatio: '2 / 3', overflow: 'hidden' }}>
                        {displayImage && (
                            <img src={displayImage} alt={product.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        )}
                    </div>

                    <div style={{ position: 'sticky', top: 108, alignSelf: 'start' }}>
                        <div className="sf-eyebrow">{product.brand?.name || 'Auliro Atelier'}</div>
                        <h1 className="sf-h1" style={{ fontSize: 'clamp(30px, 3vw, 42px)', marginBottom: 6 }}>{product.title}</h1>
                        <div className="sf-brass-rule-left" style={{ marginTop: 12, marginBottom: 14 }} />
                        {product.title_bn && (
                            <div style={{ color: 'var(--sf-muted)', marginBottom: 12, fontSize: 14 }}>{product.title_bn}</div>
                        )}

                        <div className="sf-price-row" style={{ fontSize: 20, marginBottom: 16 }}>
                            <span className="sf-price-now">{displayPrice}</span>
                            {displayOnSale && <span className="sf-price-was" style={{ fontSize: 15 }}>{displayRegular}</span>}
                            {product.savings_formatted && !matchedVariant && (
                                <span className="sf-price-save">Save {product.savings_formatted}</span>
                            )}
                        </div>

                        {product.short_description && (
                            <p style={{ color: 'var(--sf-muted)', marginTop: 0, marginBottom: 20 }}>{product.short_description}</p>
                        )}

                        {isVariable && product.attributes.map((attr) => (
                            <div key={attr.slug} style={{ marginBottom: 18 }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, fontSize: 13 }}>
                                    <strong>{attr.name}: {attr.terms.find((t) => t.slug === selectedAttrs[attr.slug])?.name || 'Select'}</strong>
                                    {attr.slug === 'size' && product.size_guide?.length > 0 && (
                                        <button
                                            type="button"
                                            onClick={() => setShowSizeGuide((v) => !v)}
                                            style={{ background: 'none', border: 0, textDecoration: 'underline', cursor: 'pointer', color: 'var(--sf-accent)', fontSize: 12 }}
                                        >
                                            Size Guide (inches)
                                        </button>
                                    )}
                                </div>
                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                                    {attr.terms.map((term) => {
                                        const selected = selectedAttrs[attr.slug] === term.slug;
                                        const available = isTermAvailable(attr.slug, term.slug);
                                        return (
                                            <button
                                                key={term.slug}
                                                type="button"
                                                disabled={!available && !selected}
                                                onClick={() => setSelectedAttrs((prev) => ({ ...prev, [attr.slug]: term.slug }))}
                                                style={{
                                                    minWidth: 52,
                                                    minHeight: 44,
                                                    padding: '0 14px',
                                                    border: selected ? '2px solid var(--sf-ink)' : '1px solid var(--sf-hairline)',
                                                    background: selected ? 'var(--sf-ink)' : 'var(--sf-surface)',
                                                    color: selected ? '#fff' : available ? 'var(--sf-ink)' : '#A69F96',
                                                    textDecoration: available ? 'none' : 'line-through',
                                                    cursor: available ? 'pointer' : 'not-allowed',
                                                    display: 'inline-flex',
                                                    alignItems: 'center',
                                                    gap: 6,
                                                }}
                                            >
                                                {attr.type === 'color' && term.swatch_value && (
                                                    <span className="sf-swatch" style={{ backgroundColor: term.swatch_value }} />
                                                )}
                                                {term.name}
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        ))}

                        {showSizeGuide && product.size_guide?.length > 0 && (
                            <div style={{ background: 'var(--sf-surface)', border: '1px solid var(--sf-hairline)', padding: 14, marginBottom: 18 }}>
                                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
                                    <thead>
                                        <tr style={{ borderBottom: '1px solid var(--sf-hairline)' }}>
                                            <th style={{ textAlign: 'left', padding: 6 }}>Size</th>
                                            <th style={{ textAlign: 'left', padding: 6 }}>Chest (in)</th>
                                            <th style={{ textAlign: 'left', padding: 6 }}>Length (in)</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {product.size_guide.map((row) => (
                                            <tr key={row.size} style={{ borderBottom: '1px solid var(--sf-hairline)' }}>
                                                <td style={{ padding: 6 }}>{row.size}</td>
                                                <td style={{ padding: 6 }}>{row.chest_in}"</td>
                                                <td style={{ padding: 6 }}>{row.length_in}"</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}

                        <div style={{ fontSize: 13, marginBottom: 16, color: canBuy ? '#007017' : 'var(--sf-muted)' }}>
                            {isVariable && !matchedVariant
                                ? 'Please select all options to check availability.'
                                : matchedVariant
                                    ? (matchedVariant.in_stock ? `In stock (${matchedVariant.stock_quantity} available) · SKU: ${matchedVariant.sku}` : 'Out of stock')
                                    : (product.in_stock ? 'In stock & ready to ship' : 'Out of stock')}
                        </div>

                        <div style={{ display: 'flex', gap: 10, marginBottom: 12 }}>
                            <input
                                type="number"
                                min="1"
                                max="20"
                                value={quantity}
                                onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value, 10) || 1))}
                                className="sf-input"
                                style={{ width: 84 }}
                                aria-label="Quantity"
                            />
                            <button type="button" className="sf-btn" style={{ flex: 1 }} disabled={!canBuy} onClick={() => submitBag(false)}>
                                Add to Bag
                            </button>
                        </div>

                        <button
                            type="button"
                            className="sf-btn sf-btn-accent"
                            style={{ width: '100%', marginBottom: 24 }}
                            disabled={!canBuy}
                            onClick={() => submitBag(true)}
                        >
                            Buy Now (Express Checkout)
                        </button>

                        <div style={{ borderTop: '1px solid var(--sf-hairline)', paddingTop: 16, fontSize: 13, display: 'flex', flexDirection: 'column', gap: 8 }}>
                            <div><strong>Delivery estimate:</strong> Dhaka City 1–2 days (৳80) · Suburbs 2–3 days (৳110) · Outside Dhaka 3–5 days (৳140)</div>
                            {product.fabric && <div><strong>Fabric:</strong> {product.fabric}</div>}
                            {product.fit && <div><strong>Fit:</strong> {product.fit}</div>}
                            {product.care && <div><strong>Care:</strong> {product.care}</div>}
                            <div><strong>Exchange:</strong> 7-day easy size exchange for unworn items.</div>
                        </div>

                        {product.description && (
                            <div style={{ borderTop: '1px solid var(--sf-hairline)', marginTop: 20, paddingTop: 16, fontSize: 14, color: 'var(--sf-muted)' }}>
                                <p style={{ margin: 0 }}>{product.description}</p>
                            </div>
                        )}
                    </div>
                </div>

                {related.length > 0 && (
                    <section className="sf-section" style={{ marginTop: 32 }}>
                        <div className="sf-section-head">
                            <h2 className="sf-h2">You May Also Like</h2>
                        </div>
                        <div className="sf-grid">
                            {related.map((p) => (
                                <ProductCard key={p.id} product={p} />
                            ))}
                        </div>
                    </section>
                )}
            </div>
        </StorefrontLayout>
    );
}
