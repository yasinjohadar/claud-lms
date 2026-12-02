import { useRef } from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/Admin/AdminLayout';
import PageHeader from '../../../Components/Admin/PageHeader';
import Alerts from '../../../Components/Admin/Alerts';
import GrantEnrollmentModal from '../../../Components/Admin/GrantEnrollmentModal';
import { showToast } from '../../../lib/toast';
import { confirmAction } from '../../../lib/confirm';
import { ENROLLMENT_STATUS_LABEL, ENROLLMENT_STATUS_BADGE, ENROLLMENT_SOURCE_LABEL, ORDER_STATUS_LABEL, STUDENT_STATUS_LABEL, formatDate } from '../../../lib/labels';

export default function Show({ student }) {
    const { auth } = usePage().props;
    const can = (p) => (auth?.permissions || []).includes(p);

    const grantModalRef = useRef(null);

    const user = student.user;
    const studentLabel = `${user?.name || 'طالب'}${student.student_code ? ' — #' + student.student_code : ''}`;

    function confirmCancelEnrollment(enrollment) {
        confirmAction({
            title: 'إلغاء التسجيل',
            message: 'سيتم إلغاء وصول الطالب إلى هذا الكورس.',
            subject: enrollment.course?.title,
            variant: 'warning',
            confirmText: 'نعم، ألغِ التسجيل',
            onConfirm: () => new Promise((resolve) => {
                router.delete(route('admin.enrollments.destroy', enrollment.id), {
                    preserveScroll: true,
                    onSuccess: () => showToast('تم إلغاء تسجيل الكورس', 'success'),
                    onFinish: resolve,
                });
            }),
        });
    }

    const headerActions = (
        <>
            {can('enrollment-manage') && (
                <button type="button" className="btn btn-success btn-wave me-2" onClick={() => grantModalRef.current.open({ studentId: student.id, studentLabel })}>
                    <i className="ri-user-add-line me-1"></i> تسجيل في كورس
                </button>
            )}
            <Link href={route('admin.students.edit', student.id)} className="btn btn-primary btn-wave me-2">
                <i className="ri-pencil-line me-1"></i> تعديل
            </Link>
            <Link href={route('admin.students.index')} className="btn btn-light border btn-wave">
                <i className="ri-arrow-right-line me-1"></i> رجوع
            </Link>
        </>
    );

    return (
        <AdminLayout>
            <Head title={`ملف الطالب — ${user?.name || ''}`} />
            <div className="main-content app-content">
                <div className="container-fluid">
                    <Alerts />

                    <PageHeader
                        breadcrumbs={[
                            { label: 'لوحة التحكم', url: route('admin.dashboard'), inertia: true },
                            { label: 'الطلاب', url: route('admin.students.index'), inertia: true },
                            { label: user?.name || 'طالب' },
                        ]}
                        title={user?.name || 'ملف الطالب'}
                        subtitle={`${student.student_code} • ${STUDENT_STATUS_LABEL[student.status] || student.status}`}
                        actions={headerActions}
                    />

                    <div className="row g-4">
                        <div className="col-lg-4">
                            <div className="card custom-card">
                                <div className="card-header"><span className="fw-bold">معلومات أساسية</span></div>
                                <div className="card-body">
                                    <ul className="list-unstyled mb-0">
                                        <li className="mb-2"><span className="text-muted">البريد:</span> <span dir="ltr">{user?.email}</span></li>
                                        <li className="mb-2"><span className="text-muted">الهاتف:</span> {user?.phone || '—'}</li>
                                        <li className="mb-2"><span className="text-muted">الدولة:</span> {student.country || '—'}</li>
                                        <li className="mb-2"><span className="text-muted">المدينة:</span> {student.city || '—'}</li>
                                        <li className="mb-2"><span className="text-muted">التعليم:</span> {student.education_level || '—'}</li>
                                        <li><span className="text-muted">مسجّل منذ:</span> {formatDate(student.created_at, { day: 'numeric', month: 'long', year: 'numeric' })}</li>
                                    </ul>
                                </div>
                            </div>

                            {can('enrollment-manage') && (
                                <div className="card custom-card">
                                    <div className="card-header d-flex align-items-center justify-content-between">
                                        <span className="fw-bold">تسجيل سريع</span>
                                        <span className="badge-soft badge-soft-primary">{student.enrollments?.length || 0}</span>
                                    </div>
                                    <div className="card-body">
                                        <p className="text-muted fs-13 mb-3">أضف هذا الطالب إلى كورس جديد عبر نافذة التسجيل الموحّدة.</p>
                                        <button type="button" className="btn btn-success w-100 btn-wave" onClick={() => grantModalRef.current.open({ studentId: student.id, studentLabel })}>
                                            <i className="ri-add-circle-line me-1"></i> تسجيل في كورس
                                        </button>
                                        <a href={route('admin.enrollments.index') + `?student_id=${student.id}`} className="btn btn-light border w-100 mt-2 btn-wave">
                                            <i className="ri-external-link-line me-1"></i> عرض كل التسجيلات
                                        </a>
                                    </div>
                                </div>
                            )}
                        </div>

                        <div className="col-lg-8">
                            <div className="card custom-card data-table-card mb-4">
                                <div className="card-header d-flex align-items-center justify-content-between flex-wrap gap-2">
                                    <span className="fw-bold">التسجيلات في الكورسات</span>
                                    <a href={route('admin.enrollments.index') + `?student_id=${student.id}`} className="btn btn-sm btn-light border">إدارة التسجيلات</a>
                                </div>
                                <div className="card-body p-0">
                                    <div className="table-responsive">
                                        <table className="table data-table mb-0">
                                            <thead>
                                                <tr>
                                                    <th>الكورس</th><th>الحالة</th><th>المصدر</th><th>التقدم</th>
                                                    <th>تاريخ التسجيل</th><th>الطلب</th><th></th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {(!student.enrollments || student.enrollments.length === 0) && (
                                                    <tr><td colSpan={7} className="text-center text-muted py-4">لا توجد تسجيلات</td></tr>
                                                )}
                                                {student.enrollments?.map((enrollment) => (
                                                    <tr key={enrollment.id}>
                                                        <td className="fw-semibold">{enrollment.course?.title || '—'}</td>
                                                        <td><span className={`badge-soft ${ENROLLMENT_STATUS_BADGE[enrollment.status] || 'badge-soft-secondary'}`}>{ENROLLMENT_STATUS_LABEL[enrollment.status] || enrollment.status}</span></td>
                                                        <td>{ENROLLMENT_SOURCE_LABEL[enrollment.source] || enrollment.source}</td>
                                                        <td>
                                                            <div className="d-flex align-items-center gap-2">
                                                                <div className="progress flex-fill rounded-pill" style={{ height: 6, minWidth: 50 }}>
                                                                    <div className="progress-bar bg-success rounded-pill" style={{ width: `${Math.max(enrollment.progress_percent, enrollment.progress_percent > 0 ? 6 : 0)}%` }}></div>
                                                                </div>
                                                                <span className="fs-12">{enrollment.progress_percent}%</span>
                                                            </div>
                                                        </td>
                                                        <td className="text-muted fs-12">{formatDate(enrollment.enrolled_at)}</td>
                                                        <td>
                                                            {enrollment.order ? (
                                                                <a href={route('admin.orders.show', enrollment.order.id)} className="fs-12">{enrollment.order.order_number}</a>
                                                            ) : '—'}
                                                        </td>
                                                        <td>
                                                            {enrollment.status !== 'cancelled' && (
                                                                <button type="button" className="action-btn action-btn--delete" title="إلغاء" onClick={() => confirmCancelEnrollment(enrollment)}>
                                                                    <i className="ri-close-circle-line"></i>
                                                                </button>
                                                            )}
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            </div>

                            <div className="card custom-card data-table-card">
                                <div className="card-header"><span className="fw-bold">الطلبات</span></div>
                                <div className="card-body p-0">
                                    <div className="table-responsive">
                                        <table className="table data-table mb-0">
                                            <thead>
                                                <tr><th>رقم الطلب</th><th>الحالة</th><th>المبلغ</th><th>التاريخ</th><th></th></tr>
                                            </thead>
                                            <tbody>
                                                {(!student.orders || student.orders.length === 0) && (
                                                    <tr><td colSpan={5} className="text-center text-muted py-4">لا توجد طلبات</td></tr>
                                                )}
                                                {student.orders?.map((order) => (
                                                    <tr key={order.id}>
                                                        <td>{order.order_number}</td>
                                                        <td>{ORDER_STATUS_LABEL[order.status] || order.status}</td>
                                                        <td>{Number(order.total).toLocaleString(undefined, { minimumFractionDigits: 2 })} {order.currency}</td>
                                                        <td>{formatDate(order.created_at)}</td>
                                                        <td><a href={route('admin.orders.show', order.id)} className="btn btn-sm btn-light border">عرض</a></td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {can('enrollment-manage') && (
                <GrantEnrollmentModal
                    ref={grantModalRef}
                    studentsSearchUrl={route('admin.enrollments.search-students')}
                    coursesSearchUrl={route('admin.enrollments.search-courses')}
                    storeUrl={route('admin.enrollments.store')}
                />
            )}
        </AdminLayout>
    );
}
