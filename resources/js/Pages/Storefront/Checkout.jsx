import React, { useMemo, useState } from 'react';
import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import { Banknote, Check, ChevronDown, ChevronUp, CreditCard, Smartphone, Trash2 } from 'lucide-react';
import StorefrontLayout from '../../Layouts/StorefrontLayout';

const ORANGE = '#111111';

const cardStyle = {
    background: '#FFFFFF',
    border: '1px solid #E5E7EB',
    borderRadius: 10,
    padding: '18px 20px',
    boxShadow: '0 1px 2px rgba(0, 0, 0, 0.03)',
};

const cardTitleStyle = {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    fontSize: 14,
    fontWeight: 600,
    color: '#1F2937',
    marginBottom: 14,
};

const accentBar = {
    width: 3,
    height: 14,
    borderRadius: 2,
    background: ORANGE,
    display: 'inline-block',
    flexShrink: 0,
};

const inputStyle = {
    width: '100%',
    height: 42,
    border: '1px solid #D1D5DB',
    borderRadius: 5,
    padding: '0 12px',
    fontSize: 13,
    color: '#111827',
    background: '#FFFFFF',
};

function PaymentIcon({ id }) {
    if (id === 'cod') return <Banknote size={18} color="#15803D" />;
    if (id === 'bkash_sandbox' || id === 'bkash') return <Smartphone size={18} color="#E2136E" />;
    return <CreditCard size={18} color="#1E3A8A" />;
}

