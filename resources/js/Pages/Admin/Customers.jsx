import React from 'react';
import { Head } from '@inertiajs/react';
import AdminLayout from '../../Layouts/AdminLayout';

export default function Customers({ customers }) {
    return (
        <AdminLayout title="Customers & Users">
            <Head title="Customers — Auliro Admin" />
            <div className="adm-panel">
                <div className="adm-table-wrap">
                    <table className="adm-table">
                        <thead>
                            <tr>
                                <th>Name</th>
                                <th>Email</th>
                                <th>Phone</th>
                                <th>Roles</th>
                                <th>Orders</th>
                                <th>Total Spend</th>
                            </tr>
                        </thead>
                        <tbody>
                            {customers.data.map((u) => (
                                <tr key={u.id}>
                                    <td><strong>{u.name}</strong></td>
                                    <td>{u.email}</td>
                                    <td>{u.phone || '—'}</td>
                                    <td>{u.roles.join(', ')}</td>
                                    <td>{u.orders_count}</td>
                                    <td>{u.total_spent_formatted}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </AdminLayout>
    );
}
