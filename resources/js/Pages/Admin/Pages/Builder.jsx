import React, { useState } from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import {
    ArrowDown, ArrowLeft, ArrowUp, Columns, Copy, Eye, GripVertical, Heading,
    HelpCircle, Image as ImageIcon, Layers, LayoutGrid, Minus, Monitor, MousePointer,
    Plus, Redo2, ShoppingBag, Smartphone, Sparkles, Tablet, Trash2, Type, Undo2, X,
} from 'lucide-react';
import PageBuilderRenderer from '../../../Components/PageBuilderRenderer';

const WIDGET_LIBRARY = [
    { group: 'Basic', type: 'heading', label: 'Heading', icon: Heading },
    { group: 'Basic', type: 'text', label: 'Text Editor', icon: Type },
    { group: 'Basic', type: 'image', label: 'Image', icon: ImageIcon },
    { group: 'Basic', type: 'button', label: 'Button', icon: MousePointer },
    { group: 'Basic', type: 'spacer', label: 'Spacer / Divider', icon: Minus },
    { group: 'Pro', type: 'hero', label: 'Hero Banner', icon: Sparkles },
    { group: 'Pro', type: 'split', label: 'Editorial Split', icon: Columns },
    { group: 'Pro', type: 'features', label: 'Feature Cards', icon: LayoutGrid },
    { group: 'Pro', type: 'cta', label: 'Call to Action', icon: Plus },
    { group: 'Pro', type: 'faq', label: 'FAQ Accordion', icon: HelpCircle },
    { group: 'Store', type: 'products', label: 'Product Grid', icon: ShoppingBag },
];

