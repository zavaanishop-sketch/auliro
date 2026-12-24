import React from 'react';
import { Head } from '@inertiajs/react';
import AdminLayout from '../../Layouts/AdminLayout';

export default function Analytics({ metrics }) {
    const rows = [
        ['Gross Sales', metrics.gross_sales],
        ['Discounts', metrics.discounts],
        ['Refunds', metrics.refunds],
        ['Net Sales', metrics.net_sales],
        ['Shipping Collected', metrics.shipping],
        ['Total Sales', metrics.total_sales],
        ['Orders Count', String(metrics.orders_count)],
        ['Average Order Value (AOV)', metrics.aov],
        ['COD Collected Cash', metrics.cod_collected],
        ['COD Receivables (Unpaid)', metrics.cod_receivables],
    ];

    return (
        <AdminLayout title="Analytics & Reconciliation">
            <Head title="Analytics — Auliro Admin" />

            <div className="adm-kpi-grid">
                <div className="adm-kpi"><div className="adm-kpi-label">Net Sales</div><div className="adm-kpi-value">{metrics.net_sales}</div></div>
                <div className="adm-kpi"><div className="adm-kpi-label">Total Sales</div><div className="adm-kpi-value">{metrics.total_sales}</div></div>
                <div className="adm-kpi"><div className="adm-kpi-label">COD Collected</div><div className="adm-kpi-value">{metrics.cod_collected}</div></div>
                <div className="adm-kpi"><div className="adm-kpi-label">COD Receivables</div><div className="adm-kpi-value">{metrics.cod_receivables}</div></div>
            </div>

            <div className="adm-panel" style={{ maxWidth: 640 }}>
                <div className="adm-panel-head">Reconciled Revenue Breakdown (BDT)</div>
                <table className="adm-table">
                    <tbody>
                        {rows.map(([label, val]) => (
                            <tr key={label}>
                                <td>{label}</td>
                                <td style={{ textAlign: 'right', fontWeight: 600 }}>{val}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </AdminLayout>
    );
}
