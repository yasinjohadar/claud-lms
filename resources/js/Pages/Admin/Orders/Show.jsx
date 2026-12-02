import { Head, Link, useForm } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/Admin/AdminLayout';
import PageHeader from '../../../Components/Admin/PageHeader';
import Alerts from '../../../Components/Admin/Alerts';
import { showToast } from '../../../lib/toast';
import { confirmAction } from '../../../lib/confirm';
import { ORDER_STATUS_LABEL, ENROLLMENT_STATUS_LABEL, ENROLLMENT_SOURCE_LABEL, formatDate } from '../../../lib/labels';

export default function Show({ order }) {
    const student = order.student;
    const isPaid = order.status === 'paid';

    const form = useForm({ payment_method: 'manual', payment_reference: '' });

    function submit(e) {
        e.preventDefault();
        confirmAction({
            title: 'تأكيد الدفع',
            message: 'تأكيد الدفع وتفعيل التسجيلات؟',
            variant: 'success',
            confirmText: 'نعم، تأكيد',
            onConfirm: () => new Promise((resolve) => {
                form.post(route('admin.orders.mark-paid', order.id), {
                    preserveScroll: true,
                    onSuccess: () => showToast('تم تأكيد الدفع وتفعيل التسجيلات', 'success'),
                    onFinish: resolve,
                });
            }),
        });
    }

    return (
        <AdminLayout>
            <Head title={`طلب ${order.order_number}`} />
            <div className="main-content app-content">
                <div className="container-fluid">
                    <Alerts />

                    <PageHeader
                        breadcrumbs={[
                            { label: 'لوحة التحكم', url: route('admin.dashboard'), inertia: true },
                            { label: 'الطلبات', url: route('admin.orders.index'), inertia: true },
                            { label: order.order_number },
                        ]}
                        title={`طلب #${order.order_number}`}
                        subtitle={`${ORDER_STATUS_LABEL[order.status] || order.status} • ${student?.user?.name || ''}`}
                        actions={(
                            <>
                                <a href={route('admin.enrollments.index') + `?order_id=${order.id}`} className="btn btn-primary btn-wave me-2">
                                    <i className="ri-bookmark-line me-1"></i> إدارة التسجيلات
                                </a>
                                <Link href={route('admin.orders.index')} className="btn btn-light border btn-wave">
                                    <i className="ri-arrow-right-line me-1"></i> رجوع
                                </Link>
                            </>
                        )}
                    />

                    <div className="row g-4">
                        <div className="col-lg-4">
                            <div className="card custom-card">
                                <div className="card-header"><span className="fw-bold">تفاصيل الطلب</span></div>
                                <div className="card-body">
                                    <ul className="list-unstyled mb-0">
                                        <li className="mb-2">
                                            <span className="text-muted">الطالب:</span>{' '}
                                            {student ? (
                                                <Link href={route('admin.students.show', student.id)}>{student.user?.name}</Link>
                                            ) : '—'}
                                        </li>
                                        <li className="mb-2"><span className="text-muted">الحالة:</span> {ORDER_STATUS_LABEL[order.status] || order.status}</li>
                                        <li className="mb-2"><span className="text-muted">المجموع:</span> {Number(order.total).toLocaleString(undefined, { minimumFractionDigits: 2 })} {order.currency}</li>
                                        <li className="mb-2"><span className="text-muted">طريقة الدفع:</span> {order.payment_method || '—'}</li>
                                        <li className="mb-2"><span className="text-muted">مرجع الدفع:</span> {order.payment_reference || '—'}</li>
                                        <li><span className="text-muted">تاريخ الدفع:</span> {formatDate(order.paid_at, { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}</li>
                                    </ul>

                                    {!isPaid && (
                                        <>
                                            <hr />
                                            <form onSubmit={submit}>
                                                <div className="mb-2">
                                                    <label className="form-label fs-12">طريقة الدفع</label>
                                                    <input
                                                        type="text" className="form-control" placeholder="manual"
                                                        value={form.data.payment_method}
                                                        onChange={(e) => form.setData('payment_method', e.target.value)}
                                                    />
                                                </div>
                                                <div className="mb-3">
                                                    <label className="form-label fs-12">مرجع الدفع</label>
                                                    <input
                                                        type="text" className="form-control" placeholder="اختياري"
                                                        value={form.data.payment_reference}
                                                        onChange={(e) => form.setData('payment_reference', e.target.value)}
                                                    />
                                                </div>
                                                <button type="submit" className="btn btn-success w-100">
                                                    <i className="ri-check-double-line me-1"></i> تأكيد الدفع
                                                </button>
                                            </form>
                                        </>
                                    )}
                                </div>
                            </div>
                        </div>

                        <div className="col-lg-8">
                            <div className="card custom-card data-table-card mb-4">
                                <div className="card-header"><span className="fw-bold">عناصر الطلب</span></div>
                                <div className="card-body p-0">
                                    <table className="table data-table mb-0">
                                        <thead>
                                            <tr><th>الكورس</th><th>السعر</th><th>الكمية</th><th>الإجمالي</th></tr>
                                        </thead>
                                        <tbody>
                                            {order.items.map((item) => (
                                                <tr key={item.id}>
                                                    <td>{item.course_title}</td>
                                                    <td>{Number(item.unit_price).toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                                                    <td>{item.quantity}</td>
                                                    <td>{(Number(item.unit_price) * item.quantity).toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>

                            {order.enrollments?.length > 0 && (
                                <div className="card custom-card data-table-card">
                                    <div className="card-header d-flex align-items-center justify-content-between flex-wrap gap-2">
                                        <span className="fw-bold">التسجيلات المرتبطة</span>
                                        <a href={route('admin.enrollments.index') + `?order_id=${order.id}`} className="btn btn-sm btn-light border">
                                            عرض في التسجيلات
                                        </a>
                                    </div>
                                    <div className="card-body p-0">
                                        <table className="table data-table mb-0">
                                            <thead>
                                                <tr><th>الكورس</th><th>الحالة</th><th>المصدر</th></tr>
                                            </thead>
                                            <tbody>
                                                {order.enrollments.map((enrollment) => (
                                                    <tr key={enrollment.id}>
                                                        <td>{enrollment.course?.title}</td>
                                                        <td>{ENROLLMENT_STATUS_LABEL[enrollment.status] || enrollment.status}</td>
                                                        <td>{ENROLLMENT_SOURCE_LABEL[enrollment.source] || enrollment.source}</td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
}
