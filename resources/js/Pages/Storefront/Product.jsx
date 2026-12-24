import React, { useEffect, useMemo, useState } from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { ChevronLeft, ChevronRight, MessageCircle, PhoneCall, RefreshCw, Ruler, Truck, X } from 'lucide-react';
import StorefrontLayout from '../../Layouts/StorefrontLayout';
import ProductCard from '../../Components/ProductCard';

const DEFAULT_SIZE_GUIDE = [
    { size: 'M', chest: 42.5, length: 27.6, sleeve: 23.6, shoulder: 16.5, armhole: 8.7 },
    { size: 'L', chest: 44.1, length: 28.3, sleeve: 24.0, shoulder: 17.3, armhole: 9.1 },
    { size: 'XL', chest: 45.7, length: 29.1, sleeve: 24.4, shoulder: 18.1, armhole: 9.4 },
    { size: '2XL', chest: 47.2, length: 29.9, sleeve: 24.8, shoulder: 18.9, armhole: 9.8 },
];

function SizeGuideModal({ open, onClose, product, storeName, whatsappPhone }) {
    const [unit, setUnit] = useState('in');

    useEffect(() => {
        if (!open) return;
        const onKey = (e) => { if (e.key === 'Escape') onClose(); };
        document.addEventListener('keydown', onKey);
        return () => document.removeEventListener('keydown', onKey);
    }, [open, onClose]);

    if (!open) return null;

    const customRows = Array.isArray(product.size_guide) && product.size_guide.length > 0
        ? product.size_guide.map((r) => ({
            size: r.size,
            chest: Number(r.chest_in ?? r.chest ?? 0),
            length: Number(r.length_in ?? r.length ?? 0),
            sleeve: r.sleeve_in ?? r.sleeve ?? null,
            shoulder: r.shoulder_in ?? r.shoulder ?? null,
            armhole: r.armhole_in ?? r.armhole ?? null,
        }))
        : DEFAULT_SIZE_GUIDE;

    const hasFullCols = customRows.some((r) => r.sleeve !== null || r.shoulder !== null || r.armhole !== null);
    const fmt = (val) => {
        if (val === null || val === undefined || Number.isNaN(Number(val))) return '—';
        const n = unit === 'cm' ? Number(val) * 2.54 : Number(val);
        return n.toFixed(1);
    };
    const waHelpUrl = `https://wa.me/${whatsappPhone}?text=${encodeURIComponent(`Assalamu Alaikum! I need size help for: ${product.title}`)}`;

    return (
        <div
            role="dialog"
            aria-modal="true"
            aria-label="Size Guide"
            onClick={onClose}
            style={{
                position: 'fixed',
                inset: 0,
                background: 'rgba(15, 23, 42, 0.56)',
                zIndex: 90,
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
                    maxWidth: 740,
                    maxHeight: '92vh',
                    overflowY: 'auto',
                    background: '#FFFFFF',
                    borderRadius: 10,
                    boxShadow: '0 24px 60px rgba(0, 0, 0, 0.25)',
                    color: '#111827',
                }}
            >
                {/* Modal Top Bar */}
                <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '16px 22px',
                    borderBottom: '1px solid #F1F5F9',
                }}>
                    <h2 style={{ margin: 0, fontSize: 19, fontWeight: 500, color: '#111827' }}>Size Guide</h2>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close size guide"
                        style={{
                            border: 0,
                            background: 'transparent',
                            color: '#374151',
                            cursor: 'pointer',
                            padding: 4,
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                        }}
                    >
                        <X size={20} />
                    </button>
                </div>

                {/* Inner Sheet */}
                <div style={{ padding: '20px 26px 24px' }}>
                    {/* Product Title + Store Badge */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16, marginBottom: 14, flexWrap: 'wrap' }}>
                        <div>
                            <div style={{ fontSize: 17, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.02em', color: '#111827' }}>
                                {product.title}
                            </div>
                            <div style={{ fontSize: 12.5, color: '#6B7280', marginTop: 2, display: 'flex', alignItems: 'center', gap: 10 }}>
                                <span>Size Guide · Measurements in {unit === 'in' ? 'inches' : 'cm'}</span>
                                <span style={{ display: 'inline-flex', border: '1px solid #D1D5DB', borderRadius: 3, overflow: 'hidden' }}>
                                    {['in', 'cm'].map((u) => (
                                        <button
                                            key={u}
                                            type="button"
                                            onClick={() => setUnit(u)}
                                            style={{
                                                border: 0,
                                                padding: '1px 7px',
                                                fontSize: 11,
                                                fontWeight: 600,
                                                cursor: 'pointer',
                                                background: unit === u ? '#0F172A' : '#FFFFFF',
                                                color: unit === u ? '#FFFFFF' : '#4B5563',
                                            }}
                                        >
                                            {u}
                                        </button>
                                    ))}
                                </span>
                            </div>
                        </div>
                        <div style={{
                            border: '1.5px solid #111827',
                            padding: '5px 10px',
                            fontFamily: 'var(--sf-font-brand)',
                            fontSize: 13,
                            fontWeight: 600,
                            letterSpacing: '0.18em',
                            color: '#111827',
                        }}>
                            {storeName || 'AULIRO'}
                        </div>
                    </div>

                    {/* Clean Original Flat-Lay Garment Measurement Diagram */}
                    <div style={{ display: 'flex', justifyContent: 'center', margin: '6px 0 18px' }}>
                        <svg viewBox="0 0 560 270" style={{ width: '100%', maxWidth: 500, height: 'auto', display: 'block' }} aria-label="Garment measurement diagram">
                            {/* Garment Outline */}
                            <path
                                d="M242 42 L262 32 L298 32 L318 42 L352 62 L392 222 L366 229 L338 118 L338 242 L222 242 L222 118 L194 229 L168 222 L208 62 Z"
                                fill="#F8FAFC"
                                stroke="#334155"
                                strokeWidth="1.5"
                            />
                            {/* Collar */}
                            <path d="M250 38 Q280 56 310 38 L302 68 Q280 82 258 68 Z" fill="#E2E8F0" stroke="#334155" strokeWidth="1.2" />
                            {/* Center Line */}
                            <line x1="280" y1="68" x2="280" y2="242" stroke="#64748B" strokeWidth="1.1" />
                            {/* Cuffs & Hem */}
                            <line x1="170" y1="212" x2="196" y2="219" stroke="#475569" strokeWidth="1.1" />
                            <line x1="364" y1="219" x2="390" y2="212" stroke="#475569" strokeWidth="1.1" />
                            <line x1="222" y1="228" x2="338" y2="228" stroke="#475569" strokeWidth="1.1" />
                            {/* Side Pockets */}
                            <line x1="236" y1="168" x2="236" y2="206" stroke="#64748B" strokeWidth="1" />
                            <line x1="324" y1="168" x2="324" y2="206" stroke="#64748B" strokeWidth="1" />

                            {/* Shoulder to Shoulder */}
                            <line x1="208" y1="20" x2="352" y2="20" stroke="#0F172A" strokeWidth="1.1" strokeDasharray="3 2" />
                            <line x1="208" y1="14" x2="208" y2="62" stroke="#94A3B8" strokeWidth="0.9" strokeDasharray="2 2" />
                            <line x1="352" y1="14" x2="352" y2="62" stroke="#94A3B8" strokeWidth="0.9" strokeDasharray="2 2" />
                            <text x="280" y="13" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0F172A">Shoulder to shoulder</text>

                            {/* Full Chest */}
                            <line x1="222" y1="124" x2="338" y2="124" stroke="#0F172A" strokeWidth="1.1" strokeDasharray="3 2" />
                            <rect x="251" y="110" width="58" height="13" fill="#FFFFFF" opacity="0.92" />
                            <text x="280" y="120" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#0F172A">Full chest</text>

                            {/* Front Length (HPS) */}
                            <line x1="258" y1="36" x2="258" y2="242" stroke="#0F172A" strokeWidth="1.1" strokeDasharray="3 2" />
                            <text x="252" y="176" textAnchor="middle" fontSize="10" fontWeight="600" fill="#0F172A" transform="rotate(-90 252 176)">Front length (HPS)</text>

                            {/* Armhole */}
                            <line x1="158" y1="84" x2="220" y2="96" stroke="#334155" strokeWidth="1" />
                            <text x="152" y="88" textAnchor="end" fontSize="11" fontWeight="600" fill="#0F172A">Armhole</text>

                            {/* Sleeve Length */}
                            <path d="M358 66 Q388 138 400 220" fill="none" stroke="#0F172A" strokeWidth="1.1" strokeDasharray="3 2" />
                            <line x1="382" y1="112" x2="412" y2="86" stroke="#334155" strokeWidth="1" />
                            <text x="417" y="88" textAnchor="start" fontSize="11" fontWeight="600" fill="#0F172A">Sleeve length</text>
                        </svg>
                    </div>

                    {/* Measurement Table */}
                    <div style={{ overflowX: 'auto' }}>
                        <table style={{ width: '100%', borderCollapse: 'separate', borderSpacing: '3px 3px', fontSize: 13.5, textAlign: 'center' }}>
                            <thead>
                                <tr>
                                    <th style={{ background: '#FAD58D', color: '#111827', padding: '8px 6px', fontSize: 10.5, fontWeight: 700, letterSpacing: '0.04em' }}>SIZE</th>
                                    <th style={{ background: '#FAD58D', color: '#111827', padding: '8px 6px', fontSize: 10.5, fontWeight: 700, letterSpacing: '0.04em' }}>FULL<br />CHEST</th>
                                    <th style={{ background: '#FAD58D', color: '#111827', padding: '8px 6px', fontSize: 10.5, fontWeight: 700, letterSpacing: '0.04em' }}>FRONT<br />LENGTH</th>
                                    {hasFullCols && (
                                        <>
                                            <th style={{ background: '#FAD58D', color: '#111827', padding: '8px 6px', fontSize: 10.5, fontWeight: 700, letterSpacing: '0.04em' }}>SLEEVE<br />LENGTH</th>
                                            <th style={{ background: '#FAD58D', color: '#111827', padding: '8px 6px', fontSize: 10.5, fontWeight: 700, letterSpacing: '0.04em' }}>SHOULDER<br />TO SHOULDER</th>
                                            <th style={{ background: '#FAD58D', color: '#111827', padding: '8px 6px', fontSize: 10.5, fontWeight: 700, letterSpacing: '0.04em' }}>ARMHOLE</th>
                                        </>
                                    )}
                                </tr>
                            </thead>
                            <tbody>
                                {customRows.map((row, idx) => {
                                    const bg = idx % 2 === 0 ? '#FFFFFF' : '#EBEBEB';
                                    return (
                                        <tr key={row.size}>
                                            <td style={{ background: bg, padding: '8px 6px', fontWeight: 700, color: '#111827' }}>{row.size}</td>
                                            <td style={{ background: bg, padding: '8px 6px', color: '#1F2937' }}>{fmt(row.chest)}</td>
                                            <td style={{ background: bg, padding: '8px 6px', color: '#1F2937' }}>{fmt(row.length)}</td>
                                            {hasFullCols && (
                                                <>
                                                    <td style={{ background: bg, padding: '8px 6px', color: '#1F2937' }}>{fmt(row.sleeve)}</td>
                                                    <td style={{ background: bg, padding: '8px 6px', color: '#1F2937' }}>{fmt(row.shoulder)}</td>
                                                    <td style={{ background: bg, padding: '8px 6px', color: '#1F2937' }}>{fmt(row.armhole)}</td>
                                                </>
                                            )}
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>

                    {/* Notes */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: 16, flexWrap: 'wrap', marginTop: 10, fontSize: 11, color: '#4B5563', lineHeight: 1.45 }}>
                        <div>
                            <div>Full chest is twice the flat width from armpit to armpit.</div>
                            <div>Measure front length from the high point of the shoulder (HPS) to the hem.</div>
                            <div>Measure the sleeve from the shoulder seam to the cuff.</div>
                            <div style={{ fontStyle: 'italic', marginTop: 4 }}>
                                These are flat-lay garment measurements. For the best fit, compare them with a similar piece you already own.
                            </div>
                        </div>
                        <div style={{ fontWeight: 700, color: '#111827', whiteSpace: 'nowrap' }}>
                            Tolerance ±{unit === 'in' ? '0.5 in' : '1.3 cm'}
                        </div>
                    </div>
                </div>

                {/* Modal Footer CTA */}
                <div style={{
                    borderTop: '1px solid #F1F5F9',
                    padding: '16px 22px 22px',
                    textAlign: 'center',
                }}>
                    <div style={{ fontSize: 13, color: '#374151', marginBottom: 10 }}>
                        <strong>Not sure about size?</strong> Get our expert assistance.
                    </div>
                    <a
                        href={waHelpUrl}
                        target="_blank"
                        rel="noreferrer"
                        style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: 8,
                            background: '#228BE6',
                            color: '#FFFFFF',
                            padding: '10px 22px',
                            borderRadius: 6,
                            fontSize: 13.5,
                            fontWeight: 600,
                            textDecoration: 'none',
                        }}
                    >
                        <MessageCircle size={16} />
                        Get in Touch on WhatsApp
                    </a>
                </div>
            </div>
        </div>
    );
}

export default function Product({ product, related = [] }) {
    const { store } = usePage().props;
    const gallery = product.gallery?.length > 0
        ? product.gallery
        : (product.image_url ? [{ url: product.image_url, alt: product.title }] : []);

    const [selectedAttrs, setSelectedAttrs] = useState({});
    const [activeImgIdx, setActiveImgIdx] = useState(0);
    const [quantity, setQuantity] = useState(1);
    const [showSizeGuide, setShowSizeGuide] = useState(false);
    const [activeTab, setActiveTab] = useState('description');
    const [lens, setLens] = useState({ visible: false, x: 0, y: 0, xPct: 50, yPct: 50, width: 0, height: 0 });
    const LENS_SIZE = 210;
    const ZOOM = 2.2;

    const handleLensMove = (e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const xPct = Math.max(0, Math.min(100, (x / rect.width) * 100));
        const yPct = Math.max(0, Math.min(100, (y / rect.height) * 100));
        setLens({ visible: true, x, y, xPct, yPct, width: rect.width, height: rect.height });
    };

    const isVariable = product.type === 'variable' && product.variants?.length > 0;

    const matchedVariant = useMemo(() => {
        if (!isVariable) return null;
        const exact = product.variants.find((v) =>
            product.attributes.every((attr) => selectedAttrs[attr.slug] && v.attributes?.[attr.slug] === selectedAttrs[attr.slug]),
        );
        if (exact) return exact;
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
        setSelectedAttrs((prev) => ({ ...prev, [attrSlug]: termSlug }));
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

    const isTermAvailable = (attrSlug, termSlug) =>
        product.variants.some((v) => {
            if (!v.in_stock) return false;
            if (v.attributes?.[attrSlug] !== termSlug) return false;
            return Object.entries(selectedAttrs).every(([k, val]) => {
                if (k === attrSlug || !val) return true;
                return v.attributes?.[k] === val;
            });
        });

    const rawPhone = store?.phone || '+8801700000000';
    const whatsappPhone = rawPhone.replace(/[^\d]/g, '');
    const callPhone = rawPhone.replace(/[^\d+]/g, '');
    const waText = encodeURIComponent(`Assalamu Alaikum! I would like to order: ${product.title}${matchedVariant ? ` (${matchedVariant.title})` : ''} - ${displayPrice}`);

    const prevImg = () => setActiveImgIdx((i) => (i - 1 + gallery.length) % gallery.length);
    const nextImg = () => setActiveImgIdx((i) => (i + 1) % gallery.length);

    const stockQty = matchedVariant?.stock_quantity;
    const isLowStock = Boolean(matchedVariant?.in_stock && stockQty > 0 && stockQty <= 5);
    const stockColor = !canBuy && (!isVariable || matchedVariant)
        ? '#B91C1C'
        : isLowStock
            ? '#E11D48'
            : '#15803D';

    return (
        <StorefrontLayout>
            <Head title={`${product.title} — ${store?.name || 'Auliro'}`} />

            <div style={{ background: '#FFFFFF', color: '#111827', paddingBottom: 64 }}>
                <div style={{ maxWidth: 1200, margin: '0 auto', padding: '18px 20px 0' }}>
                    {/* Clean Minimal Breadcrumb */}
                    <nav aria-label="Breadcrumb" style={{ fontSize: 12, color: '#6B7280', marginBottom: 18, display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 6 }}>
                        <Link href="/" style={{ color: '#6B7280' }}>Home</Link>
                        <ChevronRight size={12} />
                        {product.categories?.[0] && (
                            <>
                                <Link href={`/collections/${product.categories[0].slug}`} style={{ color: '#6B7280' }}>
                                    {product.categories[0].name}
                                </Link>
                                <ChevronRight size={12} />
                            </>
                        )}
                        <span style={{ color: '#111827', textTransform: 'uppercase', letterSpacing: '0.02em', fontSize: 11.5 }}>{product.title}</span>
                    </nav>

                    {/* Main 2-Column Product Layout */}
                    <div className="sf-pdp-wrap" style={{ gap: 40, alignItems: 'start' }}>
                        {/* Left: Vertical Thumbnail Strip + Large Main Image */}
                        <div className="sf-pdp-gallery" style={{ gap: 12 }}>
                            {gallery.length > 1 && (
                                <div className="sf-pdp-thumbs" aria-label="Product thumbnails" style={{ gap: 8 }}>
                                    {gallery.map((img, i) => (
                                        <button
                                            key={img.url}
                                            type="button"
                                            onClick={() => setActiveImgIdx(i)}
                                            aria-label={`View image ${i + 1}`}
                                            style={{
                                                width: 72,
                                                height: 82,
                                                padding: i === activeImgIdx ? 2 : 0,
                                                border: i === activeImgIdx ? '1.5px solid #111827' : '1px solid #E5E7EB',
                                                background: '#FFFFFF',
                                                cursor: 'pointer',
                                                flexShrink: 0,
                                                overflow: 'hidden',
                                            }}
                                        >
                                            <img
                                                src={img.url}
                                                alt={img.alt || product.title}
                                                style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top center', display: 'block' }}
                                            />
                                        </button>
                                    ))}
                                </div>
                            )}

                            <div
                                onMouseEnter={handleLensMove}
                                onMouseMove={handleLensMove}
                                onMouseLeave={() => setLens((prev) => ({ ...prev, visible: false }))}
                                style={{
                                    position: 'relative',
                                    flex: 1,
                                    aspectRatio: '4 / 5',
                                    background: '#F3F4F6',
                                    overflow: 'hidden',
                                    cursor: activeImage ? 'crosshair' : 'default',
                                }}
                            >
                                {activeImage && (
                                    <img
                                        src={activeImage}
                                        alt={product.title}
                                        loading="eager"
                                        style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top center', display: 'block' }}
                                    />
                                )}
                                {lens.visible && activeImage && lens.width > 0 && (
                                    <div
                                        aria-hidden="true"
                                        style={{
                                            position: 'absolute',
                                            left: lens.x - LENS_SIZE / 2,
                                            top: lens.y - LENS_SIZE / 2,
                                            width: LENS_SIZE,
                                            height: LENS_SIZE,
                                            borderRadius: '50%',
                                            border: '2px solid #4B5563',
                                            boxShadow: '0 10px 28px rgba(0, 0, 0, 0.22)',
                                            backgroundColor: '#FFFFFF',
                                            backgroundImage: `url("${activeImage}")`,
                                            backgroundRepeat: 'no-repeat',
                                            backgroundSize: `${lens.width * ZOOM}px ${lens.height * ZOOM}px`,
                                            backgroundPosition: `${-(lens.x * ZOOM - LENS_SIZE / 2)}px ${-(lens.y * ZOOM - LENS_SIZE / 2)}px`,
                                            pointerEvents: 'none',
                                            zIndex: 4,
                                        }}
                                    />
                                )}
                                {displayOnSale && savingsText && (
                                    <span style={{
                                        position: 'absolute',
                                        top: 12,
                                        left: 12,
                                        background: '#E11D48',
                                        color: '#FFFFFF',
                                        fontSize: 10.5,
                                        fontWeight: 600,
                                        letterSpacing: '0.08em',
                                        textTransform: 'uppercase',
                                        padding: '4px 10px',
                                        zIndex: 5,
                                    }}>
                                        {savingsText}
                                    </span>
                                )}
                                {gallery.length > 1 && (
                                    <>
                                        <button
                                            type="button"
                                            onClick={prevImg}
                                            onMouseEnter={(e) => { e.stopPropagation(); setLens((prev) => ({ ...prev, visible: false })); }}
                                            aria-label="Previous photo"
                                            style={{
                                                position: 'absolute',
                                                left: 12,
                                                top: '50%',
                                                transform: 'translateY(-50%)',
                                                width: 34,
                                                height: 34,
                                                borderRadius: '50%',
                                                border: '1px solid #374151',
                                                background: 'rgba(255,255,255,0.88)',
                                                color: '#111827',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                cursor: 'pointer',
                                                zIndex: 5,
                                            }}
                                        >
                                            <ChevronLeft size={16} />
                                        </button>
                                        <button
                                            type="button"
                                            onClick={nextImg}
                                            onMouseEnter={(e) => { e.stopPropagation(); setLens((prev) => ({ ...prev, visible: false })); }}
                                            aria-label="Next photo"
                                            style={{
                                                position: 'absolute',
                                                right: 12,
                                                top: '50%',
                                                transform: 'translateY(-50%)',
                                                width: 34,
                                                height: 34,
                                                borderRadius: '50%',
                                                border: '1px solid #374151',
                                                background: 'rgba(255,255,255,0.88)',
                                                color: '#111827',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                cursor: 'pointer',
                                                zIndex: 5,
                                            }}
                                        >
                                            <ChevronRight size={16} />
                                        </button>
                                    </>
                                )}
                            </div>
                        </div>

                        {/* Right: Clean Borderless Editorial Stack */}
                        <div style={{ paddingTop: 2 }}>
                            <h1 style={{
                                fontSize: 22,
                                fontWeight: 500,
                                letterSpacing: '0.03em',
                                textTransform: 'uppercase',
                                color: '#111827',
                                margin: '0 0 8px',
                                lineHeight: 1.3,
                            }}>
                                {product.title}
                            </h1>

                            <div style={{ display: 'flex', alignItems: 'baseline', flexWrap: 'wrap', gap: 10, marginBottom: 8 }}>
                                <span style={{ fontSize: 21, fontWeight: 500, color: '#111827' }}>{displayPrice}</span>
                                {displayOnSale && (
                                    <span style={{ fontSize: 15, color: '#9CA3AF', textDecoration: 'line-through' }}>{displayRegular}</span>
                                )}
                            </div>

                            {(matchedVariant?.sku || product.sku) && (
                                <div style={{ fontSize: 11.5, color: '#6B7280', marginBottom: 14 }}>
                                    SKU: {matchedVariant?.sku || product.sku}
                                </div>
                            )}

                            {/* Stock Dot Status */}
                            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 12.5, fontWeight: 500, color: '#1F2937', marginBottom: 18 }}>
                                <span style={{
                                    width: 9,
                                    height: 9,
                                    borderRadius: '50%',
                                    background: stockColor,
                                    boxShadow: `0 0 0 3px ${stockColor}22`,
                                    display: 'inline-block',
                                }} />
                                {isVariable && !matchedVariant
                                    ? 'Select your options to check stock'
                                    : matchedVariant
                                        ? (matchedVariant.in_stock
                                            ? (isLowStock ? `Only Few in Stock (${stockQty} left)` : `In Stock (${stockQty} available)`)
                                            : 'Currently Sold Out')
                                        : (product.in_stock ? 'In Stock · Ready to dispatch' : 'Currently Sold Out')}
                            </div>

                            {product.short_description && (
                                <div
                                    style={{ fontSize: 13.5, color: '#4B5563', marginBottom: 18, lineHeight: 1.65 }}
                                    dangerouslySetInnerHTML={{ __html: product.short_description }}
                                />
                            )}

                            {/* Variant Selectors: Square Swatches for Color, Sharp Boxes for Size */}
                            {isVariable && product.attributes.map((attr) => {
                                const selectedName = attr.terms.find((t) => t.slug === selectedAttrs[attr.slug])?.name;
                                const isColorAttr = attr.type === 'color';
                                return (
                                    <div key={attr.slug} style={{ marginBottom: 16 }}>
                                        <div style={{ fontSize: 12.5, color: '#374151', marginBottom: 8 }}>
                                            <span>{attr.name}: </span>
                                            <strong style={{ color: '#111827', fontWeight: 600 }}>{selectedName || 'Choose'}</strong>
                                        </div>

                                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                                            {attr.terms.map((term) => {
                                                const selected = selectedAttrs[attr.slug] === term.slug;
                                                const available = isTermAvailable(attr.slug, term.slug);
                                                const hasSwatch = isColorAttr && Boolean(term.swatch_value);

                                                if (hasSwatch) {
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
                                                                width: 34,
                                                                height: 34,
                                                                padding: 2,
                                                                border: selected ? '1.5px solid #111827' : '1px solid #D1D5DB',
                                                                background: '#FFFFFF',
                                                                cursor: available ? 'pointer' : 'not-allowed',
                                                                opacity: available ? 1 : 0.4,
                                                                position: 'relative',
                                                            }}
                                                        >
                                                            <span style={{
                                                                width: '100%',
                                                                height: '100%',
                                                                display: 'block',
                                                                backgroundColor: term.swatch_value,
                                                                border: '1px solid rgba(0,0,0,0.08)',
                                                            }} />
                                                            {!available && (
                                                                <span style={{
                                                                    position: 'absolute',
                                                                    left: '50%',
                                                                    top: '50%',
                                                                    width: 32,
                                                                    height: 1.5,
                                                                    background: '#991B1B',
                                                                    transform: 'translate(-50%, -50%) rotate(-45deg)',
                                                                }} />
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
                                                            minWidth: 44,
                                                            height: 36,
                                                            padding: '0 13px',
                                                            border: selected ? '1px solid #0B1220' : '1px solid #D1D5DB',
                                                            background: selected ? '#0B1220' : '#FFFFFF',
                                                            color: selected ? '#FFFFFF' : available ? '#111827' : '#9CA3AF',
                                                            textDecoration: available ? 'none' : 'line-through',
                                                            fontSize: 12,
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

                            {/* Size Measurement Link */}
                            <button
                                type="button"
                                onClick={() => setShowSizeGuide(true)}
                                style={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: 7,
                                    border: 0,
                                    background: 'transparent',
                                    padding: '4px 0',
                                    marginBottom: 14,
                                    fontSize: 12.5,
                                    color: '#374151',
                                    cursor: 'pointer',
                                }}
                            >
                                <Ruler size={15} strokeWidth={1.6} />
                                Size Measurement
                            </button>

                            {/* Quantity */}
                            <div style={{ marginBottom: 16 }}>
                                <div style={{ fontSize: 12, color: '#374151', marginBottom: 6 }}>Quantity</div>
                                <div style={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    border: '1px solid #E5E7EB',
                                    height: 38,
                                    background: '#FFFFFF',
                                }}>
                                    <button
                                        type="button"
                                        onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                                        aria-label="Decrease quantity"
                                        style={{ width: 34, height: '100%', border: 0, background: 'transparent', cursor: 'pointer', fontSize: 16, color: '#111827' }}
                                    >
                                        −
                                    </button>
                                    <span style={{ width: 34, textAlign: 'center', fontSize: 13, fontWeight: 500 }}>{quantity}</span>
                                    <button
                                        type="button"
                                        onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                                        aria-label="Increase quantity"
                                        style={{ width: 34, height: '100%', border: 0, background: 'transparent', cursor: 'pointer', fontSize: 16, color: '#111827' }}
                                    >
                                        +
                                    </button>
                                </div>
                            </div>

                            {/* Primary Full-Width Stacked Buttons (matching screenshot) */}
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 9, marginBottom: 10 }}>
                                <button
                                    type="button"
                                    disabled={!canBuy}
                                    onClick={() => submitBag(false)}
                                    style={{
                                        width: '100%',
                                        height: 44,
                                        border: 0,
                                        borderRadius: 2,
                                        background: canBuy ? '#111111' : '#9CA3AF',
                                        color: '#FFFFFF',
                                        fontSize: 11.5,
                                        fontWeight: 600,
                                        letterSpacing: '0.08em',
                                        textTransform: 'uppercase',
                                        cursor: canBuy ? 'pointer' : 'not-allowed',
                                    }}
                                >
                                    ADD TO CART — {displayPrice}
                                </button>

                                <button
                                    type="button"
                                    disabled={!canBuy}
                                    onClick={() => submitBag(true)}
                                    style={{
                                        width: '100%',
                                        height: 44,
                                        border: 0,
                                        borderRadius: 2,
                                        background: canBuy ? '#22B573' : '#9CA3AF',
                                        color: '#FFFFFF',
                                        fontSize: 13,
                                        fontWeight: 600,
                                        letterSpacing: '0.02em',
                                        cursor: canBuy ? 'pointer' : 'not-allowed',
                                    }}
                                >
                                    Buy It Now
                                </button>
                            </div>

                            {/* Secondary WhatsApp & Call For Order Row (all existing actions preserved) */}
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 9, marginBottom: 16 }}>
                                <a
                                    href={`https://wa.me/${whatsappPhone}?text=${waText}`}
                                    target="_blank"
                                    rel="noreferrer"
                                    style={{
                                        height: 40,
                                        borderRadius: 2,
                                        background: '#2AA85A',
                                        color: '#FFFFFF',
                                        fontSize: 12.5,
                                        fontWeight: 600,
                                        textDecoration: 'none',
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        gap: 6,
                                    }}
                                >
                                    <MessageCircle size={15} />
                                    Order On WhatsApp
                                </a>

                                <a
                                    href={`tel:${callPhone}`}
                                    style={{
                                        height: 40,
                                        borderRadius: 2,
                                        background: '#1E408A',
                                        color: '#FFFFFF',
                                        fontSize: 12.5,
                                        fontWeight: 600,
                                        textDecoration: 'none',
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        gap: 6,
                                    }}
                                >
                                    <PhoneCall size={15} />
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
                                        padding: '7px 14px',
                                        border: '1px solid #D1D5DB',
                                        borderRadius: 4,
                                        background: '#FFFFFF',
                                        color: '#1F2937',
                                        textDecoration: 'none',
                                        fontSize: 13,
                                        marginBottom: 16,
                                    }}
                                >
                                    <span style={{ color: '#4B5563' }}>Brand:</span>
                                    {product.brand.logo_url ? (
                                        <img
                                            src={product.brand.logo_url}
                                            alt={product.brand.name}
                                            style={{ maxHeight: 28, maxWidth: 110, objectFit: 'contain', display: 'block' }}
                                        />
                                    ) : (
                                        <strong style={{ color: '#111827' }}>{product.brand.name}</strong>
                                    )}
                                </Link>
                            )}

                            {/* Two Side-by-Side Delivery & Return Info Boxes (matching screenshot) */}
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 18 }}>
                                <div style={{
                                    border: '1px solid #E5E7EB',
                                    padding: '16px 12px',
                                    textAlign: 'center',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    alignItems: 'center',
                                    gap: 8,
                                    fontSize: 12,
                                    color: '#374151',
                                    lineHeight: 1.5,
                                }}>
                                    <Truck size={20} strokeWidth={1.5} color="#111827" />
                                    <span>
                                        Estimate delivery times: <strong>1–2 days</strong> (Inside Dhaka), <strong>3–4 days</strong> (Outside Dhaka).
                                    </span>
                                </div>
                                <div style={{
                                    border: '1px solid #E5E7EB',
                                    padding: '16px 12px',
                                    textAlign: 'center',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    alignItems: 'center',
                                    gap: 8,
                                    fontSize: 12,
                                    color: '#374151',
                                    lineHeight: 1.5,
                                }}>
                                    <RefreshCw size={20} strokeWidth={1.5} color="#111827" />
                                    <span>
                                        Return within <strong>07 days</strong> of purchase. Delivery charge is non-refundable.
                                    </span>
                                </div>
                            </div>

                            {/* Guaranteed Safe Checkout Strip */}
                            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10, fontSize: 11.5, color: '#374151' }}>
                                <strong style={{ fontWeight: 600 }}>Guaranteed Safe Checkout</strong>
                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
                                    {['COD', 'bKash', 'Nagad', 'SSLCommerz', 'Bank'].map((m) => (
                                        <span key={m} style={{ border: '1px solid #E5E7EB', padding: '2px 7px', fontSize: 10, fontWeight: 600, color: '#374151', borderRadius: 2 }}>
                                            {m}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Bottom Horizontal Tabs (Description / Exchange Policy / Reviews) */}
                    <div style={{ marginTop: 48, borderTop: '1px solid #E5E7EB' }}>
                        <div style={{ display: 'flex', gap: 28, borderBottom: '1px solid #E5E7EB', overflowX: 'auto' }}>
                            {[
                                { id: 'description', label: 'Description' },
                                { id: 'policy', label: 'Exchange Policy' },
                                ...(product.reviews?.length > 0 ? [{ id: 'reviews', label: `Reviews (${product.reviews.length})` }] : []),
                            ].map((tab) => {
                                const active = activeTab === tab.id;
                                return (
                                    <button
                                        key={tab.id}
                                        type="button"
                                        onClick={() => setActiveTab(tab.id)}
                                        style={{
                                            border: 0,
                                            borderBottom: active ? '2px solid #111827' : '2px solid transparent',
                                            background: 'transparent',
                                            padding: '14px 2px',
                                            fontSize: 13.5,
                                            fontWeight: active ? 600 : 400,
                                            color: active ? '#111827' : '#6B7280',
                                            cursor: 'pointer',
                                            whiteSpace: 'nowrap',
                                        }}
                                    >
                                        {tab.label}
                                    </button>
                                );
                            })}
                        </div>

                        <div style={{ padding: '24px 0', fontSize: 14, color: '#374151', lineHeight: 1.75, maxWidth: 880 }}>
                            {activeTab === 'description' && (
                                <>
                                    {product.description ? (
                                        <div dangerouslySetInnerHTML={{ __html: product.description }} />
                                    ) : (
                                        <p style={{ margin: 0 }}>Crafted in small batches by {store?.name || 'Auliro'} Studio with breathable, comfortable fabrics suited for Bangladesh weather.</p>
                                    )}
                                    {(product.fabric || product.fit || product.care) && (
                                        <div style={{ marginTop: 14, display: 'flex', flexDirection: 'column', gap: 4 }}>
                                            {product.fabric && <div><strong>Fabric:</strong> {product.fabric}</div>}
                                            {product.fit && <div><strong>Fit:</strong> {product.fit}</div>}
                                            {product.care && <div><strong>Care:</strong> {product.care}</div>}
                                        </div>
                                    )}
                                    {product.custom_attributes?.length > 0 && (
                                        <div style={{ marginTop: 14, paddingTop: 14, borderTop: '1px solid #E5E7EB', display: 'flex', flexDirection: 'column', gap: 4 }}>
                                            {product.custom_attributes.map((ca, idx) => (
                                                <div key={idx}>
                                                    <strong>{ca.name}:</strong> {String(ca.values || '').split('|').map((v) => v.trim()).filter(Boolean).join(', ')}
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </>
                            )}

                            {activeTab === 'policy' && (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                                    <div><strong>Dhaka City:</strong> ৳80 (1–2 working days)</div>
                                    <div><strong>Dhaka Suburbs:</strong> ৳110 (2–3 working days)</div>
                                    <div><strong>Outside Dhaka:</strong> ৳140 (3–4 working days)</div>
                                    <p style={{ marginTop: 8, marginBottom: 0 }}>
                                        Unworn items with original tags qualify for easy size exchange or return within 7 days of purchase. Delivery charges are non-refundable.
                                    </p>
                                </div>
                            )}

                            {activeTab === 'reviews' && (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                                    {product.reviews.map((r) => (
                                        <div key={r.id} style={{ borderBottom: '1px solid #F3F4F6', paddingBottom: 12 }}>
                                            <div style={{ fontSize: 12, color: '#D97706', marginBottom: 4 }}>{'★'.repeat(r.rating)}</div>
                                            <div style={{ fontWeight: 600, fontSize: 13 }}>{r.author_name}</div>
                                            <div style={{ color: '#4B5563', fontSize: 13 }}>{r.body}</div>
                                        </div>
                                    ))}
                                </div>
                            )}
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
            </div>

            {/* Mobile Sticky Buy Bar */}
            <div className="sf-pdp-sticky-mobile">
                <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 11, color: '#6B7280', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {product.title}
                    </div>
                    <div style={{ fontWeight: 700, fontSize: 15, color: '#111827' }}>{displayPrice}</div>
                </div>
                <button
                    type="button"
                    disabled={!canBuy}
                    onClick={() => submitBag(true)}
                    style={{
                        minHeight: 42,
                        padding: '0 22px',
                        border: 0,
                        borderRadius: 2,
                        background: canBuy ? '#22B573' : '#9CA3AF',
                        color: '#FFFFFF',
                        fontWeight: 600,
                        fontSize: 13,
                        cursor: canBuy ? 'pointer' : 'not-allowed',
                    }}
                >
                    Buy It Now
                </button>
            </div>
            <SizeGuideModal
                open={showSizeGuide}
                onClose={() => setShowSizeGuide(false)}
                product={product}
                storeName={store?.name || 'AULIRO'}
                whatsappPhone={whatsappPhone}
            />
        </StorefrontLayout>
    );
}
