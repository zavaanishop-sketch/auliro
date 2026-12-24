import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Head, Link, router, useForm } from '@inertiajs/react';
import { Lock, Settings, ShieldAlert } from 'lucide-react';
import AdminLayout from '../../../Layouts/AdminLayout';

const TABS = [
    { id: 'general', label: 'General', icon: Settings },
    { id: 'restriction', label: 'Usage restriction', icon: ShieldAlert },
    { id: 'limits', label: 'Usage limits', icon: Lock },
];

function HelpTip({ text }) {
    const [open, setOpen] = useState(false);

    return (
        <span
            style={{ position: 'relative', display: 'inline-flex', alignItems: 'center', marginLeft: 8, flexShrink: 0 }}
            onMouseEnter={() => setOpen(true)}
            onMouseLeave={() => setOpen(false)}
        >
            <button
                type="button"
                aria-label={text}
                onFocus={() => setOpen(true)}
                onBlur={() => setOpen(false)}
                onClick={(e) => {
                    e.preventDefault();
                    setOpen((prev) => !prev);
                }}
                style={{
                    width: 16,
                    height: 16,
                    borderRadius: '50%',
                    border: 0,
                    background: '#666',
                    color: '#fff',
                    fontSize: 10,
                    fontWeight: 700,
                    lineHeight: '16px',
                    padding: 0,
                    cursor: 'help',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                }}
            >
                ?
            </button>
            {open && (
                <span
                    role="tooltip"
                    style={{
                        position: 'absolute',
                        bottom: 'calc(100% + 8px)',
                        left: '50%',
                        transform: 'translateX(-50%)',
                        width: 220,
                        padding: '8px 10px',
                        background: '#333',
                        color: '#fff',
                        fontSize: 11,
                        lineHeight: 1.45,
                        borderRadius: 3,
                        boxShadow: '0 2px 6px rgba(0,0,0,0.2)',
                        zIndex: 50,
                        pointerEvents: 'none',
                        textAlign: 'center',
                    }}
                >
                    {text}
                </span>
            )}
        </span>
    );
}

