import React, { useMemo, useState } from 'react';
import { Head, useForm } from '@inertiajs/react';
import StorefrontLayout from '../../Layouts/StorefrontLayout';

export default function Checkout({ mode, cart: initialCart, districts = [], areasByDistrict = {}, paymentMethods = [], prefill = {} }) {
    const [quote, setQuote] = useState(initialCart);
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

    const suggestedAreas = useMemo(() => areasByDistrict[form.data.district] || [], [areasByDistrict, form.data.district]);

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

    const handleSubmit = (e) => {
        e.preventDefault();
        form.post('/checkout');
    };

    return (
        <StorefrontLayout>
            <Head title="Checkout — Auliro" />

            <div className="sf-container" style={{ paddingTop: 32, paddingBottom: 48 }}>
                <h1 className="sf-h2" style={{ marginBottom: 6 }}>
                    {mode === 'buy_now' ? 'Express Checkout' : 'Checkout'}
                </h1>
                <p style={{ color: 'var(--sf-muted)', fontSize: 13, marginTop: 0, marginBottom: 24 }}>
                    No account required. Delivery charges recalculate automatically by district.
                </p>

                <form onSubmit={handleSubmit} className="sf-two-col">
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                        <div style={{ background: 'var(--sf-surface)', border: '1px solid var(--sf-hairline)', padding: 20, display: 'flex', flexDirection: 'column', gap: 14 }}>
                            <h2 style={{ fontFamily: 'var(--sf-font-serif)', fontSize: 20, margin: 0 }}>Delivery Details</h2>

                            <div>
                                <label style={{ display: 'block', fontSize: 13, marginBottom: 4 }}>Full Name *</label>
                                <input className="sf-input" value={form.data.name} onChange={(e) => form.setData('name', e.target.value)} required />
                                {form.errors.name && <div style={{ color: '#B32D2E', fontSize: 12 }}>{form.errors.name}</div>}
                            </div>

                            <div>
                                <label style={{ display: 'block', fontSize: 13, marginBottom: 4 }}>Mobile Number (Bangladesh) *</label>
                                <input
                                    className="sf-input"
                                    placeholder="017XXXXXXXX or ০১৭XXXXXXXX"
                                    value={form.data.phone}
                                    onChange={(e) => form.setData('phone', e.target.value)}
                                    required
                                />
                                {form.errors.phone && <div style={{ color: '#B32D2E', fontSize: 12 }}>{form.errors.phone}</div>}
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                                <div>
                                    <label style={{ display: 'block', fontSize: 13, marginBottom: 4 }}>District *</label>
                                    <select className="sf-select" value={form.data.district} onChange={(e) => handleDistrictChange(e.target.value)}>
                                        {districts.map((d) => <option key={d} value={d}>{d}</option>)}
                                    </select>
                                </div>
                                <div>
                                    <label style={{ display: 'block', fontSize: 13, marginBottom: 4 }}>Area / Upazila *</label>
                                    {suggestedAreas.length > 0 ? (
                                        <select className="sf-select" value={form.data.area} onChange={(e) => form.setData('area', e.target.value)}>
                                            {suggestedAreas.map((a) => <option key={a} value={a}>{a}</option>)}
                                        </select>
                                    ) : (
                                        <input className="sf-input" value={form.data.area} onChange={(e) => form.setData('area', e.target.value)} required />
                                    )}
                                </div>
                            </div>

                            <div>
                                <label style={{ display: 'block', fontSize: 13, marginBottom: 4 }}>Full Address *</label>
                                <textarea
                                    className="sf-textarea"
                                    rows="3"
                                    placeholder="House, road, flat, landmark"
                                    value={form.data.address}
                                    onChange={(e) => form.setData('address', e.target.value)}
                                    required
                                />
                                {form.errors.address && <div style={{ color: '#B32D2E', fontSize: 12 }}>{form.errors.address}</div>}
                            </div>

                            <div>
                                <label style={{ display: 'block', fontSize: 13, marginBottom: 4 }}>Email (optional)</label>
                                <input type="email" className="sf-input" value={form.data.email} onChange={(e) => form.setData('email', e.target.value)} />
                            </div>

                            <div>
                                <label style={{ display: 'block', fontSize: 13, marginBottom: 4 }}>Order Notes (optional)</label>
                                <input className="sf-input" placeholder="Preferred delivery time or gift message" value={form.data.note} onChange={(e) => form.setData('note', e.target.value)} />
                            </div>
                        </div>

                        <div style={{ background: 'var(--sf-surface)', border: '1px solid var(--sf-hairline)', padding: 20 }}>
                            <h2 style={{ fontFamily: 'var(--sf-font-serif)', fontSize: 20, margin: '0 0 12px' }}>Payment Method</h2>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                                {paymentMethods.map((pm) => (
                                    <label
                                        key={pm.id}
                                        style={{
                                            display: 'flex',
                                            alignItems: 'flex-start',
                                            gap: 10,
                                            padding: 12,
                                            border: form.data.payment_method === pm.id ? '2px solid var(--sf-ink)' : '1px solid var(--sf-hairline)',
                                            cursor: 'pointer',
                                        }}
                                    >
                                        <input
                                            type="radio"
                                            name="payment_method"
                                            checked={form.data.payment_method === pm.id}
                                            onChange={() => form.setData('payment_method', pm.id)}
                                            style={{ marginTop: 3 }}
                                        />
                                        <span>
                                            <strong style={{ display: 'block', fontSize: 14 }}>{pm.label}</strong>
                                            <span style={{ fontSize: 12, color: 'var(--sf-muted)' }}>{pm.hint}</span>
                                        </span>
                                    </label>
                                ))}
                            </div>
                        </div>
                    </div>

                    <div style={{ background: 'var(--sf-surface)', border: '1px solid var(--sf-hairline)', padding: 24, alignSelf: 'start' }}>
                        <h2 style={{ fontFamily: 'var(--sf-font-serif)', fontSize: 22, margin: '0 0 16px' }}>Order Summary</h2>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 16 }}>
                            {quote.lines.map((line) => (
                                <div key={line.cart_item_id} style={{ display: 'flex', justifyContent: 'space-between', gap: 12, fontSize: 13 }}>
                                    <div>
                                        <strong>{line.title}</strong> × {line.quantity}
                                        {line.variant_label && <div style={{ color: 'var(--sf-muted)', fontSize: 12 }}>{line.variant_label}</div>}
                                    </div>
                                    <div style={{ fontWeight: 600 }}>৳{(line.subtotal_minor / 100).toLocaleString('en-IN')}</div>
                                </div>
                            ))}
                        </div>

                        <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
                            <input
                                className="sf-input"
                                placeholder="Coupon code"
                                value={form.data.coupon_code}
                                onChange={(e) => form.setData('coupon_code', e.target.value)}
                            />
                            <button
                                type="button"
                                className="sf-btn sf-btn-outline"
                                onClick={() => refreshQuote(form.data.district, form.data.coupon_code)}
                            >
                                Apply
                            </button>
                        </div>

                        {quote.coupon_error && (
                            <div style={{ color: '#B32D2E', fontSize: 12, marginBottom: 10 }}>{quote.coupon_error}</div>
                        )}

                        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 14, borderTop: '1px solid var(--sf-hairline)', paddingTop: 14 }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                <span>Subtotal</span>
                                <span>{quote.subtotal_formatted}</span>
                            </div>
                            {quote.discount_minor > 0 && (
                                <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--sf-accent)' }}>
                                    <span>Discount ({quote.coupon?.code})</span>
                                    <span>-{quote.discount_formatted}</span>
                                </div>
                            )}
                            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                <span>Delivery ({quote.shipping_zone?.name || form.data.district})</span>
                                <span>{quote.shipping_formatted}</span>
                            </div>
                            {quote.tax_minor > 0 && (
                                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                    <span>Tax</span>
                                    <span>{quote.tax_formatted}</span>
                                </div>
                            )}
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 600, fontSize: 18, borderTop: '1px solid var(--sf-hairline)', paddingTop: 12, marginTop: 4 }}>
                                <span>Payable Total</span>
                                <span>{quote.total_formatted}</span>
                            </div>
                        </div>

                        <button type="submit" className="sf-btn sf-btn-accent" style={{ width: '100%', marginTop: 20 }} disabled={form.processing}>
                            {form.processing ? 'Placing Order...' : `Place Order · ${quote.total_formatted}`}
                        </button>
                    </div>
                </form>
            </div>
        </StorefrontLayout>
    );
}