const createDefaultBlock = (type) => {
    const id = `blk-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
    const defaults = {
        hero: {
            content: {
                eyebrow: 'Auliro Atelier',
                heading: 'Season of Quiet Luxury',
                subheading: 'Handpicked silhouettes crafted with breathable fabrics and timeless embroidery.',
                button_text: 'Shop Collection',
                button_url: '/shop',
                image_url: '',
            },
            style: { bg_color: '#0E1211', text_color: '#FFFFFF', accent_color: '#0B5D43', align: 'center', overlay: 0.45 },
            advanced: { padding_y: 80, max_width: 1280 },
        },
        heading: {
            content: { text: 'Section Heading', tag: 'h2' },
            style: { bg_color: 'transparent', text_color: '#141716', font: 'serif', font_size: 40, align: 'center' },
            advanced: { padding_y: 28, max_width: 1280 },
        },
        text: {
            content: { body: 'Write your story, campaign message, or care instructions here.' },
            style: { bg_color: 'transparent', text_color: '#5C6360', font_size: 15, align: 'center' },
            advanced: { padding_y: 18, max_width: 820 },
        },
        image: {
            content: { image_url: '', caption: '' },
            style: { bg_color: 'transparent', text_color: '#141716', radius: 0, align: 'center' },
            advanced: { padding_y: 24, max_width: 1120 },
        },
        button: {
            content: { label: 'Explore Collection', url: '/shop', variant: 'accent' },
            style: { bg_color: 'transparent', text_color: '#141716', align: 'center' },
            advanced: { padding_y: 20, max_width: 1280 },
        },
        split: {
            content: {
                eyebrow: 'Featured Story',
                heading: 'Crafted in Dhaka',
                body: 'Designed for graceful comfort and festive presence using fine cotton muslin and hand-finished details.',
                button_text: 'Discover More',
                button_url: '/shop',
                image_url: '',
                image_position: 'left',
            },
            style: { bg_color: '#FFFFFF', text_color: '#141716' },
            advanced: { padding_y: 56, max_width: 1280 },
        },
        features: {
            content: {
                items: [
                    { title: 'Cash on Delivery', text: 'Pay when your parcel arrives anywhere in Bangladesh.' },
                    { title: 'Fast Dispatch', text: '1–2 working days inside Dhaka City (৳80).' },
                    { title: '7-Day Exchange', text: 'Effortless size exchange on unworn pieces.' },
                ],
            },
            style: { bg_color: '#FBFBF9', text_color: '#141716' },
            advanced: { padding_y: 44, max_width: 1280 },
        },
        products: {
            content: { heading: 'Featured Creations', limit: 4 },
            style: { bg_color: '#FFFFFF', text_color: '#141716' },
            advanced: { padding_y: 56, max_width: 1280 },
        },
        cta: {
            content: {
                heading: 'Visit the Collection',
                subheading: 'Limited small-batch pieces available with nationwide Cash on Delivery.',
                button_text: 'Shop Now',
                button_url: '/shop',
            },
            style: { bg_color: '#0E1211', text_color: '#FFFFFF', align: 'center' },
            advanced: { padding_y: 56, max_width: 1000 },
        },
        faq: {
            content: {
                heading: 'Frequently Asked Questions',
                items: [
                    { q: 'How long does Dhaka delivery take?', a: 'Inside Dhaka City takes 1–2 working days (৳80).' },
                    { q: 'Can I exchange my size?', a: 'Yes, within 7 days for unworn items with original tags.' },
                ],
            },
            style: { bg_color: '#FBFBF9', text_color: '#141716' },
            advanced: { padding_y: 48, max_width: 900 },
        },
        spacer: {
            content: { height: 48, show_divider: true },
            style: { bg_color: 'transparent', accent_color: '#DFD8CE' },
            advanced: { padding_y: 0, max_width: 1280 },
        },
    };
    return { id, type, ...(defaults[type] || defaults.text) };
};

export default function PageBuilder({ page, mediaList = [], sampleProducts = [] }) {
    const { flash } = usePage().props;
    const [title, setTitle] = useState(page.title);
    const [slug, setSlug] = useState(page.slug);
    const [blocks, setBlocks] = useState(Array.isArray(page.builder_json) ? page.builder_json : []);
    const [history, setHistory] = useState([]);
    const [future, setFuture] = useState([]);
    const [selectedId, setSelectedId] = useState(null);
    const [panelTab, setPanelTab] = useState('content'); // content | style | advanced
    const [widgetSearch, setWidgetSearch] = useState('');
    const [viewport, setViewport] = useState('desktop'); // desktop | tablet | mobile
    const [showNavigator, setShowNavigator] = useState(false);
    const [mediaPickerTarget, setMediaPickerTarget] = useState(null); // blockId
    const [saving, setSaving] = useState(false);
    const [dragWidget, setDragWidget] = useState(null);
    const [dragIndex, setDragIndex] = useState(null);

    const commitBlocks = (next) => {
        setHistory((h) => [...h.slice(-20), blocks]);
        setFuture([]);
        setBlocks(next);
    };

    const undo = () => {
        if (history.length === 0) return;
        const prev = history[history.length - 1];
        setHistory((h) => h.slice(0, -1));
        setFuture((f) => [blocks, ...f]);
        setBlocks(prev);
    };

    const redo = () => {
        if (future.length === 0) return;
        const next = future[0];
        setFuture((f) => f.slice(1));
        setHistory((h) => [...h, blocks]);
        setBlocks(next);
    };

    const addWidget = (type, atIndex = null) => {
        const blk = createDefaultBlock(type);
        const next = [...blocks];
        if (atIndex !== null && atIndex >= 0 && atIndex <= next.length) {
            next.splice(atIndex, 0, blk);
        } else {
            next.push(blk);
        }
        commitBlocks(next);
        setSelectedId(blk.id);
        setPanelTab('content');
    };

    const updateBlock = (id, section, key, value) => {
        const next = blocks.map((b) =>
            b.id === id ? { ...b, [section]: { ...(b[section] || {}), [key]: value } } : b
        );
        commitBlocks(next);
    };

    const moveBlock = (idx, dir) => {
        const target = idx + dir;
        if (target < 0 || target >= blocks.length) return;
        const next = [...blocks];
        const [item] = next.splice(idx, 1);
        next.splice(target, 0, item);
        commitBlocks(next);
    };

    const duplicateBlock = (idx) => {
        const src = blocks[idx];
        const copy = JSON.parse(JSON.stringify(src));
        copy.id = `blk-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
        const next = [...blocks];
        next.splice(idx + 1, 0, copy);
        commitBlocks(next);
        setSelectedId(copy.id);
    };

    const removeBlock = (id) => {
        commitBlocks(blocks.filter((b) => b.id !== id));
        if (selectedId === id) setSelectedId(null);
    };

    const handleCanvasDrop = (e, targetIdx = null) => {
        e.preventDefault();
        if (dragWidget) {
            addWidget(dragWidget, targetIdx);
            setDragWidget(null);
        } else if (dragIndex !== null && targetIdx !== null && dragIndex !== targetIdx) {
            const next = [...blocks];
            const [moved] = next.splice(dragIndex, 1);
            next.splice(targetIdx, 0, moved);
            commitBlocks(next);
            setDragIndex(null);
        }
    };

    const savePage = (status) => {
        setSaving(true);
        router.put(`/admin/pages/${page.id}/builder`, {
            title,
            slug,
            status,
            builder_json: blocks,
        }, {
            preserveScroll: true,
            onFinish: () => setSaving(false),
        });
    };

    const selectedBlock = blocks.find((b) => b.id === selectedId) || null;
    const filteredWidgets = WIDGET_LIBRARY.filter((w) =>
        w.label.toLowerCase().includes(widgetSearch.trim().toLowerCase())
    );
    const canvasWidth = viewport === 'mobile' ? 390 : viewport === 'tablet' ? 768 : '100%';

    return (
        <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', overflow: 'hidden', background: '#E6E8EB', fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif' }}>
            <Head title={`Builder: ${title} — Auliro`} />

            {/* Top Elementor-style Toolbar */}
            <header style={{ height: 48, background: '#1D2327', color: '#FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 14px', flexShrink: 0, gap: 12 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
                    <Link href="/admin/pages" style={{ color: '#C3C4C7', display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 12.5 }}>
                        <ArrowLeft size={15} /> Pages
                    </Link>
                    <input
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        style={{ background: '#2C3338', color: '#FFFFFF', border: '1px solid #3C434A', borderRadius: 3, padding: '4px 10px', fontSize: 13, width: 200 }}
                        aria-label="Page title"
                    />
                    {flash?.success && (
                        <span style={{ background: '#007017', color: '#fff', fontSize: 11, padding: '3px 8px', borderRadius: 3 }}>
                            {flash.success}
                        </span>
                    )}
                </div>

                {/* Viewport Switcher + History */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                    <button type="button" onClick={undo} disabled={history.length === 0} title="Undo" style={{ background: 'none', border: 0, color: history.length ? '#fff' : '#646970', cursor: 'pointer', padding: 6 }}><Undo2 size={16} /></button>
                    <button type="button" onClick={redo} disabled={future.length === 0} title="Redo" style={{ background: 'none', border: 0, color: future.length ? '#fff' : '#646970', cursor: 'pointer', padding: 6 }}><Redo2 size={16} /></button>
                    <span style={{ width: 1, height: 18, background: '#3C434A', margin: '0 6px' }} />
                    <button type="button" onClick={() => setViewport('desktop')} title="Desktop" style={{ background: viewport === 'desktop' ? '#3C434A' : 'none', border: 0, color: '#fff', cursor: 'pointer', padding: 6, borderRadius: 3 }}><Monitor size={16} /></button>
                    <button type="button" onClick={() => setViewport('tablet')} title="Tablet" style={{ background: viewport === 'tablet' ? '#3C434A' : 'none', border: 0, color: '#fff', cursor: 'pointer', padding: 6, borderRadius: 3 }}><Tablet size={16} /></button>
                    <button type="button" onClick={() => setViewport('mobile')} title="Mobile" style={{ background: viewport === 'mobile' ? '#3C434A' : 'none', border: 0, color: '#fff', cursor: 'pointer', padding: 6, borderRadius: 3 }}><Smartphone size={16} /></button>
                    <span style={{ width: 1, height: 18, background: '#3C434A', margin: '0 6px' }} />
                    <button type="button" onClick={() => setShowNavigator((v) => !v)} title="Navigator" style={{ background: showNavigator ? '#92003B' : 'none', border: 0, color: '#fff', cursor: 'pointer', padding: '5px 8px', borderRadius: 3, display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 12 }}>
                        <Layers size={14} /> Navigator
                    </button>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <a href={slug === 'home' ? '/' : `/pages/${slug}`} target="_blank" rel="noreferrer" style={{ color: '#C3C4C7', padding: '5px 8px', display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 12 }}>
                        <Eye size={14} /> Preview
                    </a>
                    <button type="button" onClick={() => savePage('draft')} disabled={saving} style={{ background: '#3C434A', color: '#fff', border: 0, borderRadius: 3, padding: '6px 12px', cursor: 'pointer', fontSize: 12.5 }}>
                        Save Draft
                    </button>
                    <button type="button" onClick={() => savePage('published')} disabled={saving} style={{ background: '#92003B', color: '#fff', border: 0, borderRadius: 3, padding: '6px 14px', cursor: 'pointer', fontSize: 12.5, fontWeight: 600 }}>
                        {saving ? 'Saving...' : 'Publish'}
                    </button>
                </div>
            </header>

            <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
                {/* Left Elementor-style Panel */}
                <aside style={{ width: 320, flexShrink: 0, background: '#FFFFFF', borderRight: '1px solid #C3C4C7', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                    {selectedBlock ? (
                        <>
                            <div style={{ background: '#92003B', color: '#FFFFFF', padding: '10px 14px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                <span style={{ fontWeight: 600, fontSize: 13, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                                    Edit {selectedBlock.type}
                                </span>
                                <button type="button" onClick={() => setSelectedId(null)} style={{ background: 'none', border: 0, color: '#fff', cursor: 'pointer', fontSize: 11, textDecoration: 'underline' }}>
                                    + Widgets
                                </button>
                            </div>

                            {/* Content / Style / Advanced Tabs */}
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', borderBottom: '1px solid #DCDBE0', background: '#F6F7F7' }}>
                                {['content', 'style', 'advanced'].map((t) => (
                                    <button
                                        key={t}
                                        type="button"
                                        onClick={() => setPanelTab(t)}
                                        style={{
                                            border: 0,
                                            borderBottom: panelTab === t ? '2px solid #92003B' : '2px solid transparent',
                                            background: panelTab === t ? '#FFFFFF' : 'transparent',
                                            padding: '10px 0',
                                            cursor: 'pointer',
                                            fontSize: 12,
                                            fontWeight: panelTab === t ? 600 : 400,
                                            textTransform: 'capitalize',
                                        }}
                                    >
                                        {t}
                                    </button>
                                ))}
                            </div>

                            <div style={{ flex: 1, overflowY: 'auto', padding: 14, display: 'flex', flexDirection: 'column', gap: 12, fontSize: 12.5 }}>
                                {panelTab === 'content' && (
                                    <>
                                        {selectedBlock.content?.eyebrow !== undefined && (
                                            <label>Eyebrow<input className="adm-input" value={selectedBlock.content.eyebrow} onChange={(e) => updateBlock(selectedBlock.id, 'content', 'eyebrow', e.target.value)} /></label>
                                        )}
                                        {selectedBlock.content?.heading !== undefined && (
                                            <label>Heading<input className="adm-input" value={selectedBlock.content.heading} onChange={(e) => updateBlock(selectedBlock.id, 'content', 'heading', e.target.value)} /></label>
                                        )}
                                        {selectedBlock.content?.text !== undefined && (
                                            <label>Text<input className="adm-input" value={selectedBlock.content.text} onChange={(e) => updateBlock(selectedBlock.id, 'content', 'text', e.target.value)} /></label>
                                        )}
                                        {selectedBlock.content?.subheading !== undefined && (
                                            <label>Subheading<textarea className="adm-textarea" rows="3" value={selectedBlock.content.subheading} onChange={(e) => updateBlock(selectedBlock.id, 'content', 'subheading', e.target.value)} /></label>
                                        )}
                                        {selectedBlock.content?.body !== undefined && (
                                            <label>Body Copy<textarea className="adm-textarea" rows="4" value={selectedBlock.content.body} onChange={(e) => updateBlock(selectedBlock.id, 'content', 'body', e.target.value)} /></label>
                                        )}
                                        {selectedBlock.content?.button_text !== undefined && (
                                            <label>Button Text<input className="adm-input" value={selectedBlock.content.button_text} onChange={(e) => updateBlock(selectedBlock.id, 'content', 'button_text', e.target.value)} /></label>
                                        )}
                                        {selectedBlock.content?.button_url !== undefined && (
                                            <label>Button URL<input className="adm-input" value={selectedBlock.content.button_url} onChange={(e) => updateBlock(selectedBlock.id, 'content', 'button_url', e.target.value)} /></label>
                                        )}
                                        {selectedBlock.content?.label !== undefined && (
                                            <label>Button Label<input className="adm-input" value={selectedBlock.content.label} onChange={(e) => updateBlock(selectedBlock.id, 'content', 'label', e.target.value)} /></label>
                                        )}
                                        {selectedBlock.content?.url !== undefined && (
                                            <label>Link URL<input className="adm-input" value={selectedBlock.content.url} onChange={(e) => updateBlock(selectedBlock.id, 'content', 'url', e.target.value)} /></label>
                                        )}
                                        {selectedBlock.content?.image_url !== undefined && (
                                            <div>
                                                <div style={{ marginBottom: 4 }}>Image</div>
                                                {selectedBlock.content.image_url && (
                                                    <img src={selectedBlock.content.image_url} alt="" style={{ width: '100%', maxHeight: 140, objectFit: 'cover', marginBottom: 6, border: '1px solid #ddd' }} />
                                                )}
                                                <button type="button" className="adm-btn adm-btn-secondary" style={{ width: '100%', justifyContent: 'center' }} onClick={() => setMediaPickerTarget(selectedBlock.id)}>
                                                    Choose from Media Library
                                                </button>
                                            </div>
                                        )}
                                        {selectedBlock.content?.image_position !== undefined && (
                                            <label>Image Position
                                                <select className="adm-select" value={selectedBlock.content.image_position} onChange={(e) => updateBlock(selectedBlock.id, 'content', 'image_position', e.target.value)}>
                                                    <option value="left">Left</option>
                                                    <option value="right">Right</option>
                                                </select>
                                            </label>
                                        )}
                                        {selectedBlock.content?.limit !== undefined && (
                                            <label>Products Count
                                                <input type="number" min="1" max="8" className="adm-input" value={selectedBlock.content.limit} onChange={(e) => updateBlock(selectedBlock.id, 'content', 'limit', parseInt(e.target.value, 10) || 4)} />
                                            </label>
                                        )}
                                        {selectedBlock.content?.height !== undefined && (
                                            <label>Height (px)
                                                <input type="number" min="8" max="200" className="adm-input" value={selectedBlock.content.height} onChange={(e) => updateBlock(selectedBlock.id, 'content', 'height', parseInt(e.target.value, 10) || 40)} />
                                            </label>
                                        )}
                                        {selectedBlock.content?.show_divider !== undefined && (
                                            <label style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                                                <input type="checkbox" checked={Boolean(selectedBlock.content.show_divider)} onChange={(e) => updateBlock(selectedBlock.id, 'content', 'show_divider', e.target.checked)} />
                                                Show Divider Line
                                            </label>
                                        )}
                                    </>
                                )}

                                {panelTab === 'style' && (
                                    <>
                                        <label>Background Color
                                            <input type="color" className="adm-input" style={{ height: 38 }} value={selectedBlock.style?.bg_color && selectedBlock.style.bg_color !== 'transparent' ? selectedBlock.style.bg_color : '#ffffff'} onChange={(e) => updateBlock(selectedBlock.id, 'style', 'bg_color', e.target.value)} />
                                        </label>
                                        <label>Text Color
                                            <input type="color" className="adm-input" style={{ height: 38 }} value={selectedBlock.style?.text_color || '#141716'} onChange={(e) => updateBlock(selectedBlock.id, 'style', 'text_color', e.target.value)} />
                                        </label>
                                        <label>Accent / Button Color
                                            <input type="color" className="adm-input" style={{ height: 38 }} value={selectedBlock.style?.accent_color || '#0B5D43'} onChange={(e) => updateBlock(selectedBlock.id, 'style', 'accent_color', e.target.value)} />
                                        </label>
                                        <label>Alignment
                                            <select className="adm-select" value={selectedBlock.style?.align || 'left'} onChange={(e) => updateBlock(selectedBlock.id, 'style', 'align', e.target.value)}>
                                                <option value="left">Left</option>
                                                <option value="center">Center</option>
                                                <option value="right">Right</option>
                                            </select>
                                        </label>
                                    </>
                                )}

                                {panelTab === 'advanced' && (
                                    <>
                                        <label>Vertical Padding (px)
                                            <input type="number" min="0" max="160" className="adm-input" value={selectedBlock.advanced?.padding_y ?? 48} onChange={(e) => updateBlock(selectedBlock.id, 'advanced', 'padding_y', parseInt(e.target.value, 10) || 0)} />
                                        </label>
                                        <label>Content Max Width (px)
                                            <input type="number" min="480" max="1480" className="adm-input" value={selectedBlock.advanced?.max_width ?? 1280} onChange={(e) => updateBlock(selectedBlock.id, 'advanced', 'max_width', parseInt(e.target.value, 10) || 1280)} />
                                        </label>
                                        <label>Page URL Slug
                                            <input className="adm-input" value={slug} onChange={(e) => setSlug(e.target.value)} />
                                        </label>
                                    </>
                                )}
                            </div>
                        </>
                    ) : (
                        <>
                            <div style={{ background: '#92003B', color: '#FFFFFF', padding: '10px 14px', fontWeight: 600, fontSize: 13 }}>
                                Elements (Drag or Click)
                            </div>
                            <div style={{ padding: 10, borderBottom: '1px solid #DCDBE0' }}>
                                <input className="adm-input" placeholder="Search Widget..." value={widgetSearch} onChange={(e) => setWidgetSearch(e.target.value)} />
                            </div>
                            <div style={{ flex: 1, overflowY: 'auto', padding: 12 }}>
                                {['Basic', 'Pro', 'Store'].map((grp) => {
                                    const list = filteredWidgets.filter((w) => w.group === grp);
                                    if (list.length === 0) return null;
                                    return (
                                        <div key={grp} style={{ marginBottom: 16 }}>
                                            <div style={{ fontSize: 11, fontWeight: 600, color: '#646970', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 8 }}>
                                                {grp}
                                            </div>
                                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                                                {list.map((w) => {
                                                    const Icon = w.icon;
                                                    return (
                                                        <button
                                                            key={w.type}
                                                            type="button"
                                                            draggable
                                                            onDragStart={() => setDragWidget(w.type)}
                                                            onDragEnd={() => setDragWidget(null)}
                                                            onClick={() => addWidget(w.type)}
                                                            style={{
                                                                background: '#F6F7F7',
                                                                border: '1px solid #DCDBE0',
                                                                borderRadius: 3,
                                                                padding: '14px 8px',
                                                                cursor: 'grab',
                                                                display: 'flex',
                                                                flexDirection: 'column',
                                                                alignItems: 'center',
                                                                gap: 6,
                                                                fontSize: 12,
                                                                color: '#1D2327',
                                                            }}
                                                        >
                                                            <Icon size={18} color="#92003B" />
                                                            <span>{w.label}</span>
                                                        </button>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </>
                    )}
                </aside>

                {/* Live Drag-and-Drop Canvas */}
                <main
                    style={{ flex: 1, overflowY: 'auto', padding: viewport === 'desktop' ? 20 : 28, display: 'flex', justifyContent: 'center' }}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => handleCanvasDrop(e, blocks.length)}
                >
                    <div
                        style={{
                            width: canvasWidth,
                            maxWidth: '100%',
                            minHeight: 'calc(100vh - 96px)',
                            background: '#FBFBF9',
                            boxShadow: '0 4px 24px rgba(0,0,0,0.12)',
                            transition: 'width 0.25s ease',
                        }}
                    >
                        {blocks.length === 0 ? (
                            <div style={{ margin: 32, padding: 64, border: '3px dashed #C3C4C7', textAlign: 'center', color: '#646970' }}>
                                <p style={{ fontSize: 16, marginBottom: 8 }}>Drag widgets here or click any widget on the left panel</p>
                                <button type="button" className="adm-btn" onClick={() => addWidget('hero')}>+ Add Hero Section</button>
                            </div>
                        ) : (
                            blocks.map((block, idx) => {
                                const isSel = selectedId === block.id;
                                return (
                                    <div
                                        key={block.id}
                                        draggable
                                        onDragStart={() => setDragIndex(idx)}
                                        onDragOver={(e) => e.preventDefault()}
                                        onDrop={(e) => { e.stopPropagation(); handleCanvasDrop(e, idx); }}
                                        onClick={() => { setSelectedId(block.id); setPanelTab('content'); }}
                                        style={{
                                            position: 'relative',
                                            outline: isSel ? '2px solid #92003B' : '1px dashed transparent',
                                            outlineOffset: -2,
                                            cursor: 'pointer',
                                        }}
                                    >
                                        <div
                                            style={{
                                                position: 'absolute',
                                                top: 4,
                                                right: 6,
                                                zIndex: 20,
                                                display: 'flex',
                                                gap: 3,
                                                background: '#92003B',
                                                padding: '3px 5px',
                                                borderRadius: 3,
                                                opacity: isSel ? 1 : 0.85,
                                            }}
                                            onClick={(e) => e.stopPropagation()}
                                        >
                                            <span title="Drag to reorder" style={{ color: '#fff', display: 'inline-flex', padding: 2, cursor: 'grab' }}><GripVertical size={13} /></span>
                                            <button type="button" onClick={() => moveBlock(idx, -1)} style={{ border: 0, background: 'none', color: '#fff', cursor: 'pointer', padding: 2 }} title="Move up"><ArrowUp size={13} /></button>
                                            <button type="button" onClick={() => moveBlock(idx, 1)} style={{ border: 0, background: 'none', color: '#fff', cursor: 'pointer', padding: 2 }} title="Move down"><ArrowDown size={13} /></button>
                                            <button type="button" onClick={() => duplicateBlock(idx)} style={{ border: 0, background: 'none', color: '#fff', cursor: 'pointer', padding: 2 }} title="Duplicate"><Copy size={13} /></button>
                                            <button type="button" onClick={() => removeBlock(block.id)} style={{ border: 0, background: 'none', color: '#fff', cursor: 'pointer', padding: 2 }} title="Delete"><Trash2 size={13} /></button>
                                        </div>

                                        <PageBuilderRenderer blocks={[block]} products={sampleProducts} interactive={false} />
                                    </div>
                                );
                            })
                        )}
                    </div>
                </main>

                {/* Optional Navigator Tree */}
                {showNavigator && (
                    <aside style={{ width: 220, background: '#FFFFFF', borderLeft: '1px solid #C3C4C7', padding: 10, overflowY: 'auto', flexShrink: 0 }}>
                        <div style={{ fontWeight: 600, fontSize: 12, textTransform: 'uppercase', marginBottom: 8, display: 'flex', justifyContent: 'space-between' }}>
                            <span>Navigator</span>
                            <button type="button" onClick={() => setShowNavigator(false)} style={{ border: 0, background: 'none', cursor: 'pointer' }}><X size={14} /></button>
                        </div>
                        {blocks.map((b, idx) => (
                            <div
                                key={b.id}
                                onClick={() => setSelectedId(b.id)}
                                style={{
                                    padding: '7px 8px',
                                    marginBottom: 4,
                                    border: selectedId === b.id ? '1px solid #92003B' : '1px solid #DCDBE0',
                                    background: selectedId === b.id ? '#FDF2F6' : '#F6F7F7',
                                    cursor: 'pointer',
                                    fontSize: 12,
                                    textTransform: 'capitalize',
                                }}
                            >
                                {idx + 1}. {b.type}
                            </div>
                        ))}
                    </aside>
                )}
            </div>

            {/* Media Library Picker Modal */}
            {mediaPickerTarget && (
                <div className="adm-modal-backdrop" onClick={() => setMediaPickerTarget(null)}>
                    <div className="adm-modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 820 }}>
                        <div className="adm-modal-head">
                            <span>Select Image from Media Library</span>
                            <button type="button" onClick={() => setMediaPickerTarget(null)} style={{ border: 0, background: 'none', cursor: 'pointer' }}><X size={18} /></button>
                        </div>
                        <div style={{ padding: 16, overflowY: 'auto', maxHeight: '72vh' }}>
                            <div className="adm-media-grid">
                                {mediaList.map((m) => (
                                    <button
                                        key={m.id}
                                        type="button"
                                        className="adm-media-tile"
                                        onClick={() => {
                                            updateBlock(mediaPickerTarget, 'content', 'image_url', m.url);
                                            setMediaPickerTarget(null);
                                        }}
                                    >
                                        <img src={m.url} alt={m.alt_text} loading="lazy" />
                                        <span className="adm-media-tile-label">{m.filename}</span>
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