function WcSelect2Multi({ options = [], selectedIds = [], onChange, placeholder, labelKey = 'title', emptyText = 'No matches found' }) {
    const [query, setQuery] = useState('');
    const [open, setOpen] = useState(false);
    const wrapRef = useRef(null);
    const inputRef = useRef(null);

    useEffect(() => {
        const handleOutside = (e) => {
            if (wrapRef.current && !wrapRef.current.contains(e.target)) {
                setOpen(false);
            }
        };
        document.addEventListener('mousedown', handleOutside);
        return () => document.removeEventListener('mousedown', handleOutside);
    }, []);

    const selectedItems = useMemo(
        () => selectedIds.map((id) => options.find((o) => Number(o.id) === Number(id))).filter(Boolean),
        [options, selectedIds],
    );

    const filtered = useMemo(() => {
        const q = query.trim().toLowerCase();
        return options
            .filter((o) => !selectedIds.includes(o.id))
            .filter((o) => !q || String(o[labelKey] || '').toLowerCase().includes(q))
            .slice(0, 40);
    }, [options, selectedIds, query, labelKey]);

    const addId = (id) => {
        if (!selectedIds.includes(id)) {
            onChange([...selectedIds, id]);
        }
        setQuery('');
        inputRef.current?.focus();
    };

    const removeId = (id) => {
        onChange(selectedIds.filter((x) => Number(x) !== Number(id)));
    };

    return (
        <div ref={wrapRef} style={{ position: 'relative', flex: '1 1 auto', maxWidth: 360 }}>
            <div
                onClick={() => {
                    setOpen(true);
                    inputRef.current?.focus();
                }}
                style={{
                    minHeight: 34,
                    padding: '2px 6px',
                    background: '#fff',
                    border: `1px solid ${open ? '#2271b1' : '#8c8f94'}`,
                    borderRadius: 3,
                    boxShadow: open ? '0 0 0 1px #2271b1' : 'none',
                    display: 'flex',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    gap: 4,
                    cursor: 'text',
                }}
            >
                {selectedItems.map((item) => (
                    <span
                        key={item.id}
                        style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 4,
                            background: '#e4e4e4',
                            border: '1px solid #aaa',
                            borderRadius: 3,
                            padding: '1px 6px 1px 4px',
                            fontSize: 12,
                            color: '#1d2327',
                            lineHeight: '18px',
                        }}
                    >
                        <button
                            type="button"
                            onClick={(e) => {
                                e.stopPropagation();
                                removeId(item.id);
                            }}
                            aria-label={`Remove ${item[labelKey]}`}
                            style={{
                                border: 0,
                                background: 'transparent',
                                color: '#666',
                                cursor: 'pointer',
                                fontSize: 14,
                                lineHeight: 1,
                                padding: 0,
                                fontWeight: 700,
                            }}
                        >
                            ×
                        </button>
                        <span>{item[labelKey]}</span>
                    </span>
                ))}
                <input
                    ref={inputRef}
                    type="text"
                    value={query}
                    placeholder={selectedItems.length === 0 ? placeholder : ''}
                    onFocus={() => setOpen(true)}
                    onChange={(e) => {
                        setQuery(e.target.value);
                        setOpen(true);
                    }}
                    onKeyDown={(e) => {
                        if (e.key === 'Backspace' && query === '' && selectedIds.length > 0) {
                            removeId(selectedIds[selectedIds.length - 1]);
                        } else if (e.key === 'Escape') {
                            setOpen(false);
                        }
                    }}
                    style={{
                        border: 0,
                        outline: 'none',
                        boxShadow: 'none',
                        background: 'transparent',
                        fontSize: 13,
                        color: '#2c3338',
                        flex: '1 1 110px',
                        minWidth: 110,
                        padding: '4px 2px',
                    }}
                />
            </div>

            {open && (
                <div
                    role="listbox"
                    style={{
                        position: 'absolute',
                        top: '100%',
                        left: 0,
                        right: 0,
                        maxHeight: 200,
                        overflowY: 'auto',
                        background: '#fff',
                        border: '1px solid #8c8f94',
                        borderTop: 0,
                        borderRadius: '0 0 3px 3px',
                        boxShadow: '0 3px 8px rgba(0,0,0,0.12)',
                        zIndex: 40,
                    }}
                >
                    {filtered.length === 0 ? (
                        <div style={{ padding: '7px 10px', fontSize: 12.5, color: '#646970' }}>{emptyText}</div>
                    ) : (
                        filtered.map((item) => (
                            <button
                                key={item.id}
                                type="button"
                                role="option"
                                onMouseDown={(e) => {
                                    e.preventDefault();
                                    addId(item.id);
                                }}
                                style={{
                                    width: '100%',
                                    textAlign: 'left',
                                    padding: '6px 10px',
                                    fontSize: 13,
                                    color: '#2c3338',
                                    background: '#fff',
                                    border: 0,
                                    cursor: 'pointer',
                                    display: 'block',
                                }}
                                onMouseEnter={(e) => {
                                    e.currentTarget.style.background = '#2271b1';
                                    e.currentTarget.style.color = '#fff';
                                }}
                                onMouseLeave={(e) => {
                                    e.currentTarget.style.background = '#fff';
                                    e.currentTarget.style.color = '#2c3338';
                                }}
                            >
                                {item[labelKey]}
                            </button>
                        ))
                    )}
                </div>
            )}
        </div>
    );
}

const rowStyle = {
    display: 'grid',
    gridTemplateColumns: '165px minmax(0, 1fr)',
    alignItems: 'center',
    gap: 8,
    padding: '8px 20px',
};

const topRowStyle = {
    ...rowStyle,
    alignItems: 'start',
};

const labelStyle = {
    fontSize: 12.5,
    color: '#555',
    lineHeight: '24px',
};

const dividerStyle = {
    height: 1,
    background: '#eee',
    margin: '6px 0',
};

const fieldWrapStyle = {
    display: 'flex',
    alignItems: 'center',
    minWidth: 0,
};

const inputStyle = {
    maxWidth: 360,
    width: '100%',
    height: 32,
    border: '1px solid #8c8f94',
    borderRadius: 3,
    fontSize: 13,
    color: '#2c3338',
    padding: '0 8px',
};

