import React, { useState } from 'react';
import { Head, Link, router, useForm } from '@inertiajs/react';
import {
    Box, ExternalLink, Image as ImageIcon, Layers, Link2, List, Package,
    Settings, SlidersHorizontal, Trash2, Truck, X,
} from 'lucide-react';
import AdminLayout from '../../../Layouts/AdminLayout';
import RichTextEditor from '../../../Components/RichTextEditor';

const TABS = [
    { id: 'general', label: 'General', icon: Settings },
    { id: 'inventory', label: 'Inventory', icon: Box },
    { id: 'shipping', label: 'Shipping', icon: Truck },
    { id: 'attributes', label: 'Attributes', icon: List },
    { id: 'variations', label: 'Variations', icon: Layers, variableOnly: true },
    { id: 'advanced', label: 'Advanced', icon: SlidersHorizontal },
];

export default function ProductEdit({ product, categories = [], brands = [], attributes = [], mediaList = [] }) {
    const isEdit = Boolean(product);
    const [activeTab, setActiveTab] = useState('general');
    const [showSchedule, setShowSchedule] = useState(Boolean(product?.sale_starts_at || product?.sale_ends_at));
    const [mediaModal, setMediaModal] = useState(null); // 'featured' | 'gallery' | { variantIdx }
    const [featuredPreview, setFeaturedPreview] = useState(product?.featured_image_url || '');
    const [galleryItems, setGalleryItems] = useState(product?.gallery_items || []);
    const [editingSlug, setEditingSlug] = useState(false);
    const [expandedVariants, setExpandedVariants] = useState({});
    const [bulkAction, setBulkAction] = useState('');
    const [selectedGlobalAttrs, setSelectedGlobalAttrs] = useState({}); // { attrSlug: [termName, ...] }

    const toggleGlobalTerm = (attrSlug, termName) => {
        setSelectedGlobalAttrs((prev) => {
            const current = prev[attrSlug] || [];
            const next = current.includes(termName)
                ? current.filter((t) => t !== termName)
                : [...current, termName];
            return { ...prev, [attrSlug]: next };
        });
    };

    const setAllGlobalTerms = (attr) => {
        setSelectedGlobalAttrs((prev) => ({
            ...prev,
            [attr.slug]: (attr.terms || []).map((t) => t.name),
        }));
    };

    const clearGlobalTerms = (attrSlug) => {
        setSelectedGlobalAttrs((prev) => ({ ...prev, [attrSlug]: [] }));
    };

    const toggleVariantExpand = (idx) => {
        setExpandedVariants((prev) => ({ ...prev, [idx]: !prev[idx] }));
    };

    const expandAllVariants = (open) => {
        const next = {};
        form.data.variants.forEach((_, idx) => { next[idx] = open; });
        setExpandedVariants(next);
    };

    const runBulkAction = () => {
        if (!bulkAction || form.data.variants.length === 0) return;
        if (bulkAction === 'delete_all') {
            if (confirm(`Delete all ${form.data.variants.length} variations?`)) {
                form.setData('variants', []);
            }
            setBulkAction('');
            return;
        }
        if (bulkAction === 'set_regular_price') {
            const val = window.prompt('Enter Regular price (৳) for ALL variations:', form.data.regular_price || '');
            if (val !== null && val !== '') {
                form.setData('variants', form.data.variants.map((v) => ({ ...v, regular_price: val })));
            }
        } else if (bulkAction === 'set_sale_price') {
            const val = window.prompt('Enter Sale price (৳) for ALL variations (leave blank to clear):', '');
            if (val !== null) {
                form.setData('variants', form.data.variants.map((v) => ({ ...v, sale_price: val })));
            }
        } else if (bulkAction === 'set_stock_qty') {
            const val = window.prompt('Enter Stock quantity for ALL variations:', '10');
            if (val !== null && val !== '') {
                const qty = parseInt(val, 10) || 0;
                form.setData('variants', form.data.variants.map((v) => ({ ...v, manage_stock: true, stock_quantity: qty, stock_status: qty > 0 ? 'instock' : 'outofstock' })));
            }
        } else if (bulkAction === 'status_instock') {
            form.setData('variants', form.data.variants.map((v) => ({ ...v, stock_status: 'instock' })));
        } else if (bulkAction === 'status_outofstock') {
            form.setData('variants', form.data.variants.map((v) => ({ ...v, stock_status: 'outofstock' })));
        } else if (bulkAction === 'enable_all') {
            form.setData('variants', form.data.variants.map((v) => ({ ...v, is_active: true })));
        }
        setBulkAction('');
    };

    const form = useForm({
        title: product?.title || '',
        title_bn: product?.title_bn || '',
        slug: product?.slug || '',
        type: product?.type || 'simple',
        status: product?.status || 'published',
        visibility: product?.visibility || 'visible',
        sku: product?.sku || '',
        gtin: product?.gtin || '',
        brand_id: product?.brand_id || '',
        short_description: product?.short_description || '',
        description: product?.description || '',
        regular_price: product?.regular_price || '',
        sale_price: product?.sale_price || '',
        sale_starts_at: product?.sale_starts_at || '',
        sale_ends_at: product?.sale_ends_at || '',
        tax_status: product?.tax_status || 'taxable',
        tax_class: product?.tax_class || 'standard',
        manage_stock: product?.manage_stock ?? false,
        stock_quantity: product?.stock_quantity ?? 0,
        low_stock_threshold: product?.low_stock_threshold ?? 3,
        stock_status: product?.stock_status || 'instock',
        backorders: product?.backorders || 'no',
        sold_individually: product?.sold_individually ?? false,
        weight_grams: product?.weight_grams ?? '',
        length_mm: product?.length_mm ?? '',
        width_mm: product?.width_mm ?? '',
        height_mm: product?.height_mm ?? '',
        shipping_class: product?.shipping_class || '',
        is_virtual: product?.is_virtual ?? false,
        is_downloadable: product?.is_downloadable ?? false,
        is_featured: product?.is_featured ?? false,
        purchase_note: product?.purchase_note || '',
        external_url: product?.external_url || '',
        button_text: product?.button_text || '',
        menu_order: product?.menu_order ?? 0,
        fabric: product?.fabric || '',
        fit: product?.fit || '',
        care: product?.care || '',
        custom_attributes: product?.custom_attributes || [],
        featured_media_id: product?.featured_media_id || null,
        gallery_ids: product?.gallery_ids || [],
        category_ids: product?.category_ids || [],
        tags_text: product?.tags_text || '',
        variants: product?.variants || [],
    });

    const toggleCategory = (id) => {
        const exists = form.data.category_ids.includes(id);
        form.setData('category_ids', exists ? form.data.category_ids.filter((c) => c !== id) : [...form.data.category_ids, id]);
    };

    const pickMedia = (m) => {
        if (mediaModal === 'featured') {
            form.setData('featured_media_id', m.id);
            setFeaturedPreview(m.url);
        } else if (mediaModal === 'gallery') {
            if (!galleryItems.some((g) => g.id === m.id)) {
                const next = [...galleryItems, m];
                setGalleryItems(next);
                form.setData('gallery_ids', next.map((g) => g.id));
            }
        } else if (mediaModal && typeof mediaModal === 'object' && mediaModal.variantIdx !== undefined) {
            const next = [...form.data.variants];
            next[mediaModal.variantIdx] = { ...next[mediaModal.variantIdx], media_id: m.id, image_url: m.url };
            form.setData('variants', next);
        }
        setMediaModal(null);
    };

    const removeGalleryItem = (id) => {
        const next = galleryItems.filter((g) => g.id !== id);
        setGalleryItems(next);
        form.setData('gallery_ids', next.map((g) => g.id));
    };

    const addVariantRow = () => {
        form.setData('variants', [
            ...form.data.variants,
            { sku: '', title: '', regular_price: form.data.regular_price, sale_price: '', manage_stock: true, stock_quantity: 10, stock_status: 'instock', weight_grams: '', media_id: null, image_url: '', is_active: true },
        ]);
    };

    const updateVariant = (idx, key, val) => {
        const next = [...form.data.variants];
        next[idx] = { ...next[idx], [key]: val };
        form.setData('variants', next);
    };

    const removeVariant = (idx) => {
        form.setData('variants', form.data.variants.filter((_, i) => i !== idx));
    };

    const addCustomAttribute = () => {
        form.setData('custom_attributes', [
            ...form.data.custom_attributes,
            { name: '', values: '', visible: true, used_for_variations: form.data.type === 'variable' },
        ]);
    };

    const updateCustomAttr = (idx, key, val) => {
        const next = [...form.data.custom_attributes];
        next[idx] = { ...next[idx], [key]: val };
        form.setData('custom_attributes', next);
    };

    const removeCustomAttr = (idx) => {
        form.setData('custom_attributes', form.data.custom_attributes.filter((_, i) => i !== idx));
    };

    const generateVariationsFromCustom = () => {
        // Combine BOTH selected global attribute terms (Color, Size, etc.) AND custom product attributes
        const globalGroups = Object.values(selectedGlobalAttrs).filter((arr) => arr.length > 0);
        const customGroups = form.data.custom_attributes
            .filter((a) => a.used_for_variations && a.name.trim() && a.values.trim())
            .map((a) => a.values.split(/[|,]/).map((v) => v.trim()).filter(Boolean))
            .filter((arr) => arr.length > 0);

        const usable = [...globalGroups, ...customGroups];
        if (usable.length === 0) {
            window.alert('Please select at least one global attribute term (e.g. Color/Size) or add a custom attribute marked "Used for variations" first.');
            return;
        }

        const combos = usable.reduce((acc, vals) => acc.flatMap((prefix) => vals.map((v) => [...prefix, v])), [[]]);
        if (combos.length > 50 && !window.confirm(`This will generate up to ${combos.length} combinations (capped at 50). Continue?`)) {
            return;
        }

        const existingTitles = new Set(form.data.variants.map((v) => String(v.title || '').trim().toLowerCase()));
        const limited = combos.slice(0, 50);
        const generated = limited
            .map((parts) => parts.join(' / '))
            .filter((title) => !existingTitles.has(title.toLowerCase()))
            .map((title, idx) => ({
                sku: `${form.data.sku || 'VAR'}-${form.data.variants.length + idx + 1}`,
                title,
                regular_price: form.data.regular_price,
                sale_price: '',
                manage_stock: true,
                stock_quantity: 10,
                stock_status: 'instock',
                weight_grams: '',
                media_id: null,
                image_url: '',
                is_active: true,
            }));

        form.setData('variants', [...form.data.variants, ...generated]);
        setActiveTab('variations');
    };

    const addAnyWildcardVariation = () => {
        const attrNames = [
            ...attributes.filter((a) => (selectedGlobalAttrs[a.slug] || []).length > 0).map((a) => `Any ${a.name}`),
            ...form.data.custom_attributes.filter((a) => a.used_for_variations && a.name.trim()).map((a) => `Any ${a.name.trim()}`),
        ];
        const title = attrNames.length > 0 ? attrNames.join(' / ') : 'Any Size / Any Color';
        const newIdx = form.data.variants.length;
        form.setData('variants', [
            ...form.data.variants,
            {
                sku: `${form.data.sku || 'VAR'}-ANY-${newIdx + 1}`,
                title,
                regular_price: form.data.regular_price,
                sale_price: '',
                manage_stock: true,
                stock_quantity: 10,
                stock_status: 'instock',
                weight_grams: '',
                media_id: null,
                image_url: '',
                is_active: true,
            },
        ]);
        setExpandedVariants((prev) => ({ ...prev, [newIdx]: true }));
    };

    const submit = (e) => {
        e.preventDefault();
        if (isEdit) {
            form.put(`/admin/products/${product.id}`, { preserveScroll: true });
        } else {
            form.post('/admin/products');
        }
    };

    return (
        <AdminLayout title={isEdit ? 'Edit product' : 'Add new product'}>
            <Head title={`${isEdit ? 'Edit' : 'Add New'} Product — Auliro Admin`} />

            <form onSubmit={submit} style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 290px', gap: 18, alignItems: 'start' }}>
                {/* MAIN COLUMN */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                    {/* Title & Permalink */}
                    <div>
                        <input
                            className="adm-input"
                            placeholder="Product name"
                            style={{ fontSize: 19, padding: '9px 12px', fontWeight: 500 }}
                            value={form.data.title}
                            onChange={(e) => form.setData('title', e.target.value)}
                            required
                        />
                        {form.errors.title && <div style={{ color: 'var(--adm-danger)', fontSize: 12, marginTop: 4 }}>{form.errors.title}</div>}

                        <div style={{ fontSize: 12, color: 'var(--adm-muted)', marginTop: 6, display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                            <Link2 size={13} />
                            <span>Permalink:</span>
                            <code>/products/{form.data.slug || 'auto-generated'}</code>
                            <button type="button" onClick={() => setEditingSlug((v) => !v)} className="adm-btn adm-btn-secondary" style={{ padding: '2px 7px', fontSize: 11 }}>
                                {editingSlug ? 'Done' : 'Edit'}
                            </button>
                            {editingSlug && (
                                <input className="adm-input" style={{ width: 220, padding: '3px 8px' }} value={form.data.slug} onChange={(e) => form.setData('slug', e.target.value)} placeholder="custom-slug" />
                            )}
                        </div>
                    </div>

                    {/* Product Description (WordPress Visual / Code Editor) */}
                    <div className="adm-panel" style={{ marginBottom: 0 }}>
                        <div className="adm-panel-head">
                            <span>Product description</span>
                        </div>
                        <div className="adm-panel-body" style={{ padding: 0 }}>
                            <RichTextEditor
                                value={form.data.description}
                                onChange={(html) => form.setData('description', html)}
                                onInsertMedia={() => setMediaModal('gallery')}
                                minHeight={240}
                                placeholder="Write full product description, craftsmanship details, sizing notes..."
                            />
                        </div>
                    </div>

                    {/* CLASSIC WOOCOMMERCE PRODUCT DATA BOX */}
                    <div className="adm-panel" style={{ marginBottom: 0 }}>
                        <div className="adm-panel-head" style={{ flexWrap: 'wrap', gap: 10 }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                                <span>Product data —</span>
                                <select
                                    className="adm-select"
                                    style={{ width: 170, padding: '3px 8px' }}
                                    value={form.data.type}
                                    onChange={(e) => {
                                        const nextType = e.target.value;
                                        form.setData('type', nextType);
                                        if (nextType === 'variable') setActiveTab('variations');
                                        else if (activeTab === 'variations') setActiveTab('general');
                                    }}
                                >
                                    <option value="simple">Simple product</option>
                                    <option value="variable">Variable product</option>
                                    <option value="grouped">Grouped product</option>
                                    <option value="external">External/Affiliate product</option>
                                </select>
                                <label style={{ fontWeight: 400, display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 12 }}>
                                    <input type="checkbox" checked={form.data.is_virtual} onChange={(e) => form.setData('is_virtual', e.target.checked)} />
                                    Virtual
                                </label>
                                <label style={{ fontWeight: 400, display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 12 }}>
                                    <input type="checkbox" checked={form.data.is_downloadable} onChange={(e) => form.setData('is_downloadable', e.target.checked)} />
                                    Downloadable
                                </label>
                            </div>
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '170px minmax(0, 1fr)', minHeight: 260 }}>
                            {/* Left Vertical Tab Rail */}
                            <div style={{ background: '#FAFAFA', borderRight: '1px solid #DCDBE0' }}>
                                {TABS.filter((t) => !t.variableOnly || form.data.type === 'variable').map((tab) => {
                                    const Icon = tab.icon;
                                    const active = activeTab === tab.id;
                                    return (
                                        <button
                                            key={tab.id}
                                            type="button"
                                            onClick={() => setActiveTab(tab.id)}
                                            style={{
                                                width: '100%',
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: 8,
                                                padding: '10px 12px',
                                                border: 0,
                                                borderBottom: '1px solid #EEEEEE',
                                                background: active ? '#EEEEEE' : 'transparent',
                                                color: active ? '#1D2327' : '#2271B1',
                                                fontWeight: active ? 600 : 400,
                                                cursor: 'pointer',
                                                fontSize: 12.5,
                                                textAlign: 'left',
                                            }}
                                        >
                                            <Icon size={14} />
                                            <span>{tab.label}</span>
                                        </button>
                                    );
                                })}
                            </div>

                            {/* Tab Content */}
                            <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 12, fontSize: 13 }}>
                                {activeTab === 'general' && (
                                    <>
                                        {form.data.type === 'external' && (
                                            <>
                                                <div style={{ display: 'grid', gridTemplateColumns: '150px 1fr', alignItems: 'center', gap: 10 }}>
                                                    <label>Product URL</label>
                                                    <input className="adm-input" placeholder="https://..." value={form.data.external_url} onChange={(e) => form.setData('external_url', e.target.value)} />
                                                </div>
                                                <div style={{ display: 'grid', gridTemplateColumns: '150px 1fr', alignItems: 'center', gap: 10 }}>
                                                    <label>Button text</label>
                                                    <input className="adm-input" placeholder="Buy product" value={form.data.button_text} onChange={(e) => form.setData('button_text', e.target.value)} />
                                                </div>
                                            </>
                                        )}
                                        <div style={{ display: 'grid', gridTemplateColumns: '150px 1fr', alignItems: 'center', gap: 10 }}>
                                            <label>Regular price (৳) *</label>
                                            <input type="number" step="0.01" className="adm-input" style={{ maxWidth: 220 }} value={form.data.regular_price} onChange={(e) => form.setData('regular_price', e.target.value)} required />
                                        </div>
                                        <div style={{ display: 'grid', gridTemplateColumns: '150px 1fr', alignItems: 'center', gap: 10 }}>
                                            <label>Sale price (৳)</label>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                                <input type="number" step="0.01" className="adm-input" style={{ maxWidth: 220 }} value={form.data.sale_price} onChange={(e) => form.setData('sale_price', e.target.value)} />
                                                <button type="button" onClick={() => setShowSchedule((v) => !v)} style={{ border: 0, background: 'none', color: '#2271B1', cursor: 'pointer', fontSize: 12, textDecoration: 'underline' }}>
                                                    {showSchedule ? 'Cancel' : 'Schedule'}
                                                </button>
                                            </div>
                                        </div>
                                        {showSchedule && (
                                            <div style={{ display: 'grid', gridTemplateColumns: '150px 1fr', gap: 10 }}>
                                                <label>Sale price dates</label>
                                                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                                                    <input type="datetime-local" className="adm-input" style={{ width: 'auto' }} value={form.data.sale_starts_at} onChange={(e) => form.setData('sale_starts_at', e.target.value)} />
                                                    <input type="datetime-local" className="adm-input" style={{ width: 'auto' }} value={form.data.sale_ends_at} onChange={(e) => form.setData('sale_ends_at', e.target.value)} />
                                                </div>
                                            </div>
                                        )}
                                        <div style={{ display: 'grid', gridTemplateColumns: '150px 1fr', alignItems: 'center', gap: 10 }}>
                                            <label>Tax status</label>
                                            <select className="adm-select" style={{ maxWidth: 220 }} value={form.data.tax_status} onChange={(e) => form.setData('tax_status', e.target.value)}>
                                                <option value="taxable">Taxable</option>
                                                <option value="shipping">Shipping only</option>
                                                <option value="none">None</option>
                                            </select>
                                        </div>
                                        <div style={{ display: 'grid', gridTemplateColumns: '150px 1fr', alignItems: 'center', gap: 10 }}>
                                            <label>Bangla Title</label>
                                            <input className="adm-input" style={{ maxWidth: 320 }} value={form.data.title_bn} onChange={(e) => form.setData('title_bn', e.target.value)} />
                                        </div>
                                    </>
                                )}

                                {activeTab === 'inventory' && (
                                    <>
                                        <div style={{ display: 'grid', gridTemplateColumns: '150px 1fr', alignItems: 'center', gap: 10 }}>
                                            <label>SKU</label>
                                            <input className="adm-input" style={{ maxWidth: 240 }} value={form.data.sku} onChange={(e) => form.setData('sku', e.target.value)} />
                                        </div>
                                        <div style={{ display: 'grid', gridTemplateColumns: '150px 1fr', alignItems: 'center', gap: 10 }}>
                                            <label>GTIN / UPC / EAN</label>
                                            <input className="adm-input" style={{ maxWidth: 240 }} value={form.data.gtin} onChange={(e) => form.setData('gtin', e.target.value)} />
                                        </div>
                                        <div style={{ display: 'grid', gridTemplateColumns: '150px 1fr', alignItems: 'center', gap: 10 }}>
                                            <label>Stock management</label>
                                            <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                                                <input type="checkbox" checked={form.data.manage_stock} onChange={(e) => form.setData('manage_stock', e.target.checked)} />
                                                Track stock quantity for this product
                                            </label>
                                        </div>
                                        {form.data.manage_stock ? (
                                            <>
                                                <div style={{ display: 'grid', gridTemplateColumns: '150px 1fr', alignItems: 'center', gap: 10 }}>
                                                    <label>Quantity</label>
                                                    <input type="number" className="adm-input" style={{ maxWidth: 120 }} value={form.data.stock_quantity} onChange={(e) => form.setData('stock_quantity', parseInt(e.target.value, 10) || 0)} />
                                                </div>
                                                <div style={{ display: 'grid', gridTemplateColumns: '150px 1fr', alignItems: 'center', gap: 10 }}>
                                                    <label>Allow backorders?</label>
                                                    <select className="adm-select" style={{ maxWidth: 220 }} value={form.data.backorders} onChange={(e) => form.setData('backorders', e.target.value)}>
                                                        <option value="no">Do not allow</option>
                                                        <option value="notify">Allow, but notify customer</option>
                                                        <option value="yes">Allow</option>
                                                    </select>
                                                </div>
                                                <div style={{ display: 'grid', gridTemplateColumns: '150px 1fr', alignItems: 'center', gap: 10 }}>
                                                    <label>Low stock threshold</label>
                                                    <input type="number" className="adm-input" style={{ maxWidth: 120 }} value={form.data.low_stock_threshold} onChange={(e) => form.setData('low_stock_threshold', parseInt(e.target.value, 10) || 0)} />
                                                </div>
                                            </>
                                        ) : (
                                            <div style={{ display: 'grid', gridTemplateColumns: '150px 1fr', alignItems: 'center', gap: 10 }}>
                                                <label>Stock status</label>
                                                <select className="adm-select" style={{ maxWidth: 220 }} value={form.data.stock_status} onChange={(e) => form.setData('stock_status', e.target.value)}>
                                                    <option value="instock">In stock</option>
                                                    <option value="outofstock">Out of stock</option>
                                                    <option value="onbackorder">On backorder</option>
                                                </select>
                                            </div>
                                        )}
                                        <div style={{ display: 'grid', gridTemplateColumns: '150px 1fr', alignItems: 'center', gap: 10 }}>
                                            <label>Sold individually</label>
                                            <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                                                <input type="checkbox" checked={form.data.sold_individually} onChange={(e) => form.setData('sold_individually', e.target.checked)} />
                                                Limit purchases to 1 item per order
                                            </label>
                                        </div>
                                    </>
                                )}

                                {activeTab === 'shipping' && (
                                    <>
                                        <div style={{ display: 'grid', gridTemplateColumns: '150px 1fr', alignItems: 'center', gap: 10 }}>
                                            <label>Weight (grams)</label>
                                            <input type="number" className="adm-input" style={{ maxWidth: 160 }} placeholder="e.g. 500 (= 0.5 kg)" value={form.data.weight_grams} onChange={(e) => form.setData('weight_grams', e.target.value)} />
                                        </div>
                                        <div style={{ display: 'grid', gridTemplateColumns: '150px 1fr', alignItems: 'center', gap: 10 }}>
                                            <label>Dimensions (mm)</label>
                                            <div style={{ display: 'flex', gap: 6 }}>
                                                <input type="number" className="adm-input" placeholder="Length" style={{ width: 90 }} value={form.data.length_mm} onChange={(e) => form.setData('length_mm', e.target.value)} />
                                                <input type="number" className="adm-input" placeholder="Width" style={{ width: 90 }} value={form.data.width_mm} onChange={(e) => form.setData('width_mm', e.target.value)} />
                                                <input type="number" className="adm-input" placeholder="Height" style={{ width: 90 }} value={form.data.height_mm} onChange={(e) => form.setData('height_mm', e.target.value)} />
                                            </div>
                                        </div>
                                        <div style={{ display: 'grid', gridTemplateColumns: '150px 1fr', alignItems: 'center', gap: 10 }}>
                                            <label>Fabric / Fit / Care</label>
                                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                                                <input className="adm-input" placeholder="Fabric" value={form.data.fabric} onChange={(e) => form.setData('fabric', e.target.value)} />
                                                <input className="adm-input" placeholder="Fit" value={form.data.fit} onChange={(e) => form.setData('fit', e.target.value)} />
                                                <input className="adm-input" style={{ gridColumn: '1 / -1' }} placeholder="Care instructions" value={form.data.care} onChange={(e) => form.setData('care', e.target.value)} />
                                            </div>
                                        </div>
                                    </>
                                )}

                                {activeTab === 'attributes' && (
                                    <div>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
                                            <div>
                                                <strong>Custom product attributes</strong>
                                                <div style={{ fontSize: 11.5, color: 'var(--adm-muted)' }}>
                                                    Saved ONLY for this product — will NOT be added to global Products → Attributes.
                                                </div>
                                            </div>
                                            <button type="button" className="adm-btn" style={{ padding: '5px 10px', fontSize: 12 }} onClick={addCustomAttribute}>
                                                + Add custom attribute
                                            </button>
                                        </div>

                                        {form.data.custom_attributes.length > 0 && (
                                            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 16 }}>
                                                {form.data.custom_attributes.map((ca, idx) => (
                                                    <div key={idx} style={{ border: '1px solid #C3C4C7', background: '#FFFFFF', padding: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
                                                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr auto', gap: 8, alignItems: 'center' }}>
                                                            <input
                                                                className="adm-input"
                                                                placeholder="Name (e.g. Collar Style)"
                                                                value={ca.name || ''}
                                                                onChange={(e) => updateCustomAttr(idx, 'name', e.target.value)}
                                                            />
                                                            <input
                                                                className="adm-input"
                                                                placeholder='Enter values separated by "|" (e.g. Round | V-Neck | Band)'
                                                                value={ca.values || ''}
                                                                onChange={(e) => updateCustomAttr(idx, 'values', e.target.value)}
                                                            />
                                                            <button type="button" onClick={() => removeCustomAttr(idx)} style={{ border: 0, background: 'none', color: 'var(--adm-danger)', cursor: 'pointer' }} title="Remove">
                                                                <Trash2 size={15} />
                                                            </button>
                                                        </div>
                                                        <div style={{ display: 'flex', gap: 16, fontSize: 12 }}>
                                                            <label style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                                                                <input type="checkbox" checked={Boolean(ca.visible)} onChange={(e) => updateCustomAttr(idx, 'visible', e.target.checked)} />
                                                                Visible on the product page
                                                            </label>
                                                            <label style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                                                                <input type="checkbox" checked={Boolean(ca.used_for_variations)} onChange={(e) => updateCustomAttr(idx, 'used_for_variations', e.target.checked)} />
                                                                Used for variations
                                                            </label>
                                                        </div>
                                                    </div>
                                                ))}

                                                {form.data.type === 'variable' && form.data.custom_attributes.some((a) => a.used_for_variations && a.values?.trim()) && (
                                                    <div>
                                                        <button type="button" className="adm-btn adm-btn-secondary" onClick={generateVariationsFromCustom}>
                                                            Generate variations from custom attributes →
                                                        </button>
                                                    </div>
                                                )}
                                            </div>
                                        )}

                                        <div style={{ borderTop: '1px solid #DCDBE0', paddingTop: 12, display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                                            <span style={{ color: 'var(--adm-muted)', fontSize: 12.5 }}>Global store attributes (shared across all products):</span>
                                            <Link href="/admin/products/attributes" className="adm-btn adm-btn-secondary" style={{ padding: '4px 10px', fontSize: 12 }}>
                                                Manage Global Attributes
                                            </Link>
                                        </div>
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                                            {attributes.map((attr) => {
                                                const picked = selectedGlobalAttrs[attr.slug] || [];
                                                return (
                                                    <div key={attr.id} style={{ border: '1px solid #DCDBE0', padding: 10, background: '#FAFAFA' }}>
                                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                                                            <div>
                                                                <strong>{attr.name}</strong>{' '}
                                                                <span style={{ color: 'var(--adm-muted)', fontSize: 11 }}>
                                                                    ({picked.length} / {attr.terms?.length || 0} selected)
                                                                </span>
                                                            </div>
                                                            <div style={{ display: 'flex', gap: 8, fontSize: 11 }}>
                                                                <button type="button" onClick={() => setAllGlobalTerms(attr)} style={{ border: 0, background: 'none', color: '#2271B1', cursor: 'pointer', padding: 0 }}>Select all</button>
                                                                <button type="button" onClick={() => clearGlobalTerms(attr.slug)} style={{ border: 0, background: 'none', color: '#646970', cursor: 'pointer', padding: 0 }}>Select none</button>
                                                            </div>
                                                        </div>
                                                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                                                            {(attr.terms || []).map((t) => {
                                                                const active = picked.includes(t.name);
                                                                return (
                                                                    <button
                                                                        key={t.id}
                                                                        type="button"
                                                                        onClick={() => toggleGlobalTerm(attr.slug, t.name)}
                                                                        style={{
                                                                            padding: '4px 10px',
                                                                            border: active ? '1.5px solid #2271B1' : '1px solid #C3C4C7',
                                                                            background: active ? '#2271B1' : '#FFFFFF',
                                                                            color: active ? '#FFFFFF' : '#1D2327',
                                                                            borderRadius: 3,
                                                                            fontSize: 12,
                                                                            cursor: 'pointer',
                                                                            display: 'inline-flex',
                                                                            alignItems: 'center',
                                                                            gap: 5,
                                                                        }}
                                                                    >
                                                                        {t.swatch_value && (
                                                                            <span style={{ width: 10, height: 10, borderRadius: '50%', background: t.swatch_value, border: '1px solid rgba(0,0,0,0.25)' }} />
                                                                        )}
                                                                        {t.name}
                                                                    </button>
                                                                );
                                                            })}
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                        </div>

                                        {form.data.type === 'variable' && (
                                            <div style={{ marginTop: 14 }}>
                                                <button type="button" className="adm-btn" onClick={generateVariationsFromCustom}>
                                                    Generate variations from selected attributes →
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                )}

                                {activeTab === 'variations' && form.data.type === 'variable' && (
                                    <div>
                                        {/* Classic WooCommerce Variations Top Bar */}
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, paddingBottom: 12, marginBottom: 12, borderBottom: '1px solid #DCDBE0' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                                                <button type="button" className="adm-btn adm-btn-secondary" onClick={() => {
                                                    const newIdx = form.data.variants.length;
                                                    addVariantRow();
                                                    setExpandedVariants((prev) => ({ ...prev, [newIdx]: true }));
                                                }}>
                                                    Add variation
                                                </button>
                                                <button type="button" className="adm-btn adm-btn-secondary" onClick={addAnyWildcardVariation} title="Applies one price/stock across all attribute combinations">
                                                    + Any (All Combos)
                                                </button>
                                                <button type="button" className="adm-btn" onClick={generateVariationsFromCustom}>
                                                    Generate variations
                                                </button>
                                                <select className="adm-select" style={{ width: 190 }} value={bulkAction} onChange={(e) => setBulkAction(e.target.value)}>
                                                    <option value="">Bulk actions</option>
                                                    <option value="set_regular_price">Set regular prices</option>
                                                    <option value="set_sale_price">Set sale prices</option>
                                                    <option value="set_stock_qty">Set stock quantity</option>
                                                    <option value="status_instock">Set status — In stock</option>
                                                    <option value="status_outofstock">Set status — Out of stock</option>
                                                    <option value="enable_all">Enable all</option>
                                                    <option value="delete_all">Delete all variations</option>
                                                </select>
                                                <button type="button" className="adm-btn adm-btn-secondary" onClick={runBulkAction} disabled={!bulkAction}>Apply</button>
                                            </div>

                                            <div style={{ fontSize: 12, color: 'var(--adm-muted)', display: 'flex', gap: 8, alignItems: 'center' }}>
                                                <span><strong>{form.data.variants.length}</strong> variations</span>
                                                <button type="button" onClick={() => expandAllVariants(true)} style={{ border: 0, background: 'none', color: '#2271B1', cursor: 'pointer', padding: 0 }}>Expand</button>
                                                <span>/</span>
                                                <button type="button" onClick={() => expandAllVariants(false)} style={{ border: 0, background: 'none', color: '#2271B1', cursor: 'pointer', padding: 0 }}>Close</button>
                                            </div>
                                        </div>

                                        {form.data.variants.length === 0 ? (
                                            <div style={{ padding: 28, textAlign: 'center', background: '#FAFAFA', border: '1px dashed #C3C4C7', color: 'var(--adm-muted)' }}>
                                                No variations yet. Click <strong>Add variation</strong> or use <strong>Attributes → Generate variations</strong>.
                                            </div>
                                        ) : (
                                            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: 620, overflowY: 'auto' }}>
                                                {form.data.variants.map((v, idx) => {
                                                    const isOpen = Boolean(expandedVariants[idx]);
                                                    return (
                                                        <div key={idx} style={{ border: '1px solid #C3C4C7', background: '#FFFFFF' }}>
                                                            {/* Collapsed Header Bar */}
                                                            <div
                                                                onClick={() => toggleVariantExpand(idx)}
                                                                style={{
                                                                    display: 'flex',
                                                                    alignItems: 'center',
                                                                    justifyContent: 'space-between',
                                                                    gap: 10,
                                                                    padding: '9px 12px',
                                                                    background: isOpen ? '#F0F6FC' : '#FAFAFA',
                                                                    cursor: 'pointer',
                                                                    borderBottom: isOpen ? '1px solid #DCDBE0' : 'none',
                                                                }}
                                                            >
                                                                <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                                                                    <strong style={{ color: '#50575E', fontSize: 12 }}>#{idx + 1}</strong>
                                                                    <span style={{ fontWeight: 600 }}>{v.title || `Variation ${idx + 1}`}</span>
                                                                    {v.sku && <code style={{ fontSize: 11, color: '#646970' }}>{v.sku}</code>}
                                                                    <span style={{ fontSize: 12 }}>
                                                                        {v.sale_price ? `৳${v.sale_price} (was ৳${v.regular_price})` : (v.regular_price ? `৳${v.regular_price}` : '')}
                                                                    </span>
                                                                    <span className={`adm-pill ${v.stock_status === 'instock' ? 'adm-pill-green' : 'adm-pill-red'}`}>
                                                                        {v.manage_stock ? `${v.stock_quantity ?? 0} in stock` : (v.stock_status || 'instock')}
                                                                    </span>
                                                                    {!v.is_active && <span className="adm-pill adm-pill-amber">Disabled</span>}
                                                                </div>
                                                                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }} onClick={(e) => e.stopPropagation()}>
                                                                    <button type="button" onClick={() => toggleVariantExpand(idx)} style={{ border: 0, background: 'none', color: '#2271B1', cursor: 'pointer', fontSize: 12 }}>
                                                                        {isOpen ? 'Close ▲' : 'Edit ▼'}
                                                                    </button>
                                                                    <button type="button" onClick={() => { if (confirm('Remove this variation?')) removeVariant(idx); }} style={{ border: 0, background: 'none', color: 'var(--adm-danger)', cursor: 'pointer', fontSize: 12 }}>
                                                                        Remove
                                                                    </button>
                                                                </div>
                                                            </div>

                                                            {/* Expanded Classic WooCommerce Variation Fields */}
                                                            {isOpen && (
                                                                <div style={{ padding: 14, display: 'grid', gridTemplateColumns: '84px minmax(0, 1fr)', gap: 16 }}>
                                                                    <div>
                                                                        <button
                                                                            type="button"
                                                                            onClick={() => setMediaModal({ variantIdx: idx })}
                                                                            style={{ width: 78, height: 96, padding: 0, border: '1px dashed #8C8F94', background: '#FAFAFA', cursor: 'pointer', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                                                                            title="Set variation image"
                                                                        >
                                                                            {v.image_url ? <img src={v.image_url} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <ImageIcon size={22} color="#8C8F94" />}
                                                                        </button>
                                                                        {v.image_url && (
                                                                            <button type="button" onClick={() => { updateVariant(idx, 'media_id', null); updateVariant(idx, 'image_url', ''); }} style={{ border: 0, background: 'none', color: 'var(--adm-danger)', fontSize: 11, cursor: 'pointer', padding: '4px 0' }}>
                                                                                Remove
                                                                            </button>
                                                                        )}
                                                                    </div>

                                                                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 10 }}>
                                                                        <div>
                                                                            <label style={{ display: 'block', fontSize: 11.5, marginBottom: 3 }}>Variation Label</label>
                                                                            <input className="adm-input" placeholder="e.g. Ivory / M" value={v.title || ''} onChange={(e) => updateVariant(idx, 'title', e.target.value)} />
                                                                        </div>
                                                                        <div>
                                                                            <label style={{ display: 'block', fontSize: 11.5, marginBottom: 3 }}>SKU</label>
                                                                            <input className="adm-input" value={v.sku || ''} onChange={(e) => updateVariant(idx, 'sku', e.target.value)} />
                                                                        </div>
                                                                        <div>
                                                                            <label style={{ display: 'block', fontSize: 11.5, marginBottom: 3 }}>Regular price (৳)</label>
                                                                            <input type="number" step="0.01" className="adm-input" value={v.regular_price || ''} onChange={(e) => updateVariant(idx, 'regular_price', e.target.value)} />
                                                                        </div>
                                                                        <div>
                                                                            <label style={{ display: 'block', fontSize: 11.5, marginBottom: 3 }}>Sale price (৳)</label>
                                                                            <input type="number" step="0.01" className="adm-input" value={v.sale_price || ''} onChange={(e) => updateVariant(idx, 'sale_price', e.target.value)} />
                                                                        </div>
                                                                        <div>
                                                                            <label style={{ display: 'block', fontSize: 11.5, marginBottom: 3 }}>Stock quantity</label>
                                                                            <input type="number" className="adm-input" value={v.stock_quantity ?? 0} onChange={(e) => updateVariant(idx, 'stock_quantity', parseInt(e.target.value, 10) || 0)} />
                                                                        </div>
                                                                        <div>
                                                                            <label style={{ display: 'block', fontSize: 11.5, marginBottom: 3 }}>Stock status</label>
                                                                            <select className="adm-select" value={v.stock_status || 'instock'} onChange={(e) => updateVariant(idx, 'stock_status', e.target.value)}>
                                                                                <option value="instock">In stock</option>
                                                                                <option value="outofstock">Out of stock</option>
                                                                                <option value="onbackorder">On backorder</option>
                                                                            </select>
                                                                        </div>
                                                                        <div>
                                                                            <label style={{ display: 'block', fontSize: 11.5, marginBottom: 3 }}>Weight (grams)</label>
                                                                            <input type="number" className="adm-input" placeholder="e.g. 500" value={v.weight_grams || ''} onChange={(e) => updateVariant(idx, 'weight_grams', e.target.value)} />
                                                                        </div>
                                                                        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', gap: 4, fontSize: 12 }}>
                                                                            <label style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                                                                                <input type="checkbox" checked={Boolean(v.is_active)} onChange={(e) => updateVariant(idx, 'is_active', e.target.checked)} />
                                                                                Enabled
                                                                            </label>
                                                                            <label style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                                                                                <input type="checkbox" checked={v.manage_stock !== false} onChange={(e) => updateVariant(idx, 'manage_stock', e.target.checked)} />
                                                                                Manage stock?
                                                                            </label>
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                            )}
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        )}
                                    </div>
                                )}

                                {activeTab === 'advanced' && (
                                    <>
                                        <div style={{ display: 'grid', gridTemplateColumns: '150px 1fr', gap: 10 }}>
                                            <label>Purchase note</label>
                                            <textarea className="adm-textarea" rows="2" value={form.data.purchase_note} onChange={(e) => form.setData('purchase_note', e.target.value)} />
                                        </div>
                                        <div style={{ display: 'grid', gridTemplateColumns: '150px 1fr', alignItems: 'center', gap: 10 }}>
                                            <label>Menu order</label>
                                            <input type="number" className="adm-input" style={{ maxWidth: 100 }} value={form.data.menu_order} onChange={(e) => form.setData('menu_order', parseInt(e.target.value, 10) || 0)} />
                                        </div>
                                    </>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Product short description */}
                    <div className="adm-panel" style={{ marginBottom: 0 }}>
                        <div className="adm-panel-head">Product short description</div>
                        <div className="adm-panel-body" style={{ padding: 0 }}>
                            <RichTextEditor
                                value={form.data.short_description}
                                onChange={(html) => form.setData('short_description', html)}
                                minHeight={120}
                                placeholder="Concise summary shown next to the product price..."
                            />
                        </div>
                    </div>
                </div>

                {/* RIGHT SIDEBAR META BOXES (classic WordPress order) */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                    {/* Publish Box */}
                    <div className="adm-panel" style={{ marginBottom: 0 }}>
                        <div className="adm-panel-head">Publish</div>
                        <div className="adm-panel-body" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <button type="submit" className="adm-btn adm-btn-secondary" onClick={() => form.setData('status', 'draft')}>Save Draft</button>
                                {isEdit && (
                                    <a href={`/products/${product.slug}`} target="_blank" rel="noreferrer" className="adm-btn adm-btn-secondary">
                                        <ExternalLink size={12} /> Preview
                                    </a>
                                )}
                            </div>
                            <div style={{ fontSize: 12.5 }}>
                                <label style={{ display: 'block', marginBottom: 4 }}>Status:</label>
                                <select className="adm-select" value={form.data.status} onChange={(e) => form.setData('status', e.target.value)}>
                                    <option value="published">Published</option>
                                    <option value="draft">Draft</option>
                                    <option value="pending">Pending Review</option>
                                    <option value="private">Private</option>
                                </select>
                            </div>
                            <div style={{ fontSize: 12.5 }}>
                                <label style={{ display: 'block', marginBottom: 4 }}>Catalog visibility:</label>
                                <select className="adm-select" value={form.data.visibility} onChange={(e) => form.setData('visibility', e.target.value)}>
                                    <option value="visible">Shop and search results</option>
                                    <option value="catalog">Shop only</option>
                                    <option value="search">Search results only</option>
                                    <option value="hidden">Hidden</option>
                                </select>
                            </div>
                            <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12.5 }}>
                                <input type="checkbox" checked={form.data.is_featured} onChange={(e) => form.setData('is_featured', e.target.checked)} />
                                This is a featured product
                            </label>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 10, borderTop: '1px solid #DCDBE0' }}>
                                {isEdit ? (
                                    <button
                                        type="button"
                                        style={{ border: 0, background: 'none', color: 'var(--adm-danger)', cursor: 'pointer', fontSize: 12, padding: 0 }}
                                        onClick={() => { if (confirm('Move this product to Trash?')) router.delete(`/admin/products/${product.id}`); }}
                                    >
                                        Move to Trash
                                    </button>
                                ) : <span />}
                                <button type="submit" className="adm-btn" disabled={form.processing}>
                                    {isEdit ? 'Update' : 'Publish'}
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Product Categories */}
                    <div className="adm-panel" style={{ marginBottom: 0 }}>
                        <div className="adm-panel-head">
                            <span>Product categories</span>
                            <Link href="/admin/products/categories" style={{ color: '#2271B1', fontWeight: 400, fontSize: 11 }}>Manage</Link>
                        </div>
                        <div className="adm-panel-body" style={{ maxHeight: 200, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 6 }}>
                            {categories.map((c) => (
                                <label key={c.id} style={{ display: 'flex', alignItems: 'center', gap: 6, paddingLeft: c.parent_id ? 16 : 0, fontSize: 12.5 }}>
                                    <input type="checkbox" checked={form.data.category_ids.includes(c.id)} onChange={() => toggleCategory(c.id)} />
                                    {c.name}
                                </label>
                            ))}
                        </div>
                    </div>

                    {/* Product Tags */}
                    <div className="adm-panel" style={{ marginBottom: 0 }}>
                        <div className="adm-panel-head">Product tags</div>
                        <div className="adm-panel-body">
                            <input className="adm-input" placeholder="e.g. Festive, Cotton, Eid" value={form.data.tags_text} onChange={(e) => form.setData('tags_text', e.target.value)} />
                            <div style={{ fontSize: 11, color: 'var(--adm-muted)', marginTop: 4 }}>Separate tags with commas</div>
                        </div>
                    </div>

                    {/* Brand */}
                    <div className="adm-panel" style={{ marginBottom: 0 }}>
                        <div className="adm-panel-head" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span>Product brand</span>
                            <Link href="/admin/products/brands" style={{ fontSize: 11.5, color: '#2271b1', fontWeight: 400 }}>
                                + Add new brand
                            </Link>
                        </div>
                        <div className="adm-panel-body" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                            <select className="adm-select" value={form.data.brand_id} onChange={(e) => form.setData('brand_id', e.target.value)}>
                                <option value="">— No brand —</option>
                                {brands.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
                            </select>
                            {(() => {
                                const selectedBrand = brands.find((b) => Number(b.id) === Number(form.data.brand_id));
                                if (!selectedBrand?.logo_url) return null;
                                return (
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '6px 8px', border: '1px solid #dcdcde', borderRadius: 3, background: '#fff' }}>
                                        <span style={{ fontSize: 11.5, color: '#646970' }}>Logo:</span>
                                        <img src={selectedBrand.logo_url} alt={selectedBrand.name} style={{ maxHeight: 28, maxWidth: 110, objectFit: 'contain' }} />
                                    </div>
                                );
                            })()}
                            {brands.length === 0 && (
                                <div style={{ fontSize: 11.5, color: '#646970' }}>
                                    No brands created yet. <Link href="/admin/products/brands" style={{ color: '#2271b1' }}>Create one here</Link>.
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Product Image (Featured) */}
                    <div className="adm-panel" style={{ marginBottom: 0 }}>
                        <div className="adm-panel-head">Product image</div>
                        <div className="adm-panel-body">
                            {featuredPreview ? (
                                <div style={{ marginBottom: 8 }}>
                                    <img src={featuredPreview} alt="" style={{ width: '100%', aspectRatio: '3 / 4', objectFit: 'cover', border: '1px solid #ddd' }} />
                                </div>
                            ) : null}
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <button type="button" onClick={() => setMediaModal('featured')} style={{ border: 0, background: 'none', color: '#2271B1', textDecoration: 'underline', cursor: 'pointer', padding: 0, fontSize: 12.5 }}>
                                    {featuredPreview ? 'Replace product image' : 'Set product image'}
                                </button>
                                {featuredPreview && (
                                    <button
                                        type="button"
                                        onClick={() => { form.setData('featured_media_id', null); setFeaturedPreview(''); }}
                                        style={{ border: 0, background: 'none', color: 'var(--adm-danger)', cursor: 'pointer', fontSize: 12, padding: 0 }}
                                    >
                                        Remove
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Product Gallery */}
                    <div className="adm-panel" style={{ marginBottom: 0 }}>
                        <div className="adm-panel-head">Product gallery</div>
                        <div className="adm-panel-body">
                            {galleryItems.length > 0 && (
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6, marginBottom: 10 }}>
                                    {galleryItems.map((g) => (
                                        <div key={g.id} style={{ position: 'relative', aspectRatio: '1 / 1', border: '1px solid #ddd', overflow: 'hidden' }}>
                                            <img src={g.url} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                            <button
                                                type="button"
                                                onClick={() => removeGalleryItem(g.id)}
                                                style={{ position: 'absolute', top: 2, right: 2, width: 18, height: 18, border: 0, borderRadius: '50%', background: 'rgba(0,0,0,0.65)', color: '#fff', cursor: 'pointer', fontSize: 11, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 0 }}
                                            >
                                                ×
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}
                            <button type="button" onClick={() => setMediaModal('gallery')} style={{ border: 0, background: 'none', color: '#2271B1', textDecoration: 'underline', cursor: 'pointer', padding: 0, fontSize: 12.5 }}>
                                Add product gallery images
                            </button>
                        </div>
                    </div>
                </div>
            </form>

            {/* Media Library Picker Modal */}
            {mediaModal && (
                <div className="adm-modal-backdrop" onClick={() => setMediaModal(null)}>
                    <div className="adm-modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 820 }}>
                        <div className="adm-modal-head">
                            <span>
                                {mediaModal === 'featured' ? 'Set product image' : mediaModal === 'gallery' ? 'Add to product gallery' : 'Choose variation image'}
                            </span>
                            <button type="button" onClick={() => setMediaModal(null)} style={{ border: 0, background: 'none', cursor: 'pointer' }}><X size={18} /></button>
                        </div>
                        <div style={{ padding: 16, overflowY: 'auto', maxHeight: '72vh' }}>
                            <div className="adm-media-grid">
                                {mediaList.map((m) => (
                                    <button key={m.id} type="button" className="adm-media-tile" onClick={() => pickMedia(m)}>
                                        <img src={m.url} alt={m.alt_text} loading="lazy" />
                                        <span className="adm-media-tile-label">{m.filename}</span>
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </AdminLayout>
    );
}