export default function Checkout({
    mode,
    cart: initialCart,
    districts = [],
    areasByDistrict = {},
    paymentMethods = [],
    prefill = {},
}) {
    const { auth } = usePage().props;
    const [quote, setQuote] = useState(initialCart);
    const [couponOpen, setCouponOpen] = useState(true);
    const [billingOpen, setBillingOpen] = useState(false);
    const [agreed, setAgreed] = useState(true);
    const [idempotencyKey] = useState(() => `chk-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`);

    const form = useForm({
        mode,
        name: prefill.name || '',
        phone: prefill.phone || '',
        email: prefill.email || '',
        district: 'Dhaka',
        area: areasByDistrict['Dhaka']?.[0] || '',
        address: '',
        note: '',
        payment_method: paymentMethods[0]?.id || 'cod',
        coupon_code: initialCart.coupon?.code || '',
        idempotency_key: idempotencyKey,
    });

    const suggestedAreas = useMemo(
        () => areasByDistrict[form.data.district] || [],
        [areasByDistrict, form.data.district],
    );

    const refreshQuote = async (district, couponCode) => {
        const params = new URLSearchParams({ mode, district });
        if (couponCode) params.set('coupon_code', couponCode);
        const res = await fetch(`/checkout/quote?${params.toString()}`);
        if (res.ok) {
            const data = await res.json();
            setQuote(data);
        }
    };

    const handleDistrictChange = (district) => {
        const nextArea = areasByDistrict[district]?.[0] || '';
        form.setData((prev) => ({ ...prev, district, area: nextArea }));
        refreshQuote(district, form.data.coupon_code);
    };

    const updateQty = (itemId, nextQty) => {
        if (nextQty < 1) {
            removeItem(itemId);
            return;
        }
        router.patch(`/cart/items/${itemId}`, { quantity: nextQty }, {
            preserveScroll: true,
            onSuccess: () => refreshQuote(form.data.district, form.data.coupon_code),
        });
    };

    const removeItem = (itemId) => {
        router.delete(`/cart/items/${itemId}`, {
            preserveScroll: true,
            onSuccess: () => refreshQuote(form.data.district, form.data.coupon_code),
        });
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!agreed) return;
        form.post('/checkout');
    };

    const noteCount = (form.data.note || '').length;

    return (
        <StorefrontLayout>
            <Head title="Checkout — Auliro" />

            <div style={{ background: '#F3F4F6', padding: '24px 0 56px', minHeight: '72vh' }}>
                <div style={{ maxWidth: 1180, margin: '0 auto', padding: '0 16px' }}>
                    {/* Guest Login / Register Top Banner */}
                    {!auth?.user && (
                        <div style={{
                            ...cardStyle,
                            padding: '12px 18px',
                            marginBottom: 18,
                            border: '1px solid #9CA3AF',
                            display: 'flex',
                            flexWrap: 'wrap',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            gap: 12,
                        }}>
                            <span style={{ fontSize: 13.5, color: '#1F2937' }}>
                                Have any account? please login or register
                            </span>
                            <div style={{ display: 'flex', gap: 8 }}>
                                <Link
                                    href="/login"
                                    style={{
                                        padding: '6px 18px',
                                        border: `1px solid ${ORANGE}`,
                                        borderRadius: 5,
                                        color: '#1F2937',
                                        background: '#FFFFFF',
                                        fontSize: 12.5,
                                        fontWeight: 600,
                                    }}
                                >
                                    Login
                                </Link>
                                <Link
                                    href="/register"
                                    style={{
                                        padding: '6px 18px',
                                        border: `1px solid ${ORANGE}`,
                                        borderRadius: 5,
                                        color: '#FFFFFF',
                                        background: ORANGE,
                                        fontSize: 12.5,
                                        fontWeight: 600,
                                    }}
                                >
                                    Register
                                </Link>
                            </div>
                        </div>
                    )}

                    {/* Main 2-Column Checkout Form */}
                    <form
                        onSubmit={handleSubmit}
                        style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
                            gap: 18,
                            alignItems: 'start',
                        }}
                    >
                        {/* Left Column */}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                            {/* Order Review Card */}
                            <div style={cardStyle}>
                                <div style={cardTitleStyle}>
                                    <span style={accentBar} />
                                    <span>Order review</span>
                                </div>

                                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                                    {quote.lines.map((line) => (
                                        <div
                                            key={line.cart_item_id}
                                            style={{
                                                display: 'grid',
                                                gridTemplateColumns: '64px 1fr auto',
                                                gap: 14,
                                                alignItems: 'center',
                                            }}
                                        >
                                            <div style={{
                                                width: 64,
                                                height: 64,
                                                borderRadius: 6,
                                                border: '1px solid #E5E7EB',
                                                overflow: 'hidden',
                                                background: '#F9FAFB',
                                            }}>
                                                {line.image_url && (
                                                    <img
                                                        src={line.image_url}
                                                        alt={line.title}
                                                        style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top center' }}
                                                    />
                                                )}
                                            </div>

                                            <div style={{ minWidth: 0 }}>
                                                <div style={{ fontSize: 13.5, fontWeight: 500, color: '#1F2937', marginBottom: 4 }}>
                                                    {line.title}
                                                </div>
                                                {line.variant_label && (
                                                    <div style={{ fontSize: 11.5, color: '#6B7280', marginBottom: 4 }}>{line.variant_label}</div>
                                                )}
                                                <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10 }}>
                                                    <span style={{ fontSize: 12.5, color: '#4B5563' }}>Qty:</span>
                                                    <div style={{
                                                        display: 'inline-flex',
                                                        alignItems: 'center',
                                                        border: '1px solid #E5E7EB',
                                                        borderRadius: 999,
                                                        height: 28,
                                                        overflow: 'hidden',
                                                        background: '#FFFFFF',
                                                    }}>
                                                        <button
                                                            type="button"
                                                            onClick={() => updateQty(line.cart_item_id, line.quantity - 1)}
                                                            aria-label="Decrease quantity"
                                                            style={{ width: 26, height: '100%', border: 0, background: 'transparent', color: ORANGE, cursor: 'pointer', fontSize: 15, fontWeight: 700 }}
                                                        >
                                                            −
                                                        </button>
                                                        <span style={{ width: 24, textAlign: 'center', fontSize: 12.5, fontWeight: 600 }}>{line.quantity}</span>
                                                        <button
                                                            type="button"
                                                            onClick={() => updateQty(line.cart_item_id, line.quantity + 1)}
                                                            aria-label="Increase quantity"
                                                            style={{ width: 26, height: '100%', border: 0, background: 'transparent', color: ORANGE, cursor: 'pointer', fontSize: 15, fontWeight: 700 }}
                                                        >
                                                            +
                                                        </button>
                                                    </div>
                                                    <span style={{ fontSize: 13, fontWeight: 600, color: '#111827' }}>
                                                        ৳{(line.subtotal_minor / 100).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                                                    </span>
                                                </div>
                                            </div>

                                            <button
                                                type="button"
                                                onClick={() => removeItem(line.cart_item_id)}
                                                aria-label={`Remove ${line.title}`}
                                                style={{
                                                    border: 0,
                                                    background: 'transparent',
                                                    color: '#EF4444',
                                                    cursor: 'pointer',
                                                    padding: 6,
                                                }}
                                            >
                                                <Trash2 size={17} />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Shipping Address Card */}
                            <div style={cardStyle}>
                                <div style={cardTitleStyle}>
                                    <span style={accentBar} />
                                    <span>Shipping Address</span>
                                </div>

                                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 12 }}>
                                        <div>
                                            <input
                                                style={inputStyle}
                                                placeholder="Your Full Name *"
                                                value={form.data.name}
                                                onChange={(e) => form.setData('name', e.target.value)}
                                                required
                                            />
                                            {form.errors.name && <div style={{ color: '#DC2626', fontSize: 11.5, marginTop: 3 }}>{form.errors.name}</div>}
                                        </div>

                                        <div>
                                            <div style={{
                                                display: 'flex',
                                                alignItems: 'center',
                                                height: 42,
                                                border: '1px solid #D1D5DB',
                                                borderRadius: 5,
                                                overflow: 'hidden',
                                                background: '#FFFFFF',
                                            }}>
                                                <span style={{
                                                    padding: '0 10px',
                                                    fontSize: 12.5,
                                                    fontWeight: 600,
                                                    color: '#374151',
                                                    borderRight: '1px solid #E5E7EB',
                                                    height: '100%',
                                                    display: 'inline-flex',
                                                    alignItems: 'center',
                                                    background: '#F9FAFB',
                                                }}>
                                                    88
                                                </span>
                                                <input
                                                    style={{ border: 0, outline: 'none', flex: 1, height: '100%', padding: '0 10px', fontSize: 13 }}
                                                    placeholder="017********"
                                                    value={form.data.phone}
                                                    onChange={(e) => form.setData('phone', e.target.value)}
                                                    required
                                                />
                                            </div>
                                            {form.errors.phone && <div style={{ color: '#DC2626', fontSize: 11.5, marginTop: 3 }}>{form.errors.phone}</div>}
                                        </div>
                                    </div>

                                    <input
                                        type="email"
                                        style={inputStyle}
                                        placeholder="example@gmail.com (Optional)"
                                        value={form.data.email}
                                        onChange={(e) => form.setData('email', e.target.value)}
                                    />

                                    <div>
                                        <input
                                            style={inputStyle}
                                            placeholder="ex: House no. / building / street / area"
                                            value={form.data.address}
                                            onChange={(e) => form.setData('address', e.target.value)}
                                            required
                                        />
                                        {form.errors.address && <div style={{ color: '#DC2626', fontSize: 11.5, marginTop: 3 }}>{form.errors.address}</div>}
                                    </div>

                                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 12 }}>
                                        <select
                                            style={inputStyle}
                                            value={form.data.district}
                                            onChange={(e) => handleDistrictChange(e.target.value)}
                                        >
                                            {districts.map((d) => <option key={d} value={d}>{d}</option>)}
                                        </select>

                                        {suggestedAreas.length > 0 ? (
                                            <select
                                                style={inputStyle}
                                                value={form.data.area}
                                                onChange={(e) => form.setData('area', e.target.value)}
                                            >
                                                {suggestedAreas.map((a) => <option key={a} value={a}>{a}</option>)}
                                            </select>
                                        ) : (
                                            <input
                                                style={inputStyle}
                                                placeholder="Select Thana (Optional)"
                                                value={form.data.area}
                                                onChange={(e) => form.setData('area', e.target.value)}
                                                required
                                            />
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* Billing Address Toggle Card */}
                            <div style={cardStyle}>
                                <button
                                    type="button"
                                    onClick={() => setBillingOpen((v) => !v)}
                                    style={{
                                        width: '100%',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'space-between',
                                        border: 0,
                                        background: 'transparent',
                                        padding: 0,
                                        cursor: 'pointer',
                                    }}
                                >
                                    <span style={{ ...cardTitleStyle, marginBottom: 0 }}>
                                        <span style={accentBar} />
                                        <span>Billing Address</span>
                                    </span>
                                    <span style={{
                                        width: 16,
                                        height: 16,
                                        borderRadius: '50%',
                                        border: `1.5px solid ${ORANGE}`,
                                        background: billingOpen ? ORANGE : 'transparent',
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                    }}>
                                        {billingOpen && <Check size={10} color="#FFFFFF" strokeWidth={3} />}
                                    </span>
                                </button>
                                {billingOpen && (
                                    <div style={{ marginTop: 12, paddingTop: 12, borderTop: '1px solid #F3F4F6', fontSize: 12.5, color: '#6B7280' }}>
                                        Same as shipping address by default. Add any special billing instruction in the <strong>Special notes</strong> box.
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Right Column */}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                            {/* Payment Method Card */}
                            <div style={cardStyle}>
                                <div style={cardTitleStyle}>
                                    <span style={accentBar} />
                                    <span>Payment method</span>
                                </div>

                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 10 }}>
                                    {paymentMethods.map((pm) => {
                                        const active = form.data.payment_method === pm.id;
                                        return (
                                            <button
                                                key={pm.id}
                                                type="button"
                                                onClick={() => form.setData('payment_method', pm.id)}
                                                style={{
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'space-between',
                                                    gap: 8,
                                                    padding: '11px 12px',
                                                    border: active ? `1.5px solid ${ORANGE}` : '1px solid #D1D5DB',
                                                    borderRadius: 6,
                                                    background: active ? '#EEF2FF' : '#FFFFFF',
                                                    cursor: 'pointer',
                                                    textAlign: 'left',
                                                    fontSize: 12.5,
                                                    fontWeight: active ? 600 : 500,
                                                    color: '#1F2937',
                                                }}
                                            >
                                                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                                                    <PaymentIcon id={pm.id} />
                                                    <span>{pm.label.replace(' (COD)', '').replace(' (Sandbox)', '')}</span>
                                                </span>
                                                {active && (
                                                    <span style={{
                                                        width: 16,
                                                        height: 16,
                                                        borderRadius: '50%',
                                                        background: ORANGE,
                                                        display: 'inline-flex',
                                                        alignItems: 'center',
                                                        justifyContent: 'center',
                                                        flexShrink: 0,
                                                    }}>
                                                        <Check size={10} color="#FFFFFF" strokeWidth={3} />
                                                    </span>
                                                )}
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>

                            {/* Coupon Accordion Card */}
                            <div style={cardStyle}>
                                <button
                                    type="button"
                                    onClick={() => setCouponOpen((v) => !v)}
                                    style={{
                                        width: '100%',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'space-between',
                                        border: 0,
                                        background: 'transparent',
                                        padding: 0,
                                        cursor: 'pointer',
                                        fontSize: 13.5,
                                        fontWeight: 500,
                                        color: '#1F2937',
                                    }}
                                >
                                    <span>Have any coupon or gift voucher?</span>
                                    {couponOpen ? <ChevronUp size={16} color={ORANGE} /> : <ChevronDown size={16} color={ORANGE} />}
                                </button>

                                {couponOpen && (
                                    <div style={{ marginTop: 12 }}>
                                        <div style={{ display: 'flex', gap: 8 }}>
                                            <input
                                                style={{ ...inputStyle, flex: 1 }}
                                                placeholder="Enter Coupon"
                                                value={form.data.coupon_code}
                                                onChange={(e) => form.setData('coupon_code', e.target.value)}
                                            />
                                            <button
                                                type="button"
                                                onClick={() => refreshQuote(form.data.district, form.data.coupon_code)}
                                                style={{
                                                    height: 42,
                                                    padding: '0 18px',
                                                    border: 0,
                                                    borderRadius: 5,
                                                    background: ORANGE,
                                                    color: '#FFFFFF',
                                                    fontSize: 12.5,
                                                    fontWeight: 600,
                                                    cursor: 'pointer',
                                                    whiteSpace: 'nowrap',
                                                }}
                                            >
                                                Apply coupon
                                            </button>
                                        </div>
                                        {quote.coupon_error && (
                                            <div style={{ color: '#DC2626', fontSize: 11.5, marginTop: 6 }}>{quote.coupon_error}</div>
                                        )}
                                    </div>
                                )}
                            </div>

                            {/* Totals Summary */}
                            <div style={{ padding: '4px 6px', fontSize: 13.5, color: '#374151', display: 'flex', flexDirection: 'column', gap: 8 }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                    <span>Sub total</span>
                                    <span>{quote.subtotal_formatted}</span>
                                </div>
                                {quote.discount_minor > 0 && (
                                    <div style={{ display: 'flex', justifyContent: 'space-between', color: '#15803D', fontWeight: 600 }}>
                                        <span>Discount ({quote.coupon?.code})</span>
                                        <span>−{quote.discount_formatted}</span>
                                    </div>
                                )}
                                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                    <span>Delivery cost</span>
                                    <span>{quote.shipping_formatted}</span>
                                </div>
                                {quote.tax_minor > 0 && (
                                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                        <span>Tax</span>
                                        <span>{quote.tax_formatted}</span>
                                    </div>
                                )}
                                <div style={{
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    fontWeight: 700,
                                    fontSize: 16,
                                    color: '#111827',
                                    paddingTop: 8,
                                    borderTop: '1px solid #E5E7EB',
                                }}>
                                    <span>Total</span>
                                    <span>{quote.total_formatted}</span>
                                </div>
                            </div>

                            {/* Special Notes Card */}
                            <div style={cardStyle}>
                                <div style={cardTitleStyle}>
                                    <span style={accentBar} />
                                    <span>Special notes <span style={{ fontWeight: 400, fontSize: 12, color: '#6B7280' }}>(Optional)</span></span>
                                </div>
                                <textarea
                                    rows="3"
                                    maxLength={90}
                                    value={form.data.note}
                                    onChange={(e) => form.setData('note', e.target.value)}
                                    style={{
                                        width: '100%',
                                        border: '1px solid #D1D5DB',
                                        borderRadius: 5,
                                        padding: '8px 10px',
                                        fontSize: 13,
                                        resize: 'vertical',
                                    }}
                                />
                                <div style={{ fontSize: 11, color: '#6B7280', marginTop: 4 }}>
                                    {noteCount} / 90 characters
                                </div>
                            </div>

                            {/* Terms & Conditions */}
                            <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12.5, color: '#4B5563', cursor: 'pointer' }}>
                                <input
                                    type="checkbox"
                                    checked={agreed}
                                    onChange={(e) => setAgreed(e.target.checked)}
                                    style={{ width: 16, height: 16, accentColor: ORANGE }}
                                />
                                <span>
                                    I have read and agree to the{' '}
                                    <Link href="/pages/terms" style={{ color: ORANGE }}>Terms and Conditions</Link>,{' '}
                                    <Link href="/pages/privacy-policy" style={{ color: ORANGE }}>Privacy Policy</Link> &amp;{' '}
                                    <Link href="/pages/delivery-exchange" style={{ color: ORANGE }}>Refund and Return Policy</Link>.
                                </span>
                            </label>

                            {/* PLACE ORDER Button */}
                            <button
                                type="submit"
                                disabled={form.processing || !agreed}
                                style={{
                                    width: '100%',
                                    height: 46,
                                    border: 0,
                                    borderRadius: 5,
                                    background: agreed ? ORANGE : '#FDBA74',
                                    color: '#FFFFFF',
                                    fontSize: 13.5,
                                    fontWeight: 700,
                                    letterSpacing: '0.06em',
                                    textTransform: 'uppercase',
                                    cursor: agreed && !form.processing ? 'pointer' : 'not-allowed',
                                }}
                            >
                                {form.processing ? 'PLACING ORDER...' : 'PLACE ORDER'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </StorefrontLayout>
    );
}