export default function CouponEdit({ coupon, products = [], categories = [] }) {
    const isEdit = Boolean(coupon);
    const [activeTab, setActiveTab] = useState('general');

    const form = useForm({
        code: coupon?.code || '',
        description: coupon?.description || '',
        type: coupon?.type || 'fixed_cart',
        value: coupon?.value || '0',
        min_spend: coupon?.min_spend || '',
        max_spend: coupon?.max_spend || '',
        individual_use: coupon?.individual_use ?? false,
        exclude_sale_items: coupon?.exclude_sale_items ?? false,
        free_shipping: coupon?.free_shipping ?? false,
        usage_limit: coupon?.usage_limit || '',
        usage_limit_per_user: coupon?.usage_limit_per_user || '',
        product_ids: coupon?.product_ids || [],
        excluded_product_ids: coupon?.excluded_product_ids || [],
        category_ids: coupon?.category_ids || [],
        excluded_category_ids: coupon?.excluded_category_ids || [],
        email_restrictions: coupon?.email_restrictions || '',
        starts_at: coupon?.starts_at || '',
        expires_at: coupon?.expires_at || '',
        is_active: coupon?.is_active ?? true,
    });

    const generateCode = () => {
        const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
        let out = '';
        for (let i = 0; i < 8; i++) out += chars[Math.floor(Math.random() * chars.length)];
        form.setData('code', out);
    };

    const submit = (e) => {
        e.preventDefault();
        if (isEdit) {
            form.put(`/admin/coupons/${coupon.id}`, { preserveScroll: true });
        } else {
            form.post('/admin/coupons');
        }
    };

    return (
        <AdminLayout title={isEdit ? 'Edit coupon' : 'Add new coupon'}>
            <Head title={`${isEdit ? 'Edit' : 'Add'} Coupon — Auliro Admin`} />

            <form onSubmit={submit} style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 280px', gap: 18, alignItems: 'start' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                    <div>
                        <div style={{ display: 'flex', gap: 8 }}>
                            <input
                                className="adm-input"
                                placeholder="Coupon code"
                                style={{ fontSize: 18, padding: '8px 12px', fontWeight: 600, textTransform: 'uppercase' }}
                                value={form.data.code}
                                onChange={(e) => form.setData('code', e.target.value.toUpperCase())}
                                required
                            />
                            <button type="button" className="adm-btn adm-btn-secondary" style={{ whiteSpace: 'nowrap' }} onClick={generateCode}>
                                Generate coupon code
                            </button>
                        </div>
                        {form.errors.code && <div style={{ color: 'var(--adm-danger)', fontSize: 12, marginTop: 4 }}>{form.errors.code}</div>}
                    </div>

                    <textarea
                        className="adm-textarea"
                        rows="2"
                        placeholder="Description (optional)"
                        value={form.data.description}
                        onChange={(e) => form.setData('description', e.target.value)}
                    />

                    {/* Classic WooCommerce Coupon Data Meta Box */}
                    <div className="adm-panel" style={{ marginBottom: 0 }}>
                        <div className="adm-panel-head" style={{ fontSize: 14, fontWeight: 600, color: '#1d2327' }}>Coupon data</div>
                        <div style={{ display: 'grid', gridTemplateColumns: '185px minmax(0, 1fr)', minHeight: 320 }}>
                            <div style={{ background: '#fafafa', borderRight: '1px solid #eee' }}>
                                {TABS.map((t) => {
                                    const Icon = t.icon;
                                    const active = activeTab === t.id;
                                    return (
                                        <button
                                            key={t.id}
                                            type="button"
                                            onClick={() => setActiveTab(t.id)}
                                            style={{
                                                width: active ? 'calc(100% + 1px)' : '100%',
                                                position: 'relative',
                                                zIndex: active ? 2 : 1,
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: 8,
                                                padding: '10px 12px',
                                                border: 0,
                                                borderBottom: '1px solid #eee',
                                                background: active ? '#fff' : '#fafafa',
                                                color: active ? '#555' : '#2271b1',
                                                fontWeight: active ? 600 : 400,
                                                cursor: 'pointer',
                                                fontSize: 12.5,
                                                textAlign: 'left',
                                            }}
                                        >
                                            <Icon size={14} strokeWidth={1.75} /> {t.label}
                                        </button>
                                    );
                                })}
                            </div>

                            <div style={{ padding: '12px 0 18px', background: '#fff', fontSize: 13 }}>
                                {activeTab === 'general' && (
                                    <div>
                                        <div style={rowStyle}>
                                            <label htmlFor="coupon-type" style={labelStyle}>Discount type</label>
                                            <div style={fieldWrapStyle}>
                                                <select
                                                    id="coupon-type"
                                                    className="adm-select"
                                                    style={inputStyle}
                                                    value={form.data.type}
                                                    onChange={(e) => form.setData('type', e.target.value)}
                                                >
                                                    <option value="fixed_cart">Fixed cart discount</option>
                                                    <option value="percent">Percentage discount</option>
                                                    <option value="fixed_product">Fixed product discount</option>
                                                </select>
                                                <HelpTip text="Choose whether this coupon gives a percentage off, a fixed discount on the cart, or a fixed discount per eligible product." />
                                            </div>
                                        </div>

                                        <div style={rowStyle}>
                                            <label htmlFor="coupon-amount" style={labelStyle}>
                                                Coupon amount {form.data.type === 'percent' ? '(%)' : '(৳)'}
                                            </label>
                                            <div style={fieldWrapStyle}>
                                                <input
                                                    id="coupon-amount"
                                                    type="number"
                                                    step="0.01"
                                                    min="0"
                                                    className="adm-input"
                                                    style={inputStyle}
                                                    value={form.data.value}
                                                    onChange={(e) => form.setData('value', e.target.value)}
                                                    required
                                                />
                                                <HelpTip text="Value of the coupon. Do not include currency signs or percent symbols." />
                                            </div>
                                        </div>

                                        <div style={topRowStyle}>
                                            <label htmlFor="coupon-free-shipping" style={labelStyle}>Allow free shipping</label>
                                            <label style={{ display: 'flex', alignItems: 'flex-start', gap: 8, fontSize: 12.5, color: '#2c3338', lineHeight: 1.45, maxWidth: 420 }}>
                                                <input
                                                    id="coupon-free-shipping"
                                                    type="checkbox"
                                                    style={{ marginTop: 3 }}
                                                    checked={form.data.free_shipping}
                                                    onChange={(e) => form.setData('free_shipping', e.target.checked)}
                                                />
                                                <span>
                                                    Check this box if the coupon grants free shipping. A free shipping method must be enabled in your shipping zone and be set to require &ldquo;a valid free shipping coupon&rdquo;.
                                                </span>
                                            </label>
                                        </div>

                                        <div style={dividerStyle} />

                                        <div style={rowStyle}>
                                            <label htmlFor="coupon-start" style={labelStyle}>Coupon start date</label>
                                            <div style={fieldWrapStyle}>
                                                <input
                                                    id="coupon-start"
                                                    type="datetime-local"
                                                    className="adm-input"
                                                    style={inputStyle}
                                                    value={form.data.starts_at}
                                                    onChange={(e) => form.setData('starts_at', e.target.value)}
                                                />
                                                <HelpTip text="Optional start date and time in Asia/Dhaka before which this coupon cannot be applied." />
                                            </div>
                                        </div>

                                        <div style={rowStyle}>
                                            <label htmlFor="coupon-expiry" style={labelStyle}>Coupon expiry date</label>
                                            <div style={fieldWrapStyle}>
                                                <input
                                                    id="coupon-expiry"
                                                    type="datetime-local"
                                                    className="adm-input"
                                                    style={inputStyle}
                                                    value={form.data.expires_at}
                                                    onChange={(e) => form.setData('expires_at', e.target.value)}
                                                />
                                                <HelpTip text="The coupon will expire at this date and time (leave empty for no expiry)." />
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {activeTab === 'restriction' && (
                                    <div>
                                        <div style={rowStyle}>
                                            <label htmlFor="coupon-min-spend" style={labelStyle}>Minimum spend</label>
                                            <div style={fieldWrapStyle}>
                                                <input
                                                    id="coupon-min-spend"
                                                    type="number"
                                                    step="0.01"
                                                    min="0"
                                                    className="adm-input"
                                                    style={inputStyle}
                                                    placeholder="No minimum"
                                                    value={form.data.min_spend}
                                                    onChange={(e) => form.setData('min_spend', e.target.value)}
                                                />
                                                <HelpTip text="This field allows you to set the minimum spend (subtotal) allowed to use the coupon." />
                                            </div>
                                        </div>

                                        <div style={rowStyle}>
                                            <label htmlFor="coupon-max-spend" style={labelStyle}>Maximum spend</label>
                                            <div style={fieldWrapStyle}>
                                                <input
                                                    id="coupon-max-spend"
                                                    type="number"
                                                    step="0.01"
                                                    min="0"
                                                    className="adm-input"
                                                    style={inputStyle}
                                                    placeholder="No maximum"
                                                    value={form.data.max_spend}
                                                    onChange={(e) => form.setData('max_spend', e.target.value)}
                                                />
                                                <HelpTip text="This field allows you to set the maximum spend (subtotal) allowed when using the coupon." />
                                            </div>
                                        </div>

                                        <div style={topRowStyle}>
                                            <label htmlFor="coupon-individual" style={labelStyle}>Individual use only</label>
                                            <label style={{ display: 'flex', alignItems: 'flex-start', gap: 8, fontSize: 12.5, color: '#2c3338', lineHeight: 1.45, maxWidth: 460 }}>
                                                <input
                                                    id="coupon-individual"
                                                    type="checkbox"
                                                    style={{ marginTop: 3 }}
                                                    checked={form.data.individual_use}
                                                    onChange={(e) => form.setData('individual_use', e.target.checked)}
                                                />
                                                <span>Check this box if the coupon cannot be used in conjunction with other coupons.</span>
                                            </label>
                                        </div>

                                        <div style={topRowStyle}>
                                            <label htmlFor="coupon-exclude-sale" style={labelStyle}>Exclude sale items</label>
                                            <label style={{ display: 'flex', alignItems: 'flex-start', gap: 8, fontSize: 12.5, color: '#2c3338', lineHeight: 1.45, maxWidth: 460 }}>
                                                <input
                                                    id="coupon-exclude-sale"
                                                    type="checkbox"
                                                    style={{ marginTop: 3 }}
                                                    checked={form.data.exclude_sale_items}
                                                    onChange={(e) => form.setData('exclude_sale_items', e.target.checked)}
                                                />
                                                <span>
                                                    Check this box if the coupon should not apply to items on sale. Per-item coupons will only work if the item is not on sale. Per-cart coupons will only work if there are items in the cart that are not on sale.
                                                </span>
                                            </label>
                                        </div>

                                        <div style={dividerStyle} />

                                        <div style={topRowStyle}>
                                            <label style={labelStyle}>Products</label>
                                            <div style={fieldWrapStyle}>
                                                <WcSelect2Multi
                                                    options={products}
                                                    selectedIds={form.data.product_ids}
                                                    onChange={(ids) => form.setData('product_ids', ids)}
                                                    placeholder="Search for a product…"
                                                    labelKey="title"
                                                    emptyText="No products found"
                                                />
                                                <HelpTip text="Products that the coupon will be applied to, or that need to be in the cart in order for the fixed cart discount to be applied." />
                                            </div>
                                        </div>

                                        <div style={topRowStyle}>
                                            <label style={labelStyle}>Exclude products</label>
                                            <div style={fieldWrapStyle}>
                                                <WcSelect2Multi
                                                    options={products}
                                                    selectedIds={form.data.excluded_product_ids}
                                                    onChange={(ids) => form.setData('excluded_product_ids', ids)}
                                                    placeholder="Search for a product…"
                                                    labelKey="title"
                                                    emptyText="No products found"
                                                />
                                                <HelpTip text="Products that the coupon will not be applied to, or that cannot be in the cart in order for the fixed cart discount to be applied." />
                                            </div>
                                        </div>

                                        <div style={dividerStyle} />

                                        <div style={topRowStyle}>
                                            <label style={labelStyle}>Product categories</label>
                                            <div style={fieldWrapStyle}>
                                                <WcSelect2Multi
                                                    options={categories}
                                                    selectedIds={form.data.category_ids}
                                                    onChange={(ids) => form.setData('category_ids', ids)}
                                                    placeholder="Any category"
                                                    labelKey="name"
                                                    emptyText="No categories found"
                                                />
                                                <HelpTip text="Product categories that the coupon will be applied to, or that need to be in the cart in order for the fixed cart discount to be applied." />
                                            </div>
                                        </div>

                                        <div style={topRowStyle}>
                                            <label style={labelStyle}>Exclude categories</label>
                                            <div style={fieldWrapStyle}>
                                                <WcSelect2Multi
                                                    options={categories}
                                                    selectedIds={form.data.excluded_category_ids}
                                                    onChange={(ids) => form.setData('excluded_category_ids', ids)}
                                                    placeholder="No categories"
                                                    labelKey="name"
                                                    emptyText="No categories found"
                                                />
                                                <HelpTip text="Product categories that the coupon will not be applied to, or that cannot be in the cart in order for the fixed cart discount to be applied." />
                                            </div>
                                        </div>

                                        <div style={dividerStyle} />

                                        <div style={rowStyle}>
                                            <label htmlFor="coupon-emails" style={labelStyle}>Allowed emails</label>
                                            <div style={fieldWrapStyle}>
                                                <input
                                                    id="coupon-emails"
                                                    className="adm-input"
                                                    style={inputStyle}
                                                    placeholder="No restrictions"
                                                    value={form.data.email_restrictions}
                                                    onChange={(e) => form.setData('email_restrictions', e.target.value)}
                                                />
                                                <HelpTip text="List of allowed billing emails to check against when an order is placed. Separate email addresses with commas." />
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {activeTab === 'limits' && (
                                    <div>
                                        <div style={rowStyle}>
                                            <label htmlFor="coupon-usage-limit" style={labelStyle}>Usage limit per coupon</label>
                                            <div style={fieldWrapStyle}>
                                                <input
                                                    id="coupon-usage-limit"
                                                    type="number"
                                                    min="1"
                                                    step="1"
                                                    className="adm-input"
                                                    style={inputStyle}
                                                    placeholder="Unlimited usage"
                                                    value={form.data.usage_limit}
                                                    onChange={(e) => form.setData('usage_limit', e.target.value)}
                                                />
                                                <HelpTip text="How many times this coupon can be used before it is void." />
                                            </div>
                                        </div>

                                        <div style={rowStyle}>
                                            <label htmlFor="coupon-usage-per-user" style={labelStyle}>Usage limit per user</label>
                                            <div style={fieldWrapStyle}>
                                                <input
                                                    id="coupon-usage-per-user"
                                                    type="number"
                                                    min="1"
                                                    step="1"
                                                    className="adm-input"
                                                    style={inputStyle}
                                                    placeholder="Unlimited usage"
                                                    value={form.data.usage_limit_per_user}
                                                    onChange={(e) => form.setData('usage_limit_per_user', e.target.value)}
                                                />
                                                <HelpTip text="How many times this coupon can be used by an individual user. Uses billing email for guests, and user ID for logged in users." />
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right Publish Box */}
                <div className="adm-panel">
                    <div className="adm-panel-head">Publish</div>
                    <div className="adm-panel-body" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                        <label style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                            <input type="checkbox" checked={form.data.is_active} onChange={(e) => form.setData('is_active', e.target.checked)} />
                            Active coupon
                        </label>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 10, borderTop: '1px solid #DCDBE0' }}>
                            {isEdit ? (
                                <button type="button" onClick={() => { if (confirm('Delete this coupon?')) router.delete(`/admin/coupons/${coupon.id}`); }} style={{ border: 0, background: 'none', color: 'var(--adm-danger)', cursor: 'pointer', fontSize: 12, padding: 0 }}>
                                    Delete coupon
                                </button>
                            ) : <Link href="/admin/coupons" style={{ fontSize: 12, color: '#2271B1' }}>← All Coupons</Link>}
                            <button type="submit" className="adm-btn" disabled={form.processing}>
                                {isEdit ? 'Update' : 'Publish'}
                            </button>
                        </div>
                    </div>
                </div>
            </form>
        </AdminLayout>
    );
}
