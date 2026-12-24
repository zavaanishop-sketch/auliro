import React from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import StorefrontLayout from '../../Layouts/StorefrontLayout';

export default function Register() {
    const form = useForm({ name: '', email: '', phone: '', password: '', password_confirmation: '' });

    const submit = (e) => {
        e.preventDefault();
        form.post('/register');
    };

    return (
        <StorefrontLayout>
            <Head title="Create Account — Auliro" />
            <div className="sf-container" style={{ paddingTop: 48, paddingBottom: 64, maxWidth: 460 }}>
                <div style={{ background: 'var(--sf-surface)', border: '1px solid var(--sf-hairline)', padding: 28 }}>
                    <h1 className="sf-h2" style={{ marginBottom: 18 }}>Create Account</h1>
                    <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                        <div>
                            <label style={{ display: 'block', fontSize: 13, marginBottom: 4 }}>Full Name</label>
                            <input className="sf-input" value={form.data.name} onChange={(e) => form.setData('name', e.target.value)} required />
                        </div>
                        <div>
                            <label style={{ display: 'block', fontSize: 13, marginBottom: 4 }}>Email</label>
                            <input type="email" className="sf-input" value={form.data.email} onChange={(e) => form.setData('email', e.target.value)} required />
                            {form.errors.email && <div style={{ color: '#B32D2E', fontSize: 12 }}>{form.errors.email}</div>}
                        </div>
                        <div>
                            <label style={{ display: 'block', fontSize: 13, marginBottom: 4 }}>Mobile (Bangladesh)</label>
                            <input className="sf-input" placeholder="017XXXXXXXX" value={form.data.phone} onChange={(e) => form.setData('phone', e.target.value)} />
                        </div>
                        <div>
                            <label style={{ display: 'block', fontSize: 13, marginBottom: 4 }}>Password</label>
                            <input type="password" className="sf-input" value={form.data.password} onChange={(e) => form.setData('password', e.target.value)} required />
                        </div>
                        <div>
                            <label style={{ display: 'block', fontSize: 13, marginBottom: 4 }}>Confirm Password</label>
                            <input type="password" className="sf-input" value={form.data.password_confirmation} onChange={(e) => form.setData('password_confirmation', e.target.value)} required />
                        </div>
                        <button type="submit" className="sf-btn sf-btn-accent" disabled={form.processing}>Register</button>
                    </form>
                    <div style={{ marginTop: 16, fontSize: 13, textAlign: 'center' }}>
                        Already have an account? <Link href="/login" style={{ textDecoration: 'underline' }}>Sign in</Link>
                    </div>
                </div>
            </div>
        </StorefrontLayout>
    );
}
