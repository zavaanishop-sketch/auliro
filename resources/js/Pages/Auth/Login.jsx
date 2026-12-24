import React from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import StorefrontLayout from '../../Layouts/StorefrontLayout';

export default function Login() {
    const form = useForm({ email: '', password: '', remember: false });

    const submit = (e) => {
        e.preventDefault();
        form.post('/login');
    };

    return (
        <StorefrontLayout>
            <Head title="Sign In — Auliro" />
            <div className="sf-container" style={{ paddingTop: 48, paddingBottom: 64, maxWidth: 440 }}>
                <div style={{ background: 'var(--sf-surface)', border: '1px solid var(--sf-hairline)', padding: 28 }}>
                    <h1 className="sf-h2" style={{ marginBottom: 6 }}>Sign In</h1>
                    <p style={{ color: 'var(--sf-muted)', fontSize: 13, marginTop: 0, marginBottom: 20 }}>
                        Access your account or store admin dashboard.
                    </p>
                    <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                        <div>
                            <label style={{ display: 'block', fontSize: 13, marginBottom: 4 }}>Email</label>
                            <input type="email" className="sf-input" value={form.data.email} onChange={(e) => form.setData('email', e.target.value)} required />
                            {form.errors.email && <div style={{ color: '#B32D2E', fontSize: 12 }}>{form.errors.email}</div>}
                        </div>
                        <div>
                            <label style={{ display: 'block', fontSize: 13, marginBottom: 4 }}>Password</label>
                            <input type="password" className="sf-input" value={form.data.password} onChange={(e) => form.setData('password', e.target.value)} required />
                        </div>
                        <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13 }}>
                            <input type="checkbox" checked={form.data.remember} onChange={(e) => form.setData('remember', e.target.checked)} />
                            Remember me
                        </label>
                        <button type="submit" className="sf-btn sf-btn-accent" disabled={form.processing}>Sign In</button>
                    </form>
                    <div style={{ marginTop: 16, fontSize: 13, textAlign: 'center' }}>
                        New to Auliro? <Link href="/register" style={{ textDecoration: 'underline' }}>Create an account</Link>
                    </div>
                </div>
            </div>
        </StorefrontLayout>
    );
}
