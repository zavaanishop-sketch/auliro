import React from 'react';
import { Head, Link } from '@inertiajs/react';
import AdminLayout from '../../Layouts/AdminLayout';

export default function Dashboard({ stats, recentOrders = [], lowStockItems = [], systemStatus }) {
    return (
        <AdminLayout title="Dashboard">
            <Head title="Admin Dashboard — Auliro" />

            <div className="adm-kpi-grid">
                <div className="adm-kpi">
                    <div className="adm-kpi-label">Gross Sales</div>
                    <div className="adm-kpi-value">{stats.gross_sales_formatted}</div>
                </div>
                <div className="adm-kpi">
                    <div className="adm-kpi-label">COD Receivables</div>
                    <div className="adm-kpi-value">{stats.cod_receivables_formatted}</div>
                </div>
                <div className="adm-kpi">
                    <div className="adm-kpi-label">Orders Processing</div>
                    <div className="adm-kpi-value">{stats.processing_orders}</div>
                </div>
                <div className="adm-kpi">
                    <div className="adm-kpi-label">Published Products</div>
                    <div className="adm-kpi-value">{stats.published_products}</div>
                </div>
                <div className="adm-kpi">
                    <div className="adm-kpi-label">Low Stock SKUs</div>
                    <div className="adm-kpi-value">{stats.low_stock_variants}</div>
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: 16 }}>
                <div className="adm-panel">
                    <div className="adm-panel-head">
                        <span>Recent Orders</span>
                        <Link href="/admin/orders" className="adm-btn adm-btn-secondary">View All</Link>
                    </div>
                    <div className="adm-table-wrap">
                        <table className="adm-table">
                            <thead>
                                <tr>
                                    <th>Order</th>
                                    <th>Customer</th>
                                    <th>Status</th>
                                    <th>Payment</th>
                                    <th>Total</th>
                                </tr>
                            </thead>
                            <tbody>
                                {recentOrders.map((o) => (
                                    <tr key={o.id}>
                                        <td><Link href={`/admin/orders/${o.id}`} style={{ color: 'var(--adm-accent)', fontWeight: 600 }}>{o.order_number}</Link></td>
                                        <td>{o.customer_name}</td>
                                        <td><span className="adm-pill adm-pill-blue">{o.status.replace('_', ' ')}</span></td>
                                        <td><span className={`adm-pill ${o.payment_status === 'paid' ? 'adm-pill-green' : 'adm-pill-amber'}`}>{o.payment_status}</span></td>
                                        <td>{o.total_formatted}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                <div>
                    <div className="adm-panel">
                        <div className="adm-panel-head">
                            <span>Low Stock Alerts</span>
                            <Link href="/admin/inventory" style={{ color: 'var(--adm-accent)' }}>Ledger</Link>
                        </div>
                        <div className="adm-table-wrap">
                            <table className="adm-table">
                                <thead>
                                    <tr>
                                        <th>SKU</th>
                                        <th>Product</th>
                                        <th>Qty</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {lowStockItems.map((v) => (
                                        <tr key={v.id}>
                                            <td><Link href={`/admin/products/${v.product_id}/edit`} style={{ color: 'var(--adm-accent)' }}>{v.sku}</Link></td>
                                            <td>{v.product_title} ({v.title})</td>
                                            <td><span className={`adm-pill ${v.stock_quantity === 0 ? 'adm-pill-red' : 'adm-pill-amber'}`}>{v.stock_quantity}</span></td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    <div className="adm-panel">
                        <div className="adm-panel-head">System Health</div>
                        <div className="adm-panel-body" style={{ fontSize: 12, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                            <div><strong>PHP:</strong> {systemStatus.php_version}</div>
                            <div><strong>Laravel:</strong> {systemStatus.laravel_version}</div>
                            <div><strong>Env:</strong> {systemStatus.environment}</div>
                            <div><strong>DB:</strong> {systemStatus.db_driver}</div>
                            <div style={{ gridColumn: '1 / -1' }}><strong>Timezone:</strong> {systemStatus.timezone}</div>
                        </div>
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
}
