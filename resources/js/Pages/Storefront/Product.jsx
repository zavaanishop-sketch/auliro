import React, { useMemo, useState } from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { ChevronDown, ChevronLeft, ChevronRight, MessageCircle, PhoneCall, RefreshCw, ShieldCheck, ShoppingBag, Truck, Wallet } from 'lucide-react';
import StorefrontLayout from '../../Layouts/StorefrontLayout';
import ProductCard from '../../Components/ProductCard';

export default function Product({ product, related = [] }) {
    const { store } = usePage().props;
    const gallery = product.gallery?.length > 0
        ? product.gallery
        : (product.image_url ? [{ url: product.image_url, alt: product.title }] : []);

    const [selectedAttrs, setSelectedAttrs] = useState({});
    const [activeImgIdx, setActiveImgIdx] = useState(0);
    const [quantity, setQuantity] = useState(1);
    const [showSizeGuide, setShowSizeGuide] = useState(false);
    const [openAcc, setOpenAcc] = useState('details');

    const isVariable = product.type === 'variable' && product.variants?.length > 0;

    const matchedVariant = useMemo(() => {
        if (!isVariable) return null;
        // 1. Exact attribute match first
        const exact = product.variants.find((v) =>
            product.attributes.every((attr) => selectedAttrs[attr.slug] && v.attributes?.[attr.slug] === selectedAttrs[attr.slug])
        );
        if (exact) return exact;
        // 2. WooCommerce-style wildcard "Any" fallback (only when all shown attributes are chosen)
        const allChosen = product.attributes.every((attr) => Boolean(selectedAttrs[attr.slug]));
        if (allChosen) {
            return product.variants.find((v) => {
                const isAnyLabel = /\bany\b/i.test(v.title || '');
                const partialMatch = Object.entries(v.attributes || {}).every(([k, val]) => !val || selectedAttrs[k] === val);
                return (isAnyLabel || Object.keys(v.attributes || {}).length === 0) && partialMatch;
            }) || null;
        }
        return null;
    }, [isVariable, product.variants, product.attributes, selectedAttrs]);

    const handleSelectAttr = (attrSlug, termSlug) => {
        const nextAttrs = { ...selectedAttrs, [attrSlug]: termSlug };
        setSelectedAttrs(nextAttrs);

        // Auto-switch gallery photo if the chosen variant has its own image
        const match = product.variants.find((v) => v.attributes?.[attrSlug] === termSlug && v.image_url);
        if (match?.image_url) {
            const idx = gallery.findIndex((g) => g.url === match.image_url);
            if (idx >= 0) setActiveImgIdx(idx);
        }
    };

    const displayPrice = matchedVariant ? matchedVariant.price_formatted : product.price_formatted;
    const displayRegular = matchedVariant ? matchedVariant.regular_price_formatted : product.regular_price_formatted;
    const displayOnSale = matchedVariant ? matchedVariant.on_sale : product.on_sale;
    const savingsText = matchedVariant
        ? (matchedVariant.on_sale && matchedVariant.regular_price_minor > matchedVariant.price_minor
            ? `Save ৳${Math.round((matchedVariant.regular_price_minor - matchedVariant.price_minor) / 100).toLocaleString('en-IN')}`
            : null)
        : (product.savings_formatted ? `Save ${product.savings_formatted}` : null);

    const activeImage = gallery[activeImgIdx]?.url || matchedVariant?.image_url || product.image_url;
    const canBuy = isVariable ? Boolean(matchedVariant && matchedVariant.in_stock) : product.in_stock;

    const submitBag = (buyNow = false) => {
        if (isVariable && !matchedVariant) return;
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

    const rawPhone = store?.phone || '+8801700000000';
    const whatsappPhone = rawPhone.replace(/[^\d]/g, '');
    const callPhone = rawPhone.replace(/[^\d+]/g, '');
    const waText = encodeURIComponent(`Assalamu Alaikum! I would like to order: ${product.title}${matchedVariant ? ` (${matchedVariant.title})` : ''} - ${displayPrice}`);

    const prevImg = () => setActiveImgIdx((i) => (i - 1 + gallery.length) % gallery.length);
    const nextImg = () => setActiveImgIdx((i) => (i + 1) % gallery.length);

    return (
        <StorefrontLayout>
            <Head title={`${product.title} — Auliro`} />

            <div className="sf-container" style={{ paddingTop: 28, paddingBottom: 88 }}>
                <div style={{ fontSize: 11, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--sf-muted)', marginBottom: 20 }}>
                    <Link href="/">Home</Link> /{' '}
                    {product.categories?.[0] && (
                        <>
                            <Link href={`/collections/${product.categories[0].slug}`}>{product.categories[0].name}</Link> /{' '}
                        </>
                    )}
                    <span style={{ color: 'var(--sf-ink)' }}>{product.title}</span>
                </div>

                <div className="sf-pdp-wrap">
                    {/* Left: Vertical Thumbnail Rail + Main Gallery */}
                    <div className="sf-pdp-gallery">
                        {gallery.length > 1 && (
                            <div className="sf-pdp-thumbs" aria-label="Product gallery thumbnails">
                                {gallery.map((img, idx) => (
                                    <button
                                        key={img.url}
                                        type="button"
                                        className={`sf-pdp-thumb ${idx === activeImgIdx ? 'active' : ''}`}
                                        onClick={() => setActiveImgIdx(idx)}
                                        aria-label={`View image ${idx + 1}`}
                                    >
                                        <img src={img.url} alt={img.alt || product.title} loading="lazy" />
                                    </button>
                                ))}
                            </div>
                        )}

                        <div className="sf-pdp-main-img">
                            {activeImage && (
                                <img src={activeImage} alt={product.title} loading="eager" />
                            )}
                            {displayOnSale && savingsText && (
                                <span className="sf-badge">{savingsText}</span>
                            )}
                            {gallery.length > 1 && (
                                <>
                                    <button
                                        type="button"
                                        onClick={prevImg}
                                        aria-label="Previous image"
                                        style={{
                                            position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)',
                                            width: 38, height: 38, borderRadius: '50%', border: '1px solid rgba(27,23,21,0.14)',
                                            background: 'rgba(252,251,248,0.9)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
                                        }}
                                    >
                                        <ChevronLeft size={18} />
                                    </button>
                                    <button
                                        type="button"
                                        onClick={nextImg}
                                        aria-label="Next image"
                                        style={{
                                            position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)',
                                            width: 38, height: 38, borderRadius: '50%', border: '1px solid rgba(27,23,21,0.14)',
                                            background: 'rgba(252,251,248,0.9)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
                                        }}
                                    >
                                        <ChevronRight size={18} />
                                    </button>
                                </>
                            )}
                        </div>
                    </div>

                    {/* Right: Luxury High-Conversion Order Panel */}
                    <div className="sf-pdp-panel">
                        <div className="sf-eyebrow">{product.brand?.name || 'Auliro Atelier'}</div>
                        <h1 className="sf-h1" style={{ fontSize: 'clamp(28px, 2.8vw, 38px)', marginBottom: 6 }}>{product.title}</h1>
                        <div className="sf-brass-rule-left" style={{ marginTop: 10, marginBottom: 10 }} />

                        {product.sku && (
                            <div style={{ fontSize: 11, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--sf-muted)' }}>
                                SKU: {matchedVariant?.sku || product.sku}
                            </div>
                        )}

                        <div className="sf-pdp-price-box">
                            <span className="sf-pdp-price-now">{displayPrice}</span>
                            {displayOnSale && <span className="sf-pdp-price-was">{displayRegular}</span>}
                            {displayOnSale && savingsText && <span className="sf-pdp-save-pill">{savingsText}</span>}
                        </div>

                        <div className={`sf-pdp-stock ${!canBuy && (!isVariable || matchedVariant) ? 'out' : ''}`}>
                            <span className="sf-pdp-stock-dot" />
                            {isVariable && !matchedVariant
                                ? 'Select your options to see exact stock'
                                : matchedVariant
                                    ? (matchedVariant.in_stock ? `In stock · Ready to dispatch (${matchedVariant.stock_quantity} available)` : 'Currently sold out')
                                    : (product.in_stock ? 'In stock · Ready to dispatch' : 'Currently sold out')}
                        </div>

                        {product.short_description && (
                            <div
                                style={{ fontSize: 13.5, color: 'var(--sf-muted)', marginTop: 0, marginBottom: 20, lineHeight: 1.65 }}
                                dangerouslySetInnerHTML={{ __html: product.short_description }}
                            />
                        )}

                        {/* Variant Selectors */}
                        {isVariable && product.attributes.map((attr) => (
                            <div key={attr.slug} style={{ marginBottom: 18 }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8, fontSize: 11.5, letterSpacing: '0.12em', textTransform: 'uppercase' }}>
                                    <span>
                                        <strong>{attr.name}:</strong>{' '}
                                        <span style={{ color: 'var(--sf-muted)' }}>
                                            {attr.terms.find((t) => t.slug === selectedAttrs[attr.slug])?.name || 'Choose'}
                                        </span>
                                    </span>
                                    {attr.slug.includes('size') && (
                                        <button
                                            type="button"
                                            onClick={() => setShowSizeGuide((v) => !v)}
                                            style={{ background: 'none', border: 0, borderBottom: '1px solid var(--sf-brass)', cursor: 'pointer', color: 'var(--sf-ink)', fontSize: 10.5, letterSpacing: '0.12em', textTransform: 'uppercase', padding: 0 }}
                                        >
                                            Size Guide
                                        </button>
                                    )}
                                </div>

                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                                    {attr.terms.map((term) => {
                                        const selected = selectedAttrs[attr.slug] === term.slug;
                                        const available = isTermAvailable(attr.slug, term.slug);
                                        const isColorSwatch = attr.type === 'color' && Boolean(term.swatch_value);

                                        if (isColorSwatch) {
                                            return (
                                                <button
                                                    key={term.slug}
                                                    type="button"
                                                    disabled={!available && !selected}
                                                    onClick={() => handleSelectAttr(attr.slug, term.slug)}
                                                    title={`${term.name}${available ? '' : ' (Sold out)'}`}
                                                    aria-label={`${attr.name}: ${term.name}`}
                                                    aria-pressed={selected}
                                                    style={{
                                                        width: 38,
                                                        height: 38,
                                                        padding: 3,
                                                        borderRadius: '50%',
                                                        border: selected ? '2px solid #0B201E' : '1px solid #d1d5db',
                                                        background: '#fff',
                                                        cursor: available ? 'pointer' : 'not-allowed',
                                                        display: 'inline-flex',
                                                        alignItems: 'center',
                                                        justifyContent: 'center',
                                                        position: 'relative',
                                                        opacity: available ? 1 : 0.45,
                                                        boxShadow: selected ? '0 0 0 1px rgba(11,32,30,0.18)' : 'none',
                                                    }}
                                                >
                                                    <span
                                                        style={{
                                                            width: '100%',
                                                            height: '100%',
                                                            borderRadius: '50%',
                                                            backgroundColor: term.swatch_value,
                                                            border: '1px solid rgba(0,0,0,0.14)',
                                                            display: 'block',
                                                        }}
                                                    />
                                                    {!available && (
                                                        <span
                                                            style={{
                                                                position: 'absolute',
                                                                width: 32,
                                                                height: 1.5,
                                                                background: '#991b1b',
                                                                transform: 'rotate(-45deg)',
                                                            }}
                                                        />
                                                    )}
                                                </button>
                                            );
                                        }

                                        return (
                                            <button
                                                key={term.slug}
                                                type="button"
                                                disabled={!available && !selected}
                                                onClick={() => handleSelectAttr(attr.slug, term.slug)}
                                                style={{
                                                    minWidth: 50,
                                                    minHeight: 42,
                                                    padding: '0 14px',
                                                    border: selected ? '1.5px solid var(--sf-obsidian)' : '1px solid var(--sf-hairline)',
                                                    background: selected ? 'var(--sf-obsidian)' : 'var(--sf-bg)',
                                                    color: selected ? '#FCF9F4' : available ? 'var(--sf-ink)' : '#B2AAA0',
                                                    textDecoration: available ? 'none' : 'line-through',
                                                    cursor: available ? 'pointer' : 'not-allowed',
                                                    fontSize: 12,
                                                    fontWeight: 500,
                                                    display: 'inline-flex',
                                                    alignItems: 'center',
                                                    gap: 6,
                                                }}
                                            >
                                                {term.name}
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        ))}

                        {showSizeGuide && (
                            <div style={{ background: 'var(--sf-bg)', border: '1px solid var(--sf-hairline)', padding: 14, marginBottom: 18, fontSize: 12.5 }}>
                                {product.size_guide?.length > 0 ? (
                                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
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
                                ) : (
                                    <div>Standard Bangladesh tailoring. Need exact measurements? Tap <strong>Order via WhatsApp</strong> below for stylist sizing help.</div>
                                )}
                            </div>
                        )}

                        {/* Quantity */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 8, marginBottom: 14 }}>
                            <span style={{ fontSize: 12, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--sf-muted)', fontWeight: 600 }}>Quantity</span>
                            <div className="sf-pdp-qty" aria-label="Quantity selector">
                                <button type="button" onClick={() => setQuantity((q) => Math.max(1, q - 1))} aria-label="Decrease quantity">−</button>
                                <span>{quantity}</span>
                                <button type="button" onClick={() => setQuantity((q) => Math.min(20, q + 1))} aria-label="Increase quantity">+</button>
                            </div>
                        </div>

                        {/* 2x2 Action Buttons Grid */}
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 14 }}>
                            <button
                                type="button"
                                disabled={!canBuy}
                                onClick={() => submitBag(false)}
                                style={{
                                    minHeight: 46,
                                    borderRadius: 6,
                                    border: 0,
                                    background: canBuy ? '#EB7F2E' : '#C9B9AD',
                                    color: '#fff',
                                    fontSize: 13.5,
                                    fontWeight: 700,
                                    letterSpacing: '0.03em',
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    gap: 7,
                                    cursor: canBuy ? 'pointer' : 'not-allowed',
                                }}
                            >
                                <ShoppingBag size={16} />
                                ADD TO CART
                            </button>

                            <button
                                type="button"
                                disabled={!canBuy}
                                onClick={() => submitBag(true)}
                                style={{
                                    minHeight: 46,
                                    borderRadius: 6,
                                    border: 0,
                                    background: canBuy ? '#0B201E' : '#6A7574',
                                    color: '#fff',
                                    fontSize: 13.5,
                                    fontWeight: 700,
                                    letterSpacing: '0.03em',
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    cursor: canBuy ? 'pointer' : 'not-allowed',
                                }}
                            >
                                BUY NOW
                            </button>

                            <a
                                href={`https://wa.me/${whatsappPhone}?text=${waText}`}
                                target="_blank"
                                rel="noreferrer"
                                style={{
                                    minHeight: 46,
                                    borderRadius: 6,
                                    background: '#2AA85A',
                                    color: '#fff',
                                    fontSize: 13.5,
                                    fontWeight: 600,
                                    textDecoration: 'none',
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    gap: 7,
                                }}
                            >
                                <MessageCircle size={16} />
                                Order On WhatsApp
                            </a>

                            <a
                                href={`tel:${callPhone}`}
                                style={{
                                    minHeight: 46,
                                    borderRadius: 6,
                                    background: '#1E408A',
                                    color: '#fff',
                                    fontSize: 13.5,
                                    fontWeight: 600,
                                    textDecoration: 'none',
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    gap: 7,
                                }}
                            >
                                <PhoneCall size={16} />
                                Call For Order
                            </a>
                        </div>

                        {/* Brand Badge */}
                        {product.brand && (
                            <Link
                                href={`/brand/${product.brand.slug}`}
                                style={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: 10,
                                    padding: '8px 14px',
                                    border: '1px solid #d5d9df',
                                    borderRadius: 5,
                                    background: '#fff',
                                    color: '#1f2937',
                                    textDecoration: 'none',
                                    fontSize: 13.5,
                                    marginBottom: 16,
                                }}
                            >
                                <span style={{ color: '#374151', fontWeight: 500 }}>Brand:</span>
                                {product.brand.logo_url ? (
                                    <img
                                        src={product.brand.logo_url}
                                        alt={product.brand.name}
                                        style={{ maxHeight: 30, maxWidth: 120, objectFit: 'contain', display: 'block' }}
                                    />
                                ) : (
                                    <strong style={{ color: '#111827' }}>{product.brand.name}</strong>
                                )}
                            </Link>
                        )}

                        {/* Trust & Delivery Strip */}
                        <div className="sf-pdp-trust">
                            <div className="sf-pdp-trust-item"><Truck size={16} /><span>Dhaka 1–2 Days (৳80)</span></div>
                            <div className="sf-pdp-trust-item"><Wallet size={16} /><span>Cash on Delivery</span></div>
                            <div className="sf-pdp-trust-item"><RefreshCw size={16} /><span>7-Day Size Exchange</span></div>
                            <div className="sf-pdp-trust-item"><ShieldCheck size={16} /><span>Quality Inspected</span></div>
                        </div>

                        {/* Accordions */}
                        <div className="sf-pdp-accordion">
                            <div className="sf-pdp-acc-item">
                                <button type="button" className="sf-pdp-acc-btn" onClick={() => setOpenAcc(openAcc === 'details' ? '' : 'details')}>
                                    <span>Details & Fabric</span>
                                    <ChevronDown size={15} style={{ transform: openAcc === 'details' ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }} />
                                </button>
                                {openAcc === 'details' && (
                                    <div className="sf-pdp-acc-body">
                                        {product.description ? (
                                            <div dangerouslySetInnerHTML={{ __html: product.description }} />
                                        ) : (
                                            'Crafted in small batches by Auliro Studio with breathable, comfortable fabrics suited for Bangladesh weather.'
                                        )}
                                        {product.fabric && <div style={{ marginTop: 8 }}><strong>Fabric:</strong> {product.fabric}</div>}
                                        {product.fit && <div><strong>Fit:</strong> {product.fit}</div>}
                                        {product.care && <div><strong>Care:</strong> {product.care}</div>}
                                        {product.custom_attributes?.length > 0 && (
                                            <div style={{ marginTop: 10, paddingTop: 10, borderTop: '1px solid var(--sf-hairline)', display: 'flex', flexDirection: 'column', gap: 4 }}>
                                                {product.custom_attributes.map((ca, idx) => (
                                                    <div key={idx}>
                                                        <strong>{ca.name}:</strong> {String(ca.values || '').split('|').map((v) => v.trim()).filter(Boolean).join(', ')}
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                            <div className="sf-pdp-acc-item">
                                <button type="button" className="sf-pdp-acc-btn" onClick={() => setOpenAcc(openAcc === 'delivery' ? '' : 'delivery')}>
                                    <span>Delivery & Exchange</span>
                                    <ChevronDown size={15} style={{ transform: openAcc === 'delivery' ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }} />
                                </button>
                                {openAcc === 'delivery' && (
                                    <div className="sf-pdp-acc-body">
                                        <div><strong>Dhaka City:</strong> ৳80 (1–2 working days)</div>
                                        <div><strong>Dhaka Suburbs:</strong> ৳110 (2–3 working days)</div>
                                        <div><strong>Outside Dhaka:</strong> ৳140 (3–5 working days)</div>
                                        <div style={{ marginTop: 6 }}>Unworn items with original tags qualify for easy size exchange within 7 days of delivery.</div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Related Products */}
                {related.length > 0 && (
                    <section className="sf-section" style={{ paddingBottom: 0 }}>
                        <div className="sf-section-head">
                            <div>
                                <div className="sf-eyebrow">Complete the Look</div>
                                <h2 className="sf-h2">You May Also <em>Like</em></h2>
                            </div>
                            <Link href="/shop" className="sf-view-all">Shop All</Link>
                        </div>
                        <div className="sf-grid">
                            {related.map((p) => (
                                <ProductCard key={p.id} product={p} />
                            ))}
                        </div>
                    </section>
                )}
            </div>

            {/* Mobile Sticky Buy Bar */}
            <div className="sf-pdp-sticky-mobile">
                <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 11, color: 'var(--sf-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {product.title}
                    </div>
                    <div style={{ fontWeight: 700, fontSize: 15, color: 'var(--sf-obsidian)' }}>{displayPrice}</div>
                </div>
                <button
                    type="button"
                    className="sf-btn sf-btn-accent"
                    style={{ minHeight: 42, padding: '0 20px' }}
                    disabled={!canBuy}
                    onClick={() => submitBag(true)}
                >
                    Order Now
                </button>
            </div>
        </StorefrontLayout>
    );
}
