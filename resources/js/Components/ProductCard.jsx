import React, { useEffect, useMemo, useState } from 'react';
import { Link, router } from '@inertiajs/react';
import { X } from 'lucide-react';

function QuickViewModal({ product, onClose }) {
    const isVariable = product.type === 'variable' && (product.variants?.length ?? 0) > 0;
    const attributes = product.attributes || [];

    const [selectedAttrs, setSelectedAttrs] = useState({});
    const [quantity, setQuantity] = useState(1);

    useEffect(() => {
        const onKey = (e) => { if (e.key === 'Escape') onClose(); };
        document.addEventListener('keydown', onKey);
        return () => document.removeEventListener('keydown', onKey);
    }, [onClose]);

    const matchedVariant = useMemo(() => {
        if (!isVariable) return null;
        const exact = product.variants.find((v) =>
            attributes.every((attr) => selectedAttrs[attr.slug] && v.attributes?.[attr.slug] === selectedAttrs[attr.slug]),
        );
        if (exact) return exact;
        const allChosen = attributes.every((attr) => Boolean(selectedAttrs[attr.slug]));
        if (allChosen) {
            return product.variants.find((v) => {
                const isAnyLabel = /\bany\b/i.test(v.title || '');
                const partialMatch = Object.entries(v.attributes || {}).every(([k, val]) => !val || selectedAttrs[k] === val);
                return (isAnyLabel || Object.keys(v.attributes || {}).length === 0) && partialMatch;
            }) || null;
        }
        return null;
    }, [isVariable, product.variants, attributes, selectedAttrs]);

    const activeVariantImage = useMemo(() => {
        if (matchedVariant?.image_url) return matchedVariant.image_url;
        const pickedColor = Object.entries(selectedAttrs)[0];
        if (pickedColor) {
            const m = product.variants?.find((v) => v.attributes?.[pickedColor[0]] === pickedColor[1] && v.image_url);
            if (m?.image_url) return m.image_url;
        }
        return product.image_url;
    }, [matchedVariant, selectedAttrs, product.variants, product.image_url]);

    const displayPrice = matchedVariant ? matchedVariant.price_formatted : product.price_formatted;
    const displayRegular = matchedVariant ? matchedVariant.regular_price_formatted : product.regular_price_formatted;
    const displayOnSale = matchedVariant ? matchedVariant.on_sale : product.on_sale;
    const canBuy = isVariable ? Boolean(matchedVariant && matchedVariant.in_stock) : product.in_stock;

    const isTermAvailable = (attrSlug, termSlug) =>
        product.variants.some((v) => {
            if (!v.in_stock) return false;
            if (v.attributes?.[attrSlug] !== termSlug) return false;
            return Object.entries(selectedAttrs).every(([k, val]) => {
                if (k === attrSlug || !val) return true;
                return v.attributes?.[k] === val;
            });
        });

    const addToCart = () => {
        if (isVariable && !matchedVariant) return;
        router.post('/cart/add', {
            product_id: product.id,
            variant_id: matchedVariant?.id || null,
            quantity,
            buy_now: false,
        }, {
            preserveScroll: true,
            onSuccess: onClose,
        });
    };

    const buttonLabel = !isVariable
        ? (product.in_stock ? `ADD TO CART - ${displayPrice}` : 'SOLD OUT')
        : (!matchedVariant
            ? 'SELECT OPTIONS'
            : (matchedVariant.in_stock ? `ADD TO CART - ${displayPrice}` : 'SOLD OUT'));

    return (
        <div
            role="dialog"
            aria-modal="true"
            aria-label={`Quick view: ${product.title}`}
            onClick={(e) => {
                e.stopPropagation();
                onClose();
            }}
            style={{
                position: 'fixed',
                inset: 0,
                background: 'rgba(15, 23, 42, 0.56)',
                zIndex: 95,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: 16,
            }}
        >
            <div
                onClick={(e) => e.stopPropagation()}
                style={{
                    width: '100%',
                    maxWidth: 440,
                    background: '#FFFFFF',
                    color: '#111827',
                    padding: '24px 24px 26px',
                    position: 'relative',
                    boxShadow: '0 22px 54px rgba(0, 0, 0, 0.28)',
                    textAlign: 'left',
                }}
            >
                <button
                    type="button"
                    onClick={onClose}
                    aria-label="Close quick view"
                    style={{
                        position: 'absolute',
                        top: 14,
                        right: 14,
                        border: 0,
                        background: 'transparent',
                        color: '#1F2937',
                        cursor: 'pointer',
                        padding: 4,
                        display: 'inline-flex',
                    }}
                >
                    <X size={20} />
                </button>

                {/* Top Product Summary Row */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 18, paddingRight: 24 }}>
                    <Link
                        href={`/products/${product.slug}`}
                        style={{
                            width: 78,
                            height: 92,
                            flexShrink: 0,
                            background: '#F3F4F6',
                            overflow: 'hidden',
                            display: 'block',
                        }}
                    >
                        {activeVariantImage && (
                            <img
                                src={activeVariantImage}
                                alt={product.title}
                                style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top center', display: 'block' }}
                            />
                        )}
                    </Link>
                    <div style={{ minWidth: 0 }}>
                        <Link
                            href={`/products/${product.slug}`}
                            style={{
                                fontSize: 15,
                                fontWeight: 500,
                                textTransform: 'uppercase',
                                letterSpacing: '0.02em',
                                color: '#111827',
                                lineHeight: 1.35,
                                display: 'block',
                                marginBottom: 5,
                            }}
                        >
                            {product.title}
                        </Link>
                        <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
                            <span style={{ fontSize: 18, fontWeight: 500, color: '#111827' }}>{displayPrice}</span>
                            {displayOnSale && (
                                <span style={{ fontSize: 13, color: '#9CA3AF', textDecoration: 'line-through' }}>{displayRegular}</span>
                            )}
                        </div>
                    </div>
                </div>

                {/* Variant Selectors */}
                {isVariable && attributes.map((attr) => {
                    const selectedName = attr.terms.find((t) => t.slug === selectedAttrs[attr.slug])?.name;
                    const isColor = attr.type === 'color';
                    return (
                        <div key={attr.slug} style={{ marginBottom: 16 }}>
                            <div style={{ fontSize: 13, color: '#374151', marginBottom: 9 }}>
                                {attr.name}: <span style={{ color: '#111827', fontWeight: 500 }}>{selectedName || 'Choose'}</span>
                            </div>

                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                                {attr.terms.map((term) => {
                                    const selected = selectedAttrs[attr.slug] === term.slug;
                                    const available = isTermAvailable(attr.slug, term.slug);
                                    const hasSwatch = isColor && Boolean(term.swatch_value);

                                    if (hasSwatch) {
                                        return (
                                            <button
                                                key={term.slug}
                                                type="button"
                                                disabled={!available && !selected}
                                                onClick={() => setSelectedAttrs((prev) => ({ ...prev, [attr.slug]: term.slug }))}
                                                title={`${term.name}${available ? '' : ' (Sold out)'}`}
                                                aria-label={`${attr.name}: ${term.name}`}
                                                style={{
                                                    width: 34,
                                                    height: 34,
                                                    padding: 3,
                                                    borderRadius: '50%',
                                                    border: selected ? '1.5px solid #0B1220' : '1px solid #D1D5DB',
                                                    background: '#FFFFFF',
                                                    cursor: available ? 'pointer' : 'not-allowed',
                                                    opacity: available ? 1 : 0.4,
                                                }}
                                            >
                                                <span style={{
                                                    width: '100%',
                                                    height: '100%',
                                                    borderRadius: '50%',
                                                    backgroundColor: term.swatch_value,
                                                    border: '1px solid rgba(0,0,0,0.08)',
                                                    display: 'block',
                                                }} />
                                            </button>
                                        );
                                    }

                                    return (
                                        <button
                                            key={term.slug}
                                            type="button"
                                            disabled={!available && !selected}
                                            onClick={() => setSelectedAttrs((prev) => ({ ...prev, [attr.slug]: term.slug }))}
                                            style={{
                                                minWidth: 46,
                                                height: 38,
                                                padding: '0 14px',
                                                border: selected ? '1px solid #0B1220' : '1px solid #E5E7EB',
                                                background: selected ? '#0B1220' : '#FFFFFF',
                                                color: selected ? '#FFFFFF' : available ? '#111827' : '#9CA3AF',
                                                textDecoration: available ? 'none' : 'line-through',
                                                fontSize: 12.5,
                                                fontWeight: selected ? 600 : 400,
                                                cursor: available ? 'pointer' : 'not-allowed',
                                            }}
                                        >
                                            {term.name}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    );
                })}

                {/* Quantity */}
                <div style={{ marginBottom: 20 }}>
                    <div style={{ fontSize: 13, fontWeight: 600, color: '#111827', marginBottom: 8 }}>Quantity</div>
                    <div style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        background: '#F3F4F6',
                        height: 44,
                    }}>
                        <button
                            type="button"
                            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                            aria-label="Decrease quantity"
                            style={{ width: 40, height: '100%', border: 0, background: 'transparent', cursor: 'pointer', fontSize: 18, color: '#111827' }}
                        >
                            −
                        </button>
                        <span style={{ width: 38, textAlign: 'center', fontSize: 14, fontWeight: 500 }}>{quantity}</span>
                        <button
                            type="button"
                            onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                            aria-label="Increase quantity"
                            style={{ width: 40, height: '100%', border: 0, background: 'transparent', cursor: 'pointer', fontSize: 18, color: '#111827' }}
                        >
                            +
                        </button>
                    </div>
                </div>

                {/* Primary ADD TO CART Button */}
                <button
                    type="button"
                    disabled={!canBuy}
                    onClick={addToCart}
                    style={{
                        width: '100%',
                        height: 46,
                        border: 0,
                        background: canBuy ? '#0B1220' : '#9CA3AF',
                        color: '#FFFFFF',
                        fontSize: 12,
                        fontWeight: 700,
                        letterSpacing: '0.08em',
                        textTransform: 'uppercase',
                        cursor: canBuy ? 'pointer' : 'not-allowed',
                    }}
                >
                    {buttonLabel}
                </button>
            </div>
        </div>
    );
}

export default function ProductCard({ product }) {
    const [quickOpen, setQuickOpen] = useState(false);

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

                <button
                    type="button"
                    className="sf-card-quick"
                    onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        setQuickOpen(true);
                    }}
                >
                    Quick View
                </button>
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

            {quickOpen && (
                <QuickViewModal product={product} onClose={() => setQuickOpen(false)} />
            )}
        </article>
    );
}
