import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import ProductCard from './ProductCard';

export default function PageBuilderRenderer({ blocks = [], products = [], interactive = true }) {
    const [openFaq, setOpenFaq] = useState({});

    return (
        <div>
            {blocks.map((block) => {
                const c = block.content || {};
                const s = block.style || {};
                const a = block.advanced || {};
                const padY = Number(a.padding_y ?? 48);
                const maxW = Number(a.max_width ?? 1280);
                const bg = s.bg_color || 'transparent';
                const color = s.text_color || '#141716';
                const align = s.align || 'left';

                const wrapStyle = {
                    backgroundColor: bg,
                    color,
                    paddingTop: padY,
                    paddingBottom: padY,
                    paddingLeft: 20,
                    paddingRight: 20,
                };
                const innerStyle = { maxWidth: maxW, margin: '0 auto', textAlign: align };

                switch (block.type) {
                    case 'hero':
                        return (
                            <section
                                key={block.id}
                                style={{
                                    position: 'relative',
                                    minHeight: 420,
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: align === 'center' ? 'center' : 'flex-start',
                                    backgroundColor: bg || '#0E1211',
                                    backgroundImage: c.image_url ? `url(${c.image_url})` : 'none',
                                    backgroundSize: 'cover',
                                    backgroundPosition: 'center top',
                                    padding: `${padY}px 24px`,
                                    color: s.text_color || '#FFFFFF',
                                    overflow: 'hidden',
                                }}
                            >
                                {c.image_url && (
                                    <div style={{ position: 'absolute', inset: 0, background: `rgba(14,18,17,${s.overlay ?? 0.48})` }} />
                                )}
                                <div style={{ position: 'relative', zIndex: 1, maxWidth: 820, textAlign: align }}>
                                    {c.eyebrow && (
                                        <div style={{ fontSize: 11, letterSpacing: '0.24em', textTransform: 'uppercase', color: s.accent_color || '#E6C97E', fontWeight: 600, marginBottom: 12 }}>
                                            {c.eyebrow}
                                        </div>
                                    )}
                                    <h1 style={{ fontFamily: 'var(--sf-font-serif)', fontSize: 'clamp(34px, 5vw, 60px)', fontWeight: 500, lineHeight: 1.06, margin: '0 0 14px', color: 'inherit' }}>
                                        {c.heading || 'Hero Headline'}
                                    </h1>
                                    {c.subheading && (
                                        <p style={{ fontSize: 15, opacity: 0.9, maxWidth: 580, margin: align === 'center' ? '0 auto 26px' : '0 0 26px' }}>
                                            {c.subheading}
                                        </p>
                                    )}
                                    {c.button_text && (
                                        <a
                                            href={interactive ? (c.button_url || '/shop') : '#'}
                                            onClick={!interactive ? (e) => e.preventDefault() : undefined}
                                            style={{
                                                display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                                                minHeight: 46, padding: '0 30px',
                                                background: s.accent_color || '#0B5D43', color: '#FFFFFF',
                                                fontSize: 11, fontWeight: 600, letterSpacing: '0.18em', textTransform: 'uppercase',
                                            }}
                                        >
                                            {c.button_text}
                                        </a>
                                    )}
                                </div>
                            </section>
                        );

                    case 'heading': {
                        const Tag = c.tag || 'h2';
                        return (
                            <section key={block.id} style={wrapStyle}>
                                <div style={innerStyle}>
                                    <Tag style={{ fontFamily: s.font === 'sans' ? 'var(--sf-font-sans)' : 'var(--sf-font-serif)', fontSize: Number(s.font_size || 38), fontWeight: 500, margin: 0, lineHeight: 1.15 }}>
                                        {c.text || 'Heading Text'}
                                    </Tag>
                                </div>
                            </section>
                        );
                    }

                    case 'text':
                        return (
                            <section key={block.id} style={wrapStyle}>
                                <div style={innerStyle}>
                                    <p style={{ margin: align === 'center' ? '0 auto' : 0, maxWidth: 760, fontSize: Number(s.font_size || 15), lineHeight: 1.75, whiteSpace: 'pre-line' }}>
                                        {c.body || 'Write your editorial copy here.'}
                                    </p>
                                </div>
                            </section>
                        );

                    case 'image':
                        return (
                            <section key={block.id} style={wrapStyle}>
                                <div style={innerStyle}>
                                    {c.image_url ? (
                                        <figure style={{ margin: 0, display: 'inline-block', maxWidth: '100%' }}>
                                            <img
                                                src={c.image_url}
                                                alt={c.caption || 'Page image'}
                                                style={{
                                                    maxWidth: '100%',
                                                    maxHeight: 680,
                                                    objectFit: 'cover',
                                                    borderRadius: Number(s.radius || 0),
                                                    margin: align === 'center' ? '0 auto' : 0,
                                                }}
                                            />
                                            {c.caption && (
                                                <figcaption style={{ fontSize: 12, color: 'var(--sf-muted)', marginTop: 8 }}>{c.caption}</figcaption>
                                            )}
                                        </figure>
                                    ) : (
                                        <div style={{ padding: 48, border: '2px dashed #C3C4C7', color: '#666', fontSize: 13 }}>
                                            Select an image from Media Library in the left panel
                                        </div>
                                    )}
                                </div>
                            </section>
                        );

                    case 'button':
                        return (
                            <section key={block.id} style={wrapStyle}>
                                <div style={innerStyle}>
                                    <a
                                        href={interactive ? (c.url || '/shop') : '#'}
                                        onClick={!interactive ? (e) => e.preventDefault() : undefined}
                                        className={`sf-btn ${c.variant === 'outline' ? 'sf-btn-outline' : c.variant === 'accent' ? 'sf-btn-accent' : ''}`}
                                    >
                                        {c.label || 'Shop Now'}
                                    </a>
                                </div>
                            </section>
                        );

                    case 'split':
                        return (
                            <section key={block.id} style={wrapStyle}>
                                <div style={{ ...innerStyle, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 40, alignItems: 'center', textAlign: 'left' }}>
                                    <div style={{ order: c.image_position === 'right' ? 2 : 1, aspectRatio: '4 / 5', background: '#ECEAE6', overflow: 'hidden' }}>
                                        {c.image_url ? (
                                            <img src={c.image_url} alt={c.heading || ''} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top center' }} />
                                        ) : (
                                            <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#888', fontSize: 13 }}>Choose image</div>
                                        )}
                                    </div>
                                    <div style={{ order: c.image_position === 'right' ? 1 : 2 }}>
                                        {c.eyebrow && <div className="sf-eyebrow">{c.eyebrow}</div>}
                                        <h2 className="sf-h2" style={{ color, marginBottom: 12 }}>{c.heading || 'Editorial Split'}</h2>
                                        <p style={{ fontSize: 15, lineHeight: 1.7, opacity: 0.85, margin: '0 0 24px', whiteSpace: 'pre-line' }}>
                                            {c.body || 'Tell your story with rich visuals and balanced typography.'}
                                        </p>
                                        {c.button_text && (
                                            <a
                                                href={interactive ? (c.button_url || '/shop') : '#'}
                                                onClick={!interactive ? (e) => e.preventDefault() : undefined}
                                                className="sf-btn sf-btn-accent"
                                            >
                                                {c.button_text}
                                            </a>
                                        )}
                                    </div>
                                </div>
                            </section>
                        );

                    case 'features':
                        return (
                            <section key={block.id} style={wrapStyle}>
                                <div style={{ ...innerStyle, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 20 }}>
                                    {(c.items || []).map((item, idx) => (
                                        <div key={idx} style={{ background: 'var(--sf-surface)', border: '1px solid var(--sf-hairline)', padding: 24, textAlign: 'center' }}>
                                            <div style={{ fontFamily: 'var(--sf-font-serif)', fontSize: 21, fontWeight: 500, marginBottom: 6, color: 'var(--sf-ink)' }}>{item.title}</div>
                                            <div style={{ fontSize: 13, color: 'var(--sf-muted)' }}>{item.text}</div>
                                        </div>
                                    ))}
                                </div>
                            </section>
                        );

                    case 'products': {
                        const limit = Math.min(8, Math.max(1, Number(c.limit || 4)));
                        const list = products.slice(0, limit);
                        return (
                            <section key={block.id} style={wrapStyle}>
                                <div style={{ ...innerStyle, textAlign: 'left' }}>
                                    {c.heading && (
                                        <div className="sf-section-head">
                                            <h2 className="sf-h2" style={{ color }}>{c.heading}</h2>
                                        </div>
                                    )}
                                    <div className="sf-grid">
                                        {list.map((p) => (
                                            <ProductCard key={p.id} product={p} />
                                        ))}
                                    </div>
                                </div>
                            </section>
                        );
                    }

                    case 'cta':
                        return (
                            <section key={block.id} style={wrapStyle}>
                                <div style={{ ...innerStyle, padding: '44px 28px', border: '1px solid var(--sf-hairline)' }}>
                                    <h2 className="sf-h2" style={{ color, marginBottom: 10 }}>{c.heading || 'Ready to Elevate Your Wardrobe?'}</h2>
                                    {c.subheading && <p style={{ opacity: 0.88, maxWidth: 580, margin: align === 'center' ? '0 auto 24px' : '0 0 24px' }}>{c.subheading}</p>}
                                    {c.button_text && (
                                        <a
                                            href={interactive ? (c.button_url || '/shop') : '#'}
                                            onClick={!interactive ? (e) => e.preventDefault() : undefined}
                                            className="sf-btn sf-btn-accent"
                                        >
                                            {c.button_text}
                                        </a>
                                    )}
                                </div>
                            </section>
                        );

                    case 'faq':
                        return (
                            <section key={block.id} style={wrapStyle}>
                                <div style={{ ...innerStyle, maxWidth: 820, textAlign: 'left' }}>
                                    {c.heading && <h2 className="sf-h2" style={{ marginBottom: 20, color }}>{c.heading}</h2>}
                                    <div className="sf-pdp-accordion">
                                        {(c.items || []).map((item, idx) => {
                                            const key = `${block.id}-${idx}`;
                                            const isOpen = Boolean(openFaq[key]);
                                            return (
                                                <div key={idx} className="sf-pdp-acc-item">
                                                    <button
                                                        type="button"
                                                        className="sf-pdp-acc-btn"
                                                        style={{ color }}
                                                        onClick={() => setOpenFaq((prev) => ({ ...prev, [key]: !prev[key] }))}
                                                    >
                                                        <span>{item.q}</span>
                                                        <ChevronDown size={16} style={{ transform: isOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }} />
                                                    </button>
                                                    {isOpen && <div className="sf-pdp-acc-body">{item.a}</div>}
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            </section>
                        );

                    case 'spacer':
                        return (
                            <div key={block.id} style={{ height: Number(c.height || 40), display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0 24px', backgroundColor: bg }}>
                                {c.show_divider && <div style={{ width: '100%', maxWidth: maxW, height: 1, backgroundColor: s.accent_color || '#DFD8CE' }} />}
                            </div>
                        );

                    default:
                        return null;
                }
            })}
        </div>
    );
}
