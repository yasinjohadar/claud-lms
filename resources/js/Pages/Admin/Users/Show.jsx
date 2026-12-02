import { useRef } from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/Admin/AdminLayout';
import PageHeader from '../../../Components/Admin/PageHeader';
import Alerts from '../../../Components/Admin/Alerts';
import GrantEnrollmentModal from '../../../Components/Admin/GrantEnrollmentModal';
import { showToast } from '../../../lib/toast';
import { confirmAction } from '../../../lib/confirm';
import {
    ENROLLMENT_STATUS_LABEL, ENROLLMENT_STATUS_BADGE, ENROLLMENT_SOURCE_LABEL,
    ORDER_STATUS_LABEL, STUDENT_STATUS_LABEL, USER_STATUS_LABEL, formatDate,
} from '../../../lib/labels';

export default function Show({ user, student, stats }) {
    const { auth } = usePage().props;
    const can = (p) => (auth?.permissions || []).includes(p);

    const grantModalRef = useRef(null);
    const isStudent = student !== null;
    const initials = user.name.trim().charAt(0).toUpperCase();
    const roleNames = user.roles?.map((r) => r.name) || [];
    const primaryRole = roleNames[0];
    const studentLabel = isStudent ? `${user.name}${student.student_code ? ' — #' + student.student_code : ''}` : null;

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
            {isStudent && can('enrollment-manage') && (
                <button type="button" className="btn btn-success btn-wave me-2" onClick={() => grantModalRef.current.open({ studentId: student.id, studentLabel })}>
                    <i className="ri-user-add-line me-1"></i> تسجيل في كورس
                </button>
            )}
            {isStudent && (
                <Link href={route('admin.students.edit', student.id)} className="btn btn-light border btn-wave me-2">
                    <i className="ri-user-settings-line me-1"></i> تعديل ملف الطالب
                </Link>
            )}
            <Link href={route('admin.users.edit', user.id)} className="btn btn-primary btn-wave me-2">
                <i className="ri-pencil-line me-1"></i> تعديل الحساب
            </Link>
            <Link href={route('admin.users.index')} className="btn btn-light border btn-wave">
                <i className="ri-arrow-right-line me-1"></i> رجوع
            </Link>
        </>
    );

    return (
        <AdminLayout>
            <Head title={`ملف المستخدم — ${user.name}`} />
            <div className="main-content app-content">
                <div className="container-fluid">
                    <Alerts />

                    <PageHeader
                        breadcrumbs={[
                            { label: 'لوحة التحكم', url: route('admin.dashboard'), inertia: true },
                            { label: 'المستخدمون', url: route('admin.users.index'), inertia: true },
                            { label: user.name },
                        ]}
                        title={user.name}
                        subtitle={[user.email, primaryRole, isStudent ? STUDENT_STATUS_LABEL[student.status] : null].filter(Boolean).join(' • ')}
                        actions={headerActions}
                    />

                    {isStudent && (
                        <>
                            <div className="row g-3 mb-4">
                                <div className="col-sm-6 col-xl-3">
                                    <div className="stat-card-gradient stat-card-gradient--purple">
                                        <div className="stat-card-gradient__icon-wrap"><div className="stat-card-gradient__icon"><i className="ri-book-mark-line"></i></div></div>
                                        <div className="stat-card-gradient__body">
                                            <div className="stat-card-gradient__label">إجمالي التسجيلات</div>
                                            <div className="stat-card-gradient__value">{stats.enrollments}</div>
                                            <div className="stat-card-gradient__hint">كل الكورسات</div>
                                        </div>
                                    </div>
                                </div>
                                <div className="col-sm-6 col-xl-3">
                                    <div className="stat-card-gradient stat-card-gradient--green">
                                        <div className="stat-card-gradient__icon-wrap"><div className="stat-card-gradient__icon"><i className="ri-play-circle-line"></i></div></div>
                                        <div className="stat-card-gradient__body">
                                            <div className="stat-card-gradient__label">كورسات نشطة</div>
                                            <div className="stat-card-gradient__value">{stats.active}</div>
                                            <div className="stat-card-gradient__hint">حالة active</div>
                                        </div>
                                    </div>
                                </div>
                                <div className="col-sm-6 col-xl-3">
                                    <div className="stat-card-gradient stat-card-gradient--cyan">
                                        <div className="stat-card-gradient__icon-wrap"><div className="stat-card-gradient__icon"><i className="ri-checkbox-circle-line"></i></div></div>
                                        <div className="stat-card-gradient__body">
                                            <div className="stat-card-gradient__label">مكتملة</div>
                                            <div className="stat-card-gradient__value">{stats.completed}</div>
                                            <div className="stat-card-gradient__hint">أنهى التعلم</div>
                                        </div>
                                    </div>
                                </div>
                                <div className="col-sm-6 col-xl-3">
                                    <div className="stat-card-gradient stat-card-gradient--orange">
                                        <div className="stat-card-gradient__icon-wrap"><div className="stat-card-gradient__icon"><i className="ri-shopping-bag-line"></i></div></div>
                                        <div className="stat-card-gradient__body">
                                            <div className="stat-card-gradient__label">الطلبات</div>
                                            <div className="stat-card-gradient__value">{stats.orders}</div>
                                            <div className="stat-card-gradient__hint">سجل الشراء</div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="card custom-card data-table-card mb-4">
                                <div className="card-header d-flex align-items-center justify-content-between flex-wrap gap-2">
                                    <span className="fw-bold fs-16"><i className="ri-book-open-line text-primary me-2"></i>الكورسات المسجّلة</span>
                                    <div className="d-flex gap-2">
                                        {can('enrollment-manage') && (
                                            <button type="button" className="btn btn-sm btn-success btn-wave" onClick={() => grantModalRef.current.open({ studentId: student.id, studentLabel })}>
                                                <i className="ri-add-line me-1"></i> تسجيل جديد
                                            </button>
                                        )}
                                        <a href={route('admin.enrollments.index') + `?student_id=${student.id}`} className="btn btn-sm btn-light border">إدارة التسجيلات</a>
                                    </div>
                                </div>
                                <div className="card-body p-0">
                                    <div className="table-responsive">
                                        <table className="table data-table mb-0">
                                            <thead>
                                                <tr>
                                                    <th>الكورس</th><th>الحالة</th><th>المصدر</th><th>التقدم</th>
                                                    <th>تاريخ التسجيل</th><th>الطلب</th>
                                                    {can('enrollment-manage') && <th style={{ width: 60 }}></th>}
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {(!student.enrollments || student.enrollments.length === 0) && (
                                                    <tr>
                                                        <td colSpan={can('enrollment-manage') ? 7 : 6} className="text-center text-muted py-5">
                                                            <i className="ri-book-open-line fs-24 d-block mb-2 opacity-50"></i>
                                                            لا توجد كورسات مسجّلة بعد
                                                            {can('enrollment-manage') && (
                                                                <div className="mt-3">
                                                                    <button type="button" className="btn btn-sm btn-success btn-wave" onClick={() => grantModalRef.current.open({ studentId: student.id, studentLabel })}>
                                                                        تسجيل في أول كورس
                                                                    </button>
                                                                </div>
                                                            )}
                                                        </td>
                                                    </tr>
                                                )}
                                                {student.enrollments?.map((enrollment) => (
                                                    <tr key={enrollment.id}>
                                                        <td>
                                                            <span className="fw-semibold d-block">{enrollment.course?.title || '—'}</span>
                                                            {enrollment.course?.slug && <span className="text-muted fs-11">{enrollment.course.slug}</span>}
                                                        </td>
                                                        <td><span className={`badge-soft ${ENROLLMENT_STATUS_BADGE[enrollment.status] || 'badge-soft-secondary'}`}>{ENROLLMENT_STATUS_LABEL[enrollment.status] || enrollment.status}</span></td>
                                                        <td>{ENROLLMENT_SOURCE_LABEL[enrollment.source] || enrollment.source}</td>
                                                        <td>
                                                            <div className="d-flex align-items-center gap-2">
                                                                <div className="progress flex-fill rounded-pill" style={{ height: 6, minWidth: 60 }}>
                                                                    <div className="progress-bar bg-success rounded-pill" style={{ width: `${Math.max(enrollment.progress_percent, enrollment.progress_percent > 0 ? 6 : 0)}%` }}></div>
                                                                </div>
                                                                <span className="fs-12 text-muted">{enrollment.progress_percent}%</span>
                                                            </div>
                                                        </td>
                                                        <td className="text-muted fs-12">{formatDate(enrollment.enrolled_at)}</td>
                                                        <td>
                                                            {enrollment.order ? (
                                                                <a href={route('admin.orders.show', enrollment.order.id)} className="fs-12">{enrollment.order.order_number}</a>
                                                            ) : <span className="text-muted">—</span>}
                                                        </td>
                                                        {can('enrollment-manage') && (
                                                            <td>
                                                                {enrollment.status !== 'cancelled' && (
                                                                    <button type="button" className="action-btn action-btn--delete" title="إلغاء التسجيل" onClick={() => confirmCancelEnrollment(enrollment)}>
                                                                        <i className="ri-close-circle-line"></i>
                                                                    </button>
                                                                )}
                                                            </td>
                                                        )}
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            </div>
                        </>
                    )}

                    <div className="row g-4">
                        <div className="col-lg-4">
                            <div className="card custom-card mb-4">
                                <div className="card-body text-center pt-4 pb-3">
                                    {user.photo ? (
                                        <img src={`/storage/${user.photo}`} className="rounded-circle mb-3" width="88" height="88" style={{ objectFit: 'cover' }} alt="" />
                                    ) : (
                                        <span className="row-avatar row-avatar--lg d-inline-flex mb-3" style={{ width: 88, height: 88, fontSize: '2rem' }}>{initials}</span>
                                    )}
                                    <h5 className="fw-bold mb-1">{user.name}</h5>
                                    {user.username && <p className="text-muted fs-13 mb-2" dir="ltr">@{user.username}</p>}
                                    <div className="d-flex flex-wrap justify-content-center gap-2 mb-3">
                                        {roleNames.map((role) => <span className="badge-soft badge-soft-primary" key={role}>{role}</span>)}
                                        <span className={`badge-soft ${user.is_active ? 'badge-soft-success' : 'badge-soft-danger'}`}>
                                            {user.is_active ? 'مفعّل' : 'غير مفعّل'}
                                        </span>
                                    </div>
                                    {isStudent && student.student_code && (
                                        <div className="text-muted fs-12">رمز الطالب: <span className="fw-semibold">{student.student_code}</span></div>
                                    )}
                                </div>
                            </div>

                            <div className="card custom-card mb-4">
                                <div className="card-header"><span className="fw-bold">بيانات التواصل</span></div>
                                <div className="card-body">
                                    <ul className="list-unstyled mb-0 user-profile-meta">
                                        <li className="mb-3">
                                            <span className="text-muted fs-12 d-block mb-1">البريد الإلكتروني</span>
                                            <span dir="ltr" className="fw-medium">{user.email}</span>
                                        </li>
                                        <li className="mb-3">
                                            <span className="text-muted fs-12 d-block mb-1">الهاتف</span>
                                            {user.phone ? (
                                                <a href={`https://wa.me/${user.phone.replace(/[^0-9]/g, '')}`} target="_blank" rel="noopener" className="text-success text-decoration-none" dir="ltr">
                                                    <i className="ri-whatsapp-line me-1"></i>{user.phone}
                                                </a>
                                            ) : <span className="text-muted">—</span>}
                                        </li>
                                        <li>
                                            <span className="text-muted fs-12 d-block mb-1">حالة الحساب</span>
                                            <span className="fw-medium">{USER_STATUS_LABEL[user.status] || user.status}</span>
                                        </li>
                                    </ul>
                                </div>
                            </div>

                            {isStudent && (
                                <div className="card custom-card mb-4">
                                    <div className="card-header"><span className="fw-bold">ملف الطالب</span></div>
                                    <div className="card-body">
                                        <ul className="list-unstyled mb-0 user-profile-meta">
                                            <li className="mb-2"><span className="text-muted">الحالة:</span> <span className="fw-medium">{STUDENT_STATUS_LABEL[student.status] || student.status}</span></li>
                                            <li className="mb-2"><span className="text-muted">الدولة:</span> {student.country || '—'}</li>
                                            <li className="mb-2"><span className="text-muted">المدينة:</span> {student.city || '—'}</li>
                                            <li className="mb-2"><span className="text-muted">التعليم:</span> {student.education_level || '—'}</li>
                                            {student.university && <li className="mb-2"><span className="text-muted">الجامعة:</span> {student.university}</li>}
                                            {student.major && <li className="mb-2"><span className="text-muted">التخصص:</span> {student.major}</li>}
                                            <li className="mb-2"><span className="text-muted">مسجّل منذ:</span> {formatDate(student.created_at, { day: 'numeric', month: 'long', year: 'numeric' })}</li>
                                            {student.bio && (
                                                <li className="mt-3 pt-3 border-top">
                                                    <span className="text-muted fs-12 d-block mb-1">نبذة</span>
                                                    <span className="fs-13">{student.bio}</span>
                                                </li>
                                            )}
                                        </ul>
                                        <Link href={route('admin.students.show', student.id)} className="btn btn-light border w-100 mt-3 btn-wave fs-13">
                                            <i className="ri-external-link-line me-1"></i> عرض صفحة الطالب الكاملة
                                        </Link>
                                    </div>
                                </div>
                            )}

                            <div className="card custom-card">
                                <div className="card-header"><span className="fw-bold">نشاط الحساب</span></div>
                                <div className="card-body">
                                    <ul className="list-unstyled mb-0 user-profile-meta fs-13">
                                        <li className="mb-2">
                                            <span className="text-muted">تاريخ الإنشاء:</span> {formatDate(user.created_at, { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                                        </li>
                                        <li className="mb-2">
                                            <span className="text-muted">آخر دخول:</span> {formatDate(user.last_login_at, { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                                        </li>
                                        {user.last_login_ip && (
                                            <li><span className="text-muted">آخر IP:</span> <span dir="ltr">{user.last_login_ip}</span></li>
                                        )}
                                    </ul>
                                </div>
                            </div>
                        </div>

                        <div className="col-lg-8">
                            {isStudent && student.orders?.length > 0 && (
                                <div className="card custom-card data-table-card mb-4">
                                    <div className="card-header"><span className="fw-bold">الطلبات</span></div>
                                    <div className="card-body p-0">
                                        <div className="table-responsive">
                                            <table className="table data-table mb-0">
                                                <thead>
                                                    <tr><th>رقم الطلب</th><th>الحالة</th><th>المبلغ</th><th>التاريخ</th><th></th></tr>
                                                </thead>
                                                <tbody>
                                                    {student.orders.map((order) => (
                                                        <tr key={order.id}>
                                                            <td className="fw-semibold">{order.order_number}</td>
                                                            <td>{ORDER_STATUS_LABEL[order.status] || order.status}</td>
                                                            <td>{Number(order.total).toLocaleString(undefined, { minimumFractionDigits: 2 })} {order.currency}</td>
                                                            <td className="text-muted fs-12">{formatDate(order.created_at)}</td>
                                                            <td><a href={route('admin.orders.show', order.id)} className="btn btn-sm btn-light border">عرض</a></td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {!isStudent ? (
                                <div className="card custom-card">
                                    <div className="card-header"><span className="fw-bold">معلومات الحساب</span></div>
                                    <div className="card-body">
                                        <p className="text-muted fs-13 mb-4">هذا المستخدم ليس لديه ملف طالب مرتبط. يمكنك إدارة بيانات الحساب والأدوار من صفحة التعديل.</p>
                                        <div className="row g-3">
                                            <div className="col-sm-6">
                                                <div className="p-3 rounded border bg-light">
                                                    <span className="text-muted fs-12 d-block mb-1">الأدوار</span>
                                                    <span className="fw-semibold">{roleNames.join('، ') || '—'}</span>
                                                </div>
                                            </div>
                                            <div className="col-sm-6">
                                                <div className="p-3 rounded border bg-light">
                                                    <span className="text-muted fs-12 d-block mb-1">التفعيل</span>
                                                    <span className="fw-semibold">{user.is_active ? 'مفعّل' : 'غير مفعّل'}</span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ) : student.learning_goals ? (
                                <div className="card custom-card">
                                    <div className="card-header"><span className="fw-bold">أهداف التعلّم</span></div>
                                    <div className="card-body">
                                        <p className="mb-0 fs-13 text-muted">{student.learning_goals}</p>
                                    </div>
                                </div>
                            ) : null}
                        </div>
                    </div>
                </div>
            </div>

            {isStudent && can('enrollment-manage') && (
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
