import { useRef, useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/Admin/AdminLayout';
import PageHeader from '../../../Components/Admin/PageHeader';
import Alerts from '../../../Components/Admin/Alerts';
import StatCardGradient from '../../../Components/Admin/StatCardGradient';
import Pagination from '../../../Components/Admin/Pagination';
import { ORDER_STATUS_LABEL, formatDate } from '../../../lib/labels';

export default function OrdersIndex({ orders, stats, filters }) {
    const [search, setSearch] = useState(filters.search || '');
    const [status, setStatus] = useState(filters.status || '');

    function submit(e) {
        e.preventDefault();
        router.get(route('admin.orders.index'), { search, status }, {
            preserveState: true,
            preserveScroll: true,
            only: ['orders', 'stats', 'filters'],
        });
    }

    return (
        <AdminLayout>
            <Head title="الطلبات" />
            <div className="main-content app-content">
                <div className="container-fluid">
                    <Alerts />

                    <PageHeader
                        breadcrumbs={[
                            { label: 'لوحة التحكم', url: route('admin.dashboard'), inertia: true },
                            { label: 'الطلبات' },
                        ]}
                        title="إدارة الطلبات"
                        subtitle="متابعة طلبات الشراء وتأكيد الدفع"
                    />

                    <div className="row g-3 mb-4">
                        <StatCardGradient variant="purple" icon="ri-shopping-bag-line" label="إجمالي الطلبات" value={stats.total.toLocaleString()} />
                        <StatCardGradient variant="orange" icon="ri-time-line" label="قيد الانتظار" value={stats.pending.toLocaleString()} />
                        <StatCardGradient variant="green" icon="ri-check-double-line" label="مدفوعة" value={stats.paid.toLocaleString()} />
                    </div>

                    <div className="filter-panel mb-4">
                        <form onSubmit={submit} className="row g-3 align-items-end">
                            <div className="col-md-5">
                                <label className="form-label fs-12 text-muted">بحث</label>
                                <input
                                    type="text" className="form-control" placeholder="رقم الطلب أو اسم الطالب"
                                    value={search} onChange={(e) => setSearch(e.target.value)}
                                />
                            </div>
                            <div className="col-md-4">
                                <label className="form-label fs-12 text-muted">الحالة</label>
                                <select className="form-select" value={status} onChange={(e) => setStatus(e.target.value)}>
                                    <option value="">الكل</option>
                                    {Object.entries(ORDER_STATUS_LABEL).map(([value, label]) => (
                                        <option key={value} value={value}>{label}</option>
                                    ))}
                                </select>
                            </div>
                            <div className="col-md-3">
                                <button type="submit" className="btn btn-primary w-100"><i className="ri-search-line me-1"></i> بحث</button>
                            </div>
                        </form>
                    </div>

                    <div className="card custom-card data-table-card">
                        <div className="card-body p-0">
                            <div className="table-responsive">
                                <table className="table data-table mb-0">
                                    <thead>
                                        <tr>
                                            <th>رقم الطلب</th>
                                            <th>الطالب</th>
                                            <th>الحالة</th>
                                            <th>المبلغ</th>
                                            <th>التاريخ</th>
                                            <th></th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {orders.data.length === 0 && (
                                            <tr><td colSpan={6} className="text-center text-muted py-5">لا توجد طلبات</td></tr>
                                        )}
                                        {orders.data.map((order) => (
                                            <tr key={order.id}>
                                                <td className="fw-bold">{order.order_number}</td>
                                                <td>{order.student?.user?.name}</td>
                                                <td><span className="badge-soft badge-soft-primary">{ORDER_STATUS_LABEL[order.status] || order.status}</span></td>
                                                <td>{Number(order.total).toLocaleString(undefined, { minimumFractionDigits: 2 })} {order.currency}</td>
                                                <td>{formatDate(order.created_at, { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}</td>
                                                <td>
                                                    <Link href={route('admin.orders.show', order.id)} className="btn btn-sm btn-light border">عرض</Link>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                            {orders.last_page > 1 && (
                                <div className="card-footer border-top">
                                    <Pagination meta={orders} only={['orders', 'stats', 'filters']} />
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
}
