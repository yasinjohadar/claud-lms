import { useRef, useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/Admin/AdminLayout';
import PageHeader from '../../../Components/Admin/PageHeader';
import Alerts from '../../../Components/Admin/Alerts';
import StatCardGradient from '../../../Components/Admin/StatCardGradient';
import Pagination from '../../../Components/Admin/Pagination';
import GrantEnrollmentModal from '../../../Components/Admin/GrantEnrollmentModal';
import { showToast } from '../../../lib/toast';
import { confirmAction } from '../../../lib/confirm';
import { ENROLLMENT_STATUS_LABEL, ENROLLMENT_STATUS_BADGE, ENROLLMENT_SOURCE_LABEL, formatDate } from '../../../lib/labels';

export default function EnrollmentsIndex({ enrollments, stats, filters }) {
    const [search, setSearch] = useState(filters.search || '');
    const [status, setStatus] = useState(filters.status || '');
    const [source, setSource] = useState(filters.source || '');
    const debounce = useRef(null);
    const grantModalRef = useRef(null);

    const lockedFilters = {
        student_id: filters.student_id || '',
        course_id: filters.course_id || '',
        order_id: filters.order_id || '',
    };
    const hasLockedFilter = Object.values(lockedFilters).some(Boolean);

    function applyFilters(next) {
        router.get(route('admin.enrollments.index'), { ...lockedFilters, ...next }, {
            preserveState: true,
            preserveScroll: true,
            replace: true,
            only: ['enrollments', 'stats', 'filters'],
        });
    }

    function handleSearchChange(value) {
        setSearch(value);
        clearTimeout(debounce.current);
        debounce.current = setTimeout(() => applyFilters({ search: value, status, source }), 400);
    }

    function handleStatusChange(value) {
        setStatus(value);
        applyFilters({ search, status: value, source });
    }

    function handleSourceChange(value) {
        setSource(value);
        applyFilters({ search, status, source: value });
    }

    function resetFilters() {
        setSearch(''); setStatus(''); setSource('');
        router.get(route('admin.enrollments.index'), {}, { preserveScroll: true });
    }

    function confirmCancel(enrollment) {
        const studentName = enrollment.student?.user?.name || 'الطالب';
        const courseTitle = enrollment.course?.title || 'الكورس';

        confirmAction({
            title: 'إلغاء التسجيل',
            message: 'سيتم إلغاء وصول الطالب إلى هذا الكورس. يمكنك إعادة التسجيل لاحقاً.',
            subject: `${studentName} — ${courseTitle}`,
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

    return (
        <AdminLayout>
            <Head title="التسجيلات" />
            <div className="main-content app-content">
                <div className="container-fluid">
                    <Alerts />

                    <PageHeader
                        breadcrumbs={[
                            { label: 'لوحة التحكم', url: route('admin.dashboard'), inertia: true },
                            { label: 'التسجيلات' },
                        ]}
                        title="إدارة التسجيلات"
                        subtitle="ضم الطلاب في الكورسات ومتابعة الحالة والتقدم"
                        actions={(
                            <button type="button" className="btn btn-primary btn-wave" onClick={() => grantModalRef.current.open({})}>
                                <i className="ri-user-add-line me-1"></i> تسجيل جديد
                            </button>
                        )}
                    />

                    <div className="row g-3 mb-4">
                        <StatCardGradient variant="purple" icon="ri-book-mark-line" label="إجمالي التسجيلات" value={stats.total.toLocaleString()} hint="كل السجلات" />
                        <StatCardGradient variant="green" icon="ri-checkbox-circle-line" label="نشطة" value={stats.active.toLocaleString()} hint="حالة active" />
                        <StatCardGradient variant="cyan" icon="ri-shield-user-line" label="منح إداري" value={stats.admin_granted.toLocaleString()} hint="مصدر admin_grant" />
                        <StatCardGradient variant="orange" icon="ri-shopping-bag-line" label="مرتبطة بطلب" value={stats.via_order.toLocaleString()} hint="عبر الشراء" />
                    </div>

                    <div className="filter-panel">
                        <div className="filter-panel__title">تصفية التسجيلات</div>
                        <div className="filter-panel__subtitle">ابحث بالطالب أو الكورس أو رقم الطلب</div>
                        <div className="row g-2 g-md-3 align-items-end">
                            <div className="col-lg-4">
                                <label className="form-label fs-12 text-muted mb-1">بحث</label>
                                <div className="search-input-wrap">
                                    <i className="ri-search-line"></i>
                                    <input
                                        type="text" className="form-control" placeholder="اسم الطالب، البريد، الكورس، رقم الطلب..."
                                        value={search} onChange={(e) => handleSearchChange(e.target.value)} autoComplete="off"
                                    />
                                </div>
                            </div>
                            <div className="col-lg-2">
                                <label className="form-label fs-12 text-muted mb-1">الحالة</label>
                                <select className="form-select" value={status} onChange={(e) => handleStatusChange(e.target.value)}>
                                    <option value="">كل الحالات</option>
                                    {Object.entries(ENROLLMENT_STATUS_LABEL).map(([value, label]) => (
                                        <option key={value} value={value}>{label}</option>
                                    ))}
                                </select>
                            </div>
                            <div className="col-lg-2">
                                <label className="form-label fs-12 text-muted mb-1">المصدر</label>
                                <select className="form-select" value={source} onChange={(e) => handleSourceChange(e.target.value)}>
                                    <option value="">كل المصادر</option>
                                    {Object.entries(ENROLLMENT_SOURCE_LABEL).map(([value, label]) => (
                                        <option key={value} value={value}>{label}</option>
                                    ))}
                                </select>
                            </div>
                            <div className="col-lg-4 d-flex gap-2">
                                <button type="button" className="btn btn-light border w-100" onClick={resetFilters} title="مسح الفلاتر">
                                    <i className="ri-refresh-line me-1"></i> إعادة تعيين
                                </button>
                            </div>
                        </div>
                        {hasLockedFilter && (
                            <div className="mt-2">
                                {lockedFilters.student_id && <span className="badge badge-soft-primary me-1">فلتر: طالب #{lockedFilters.student_id}</span>}
                                {lockedFilters.course_id && <span className="badge badge-soft-info me-1">فلتر: كورس #{lockedFilters.course_id}</span>}
                                {lockedFilters.order_id && <span className="badge badge-soft-warning me-1">فلتر: طلب #{lockedFilters.order_id}</span>}
                            </div>
                        )}
                    </div>

                    <div className="card custom-card data-table-card">
                        <div className="card-header d-flex align-items-center justify-content-between flex-wrap gap-2">
                            <div className="d-flex align-items-center gap-2">
                                <span className="fw-bold fs-16">قائمة التسجيلات</span>
                                <span className="table-count-badge">{stats.filtered.toLocaleString()}</span>
                            </div>
                        </div>
                        <div className="card-body p-0">
                            <div className="table-responsive">
                                <table className="table data-table mb-0">
                                    <thead>
                                        <tr>
                                            <th style={{ minWidth: 180 }}>الطالب</th>
                                            <th style={{ minWidth: 200 }}>الكورس</th>
                                            <th style={{ minWidth: 100 }}>الحالة</th>
                                            <th style={{ minWidth: 110 }}>المصدر</th>
                                            <th style={{ minWidth: 120 }}>التقدم</th>
                                            <th style={{ minWidth: 110 }}>التاريخ</th>
                                            <th style={{ minWidth: 100 }}>الطلب</th>
                                            <th style={{ minWidth: 80 }}>إجراء</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {enrollments.data.length === 0 && (
                                            <tr>
                                                <td colSpan={8}>
                                                    <div className="empty-state py-5">
                                                        <div className="empty-state-icon"><i className="ri-book-mark-line"></i></div>
                                                        <h5 className="fw-bold mb-2">لا توجد تسجيلات</h5>
                                                        <p className="text-muted mb-0">جرّب تغيير الفلاتر أو أنشئ تسجيلاً جديداً.</p>
                                                    </div>
                                                </td>
                                            </tr>
                                        )}
                                        {enrollments.data.map((enrollment) => {
                                            const student = enrollment.student;
                                            const user = student?.user;
                                            const course = enrollment.course;

                                            return (
                                                <tr key={enrollment.id}>
                                                    <td>
                                                        {student ? (
                                                            <>
                                                                <Link href={route('admin.students.show', student.id)} className="fw-bold row-title-link text-decoration-none">
                                                                    {user?.name || '—'}
                                                                </Link>
                                                                <div className="text-muted fs-11">{student.student_code}</div>
                                                            </>
                                                        ) : '—'}
                                                    </td>
                                                    <td>{course ? <span className="fw-semibold">{course.title}</span> : '—'}</td>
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
                                                            <a href={route('admin.orders.show', enrollment.order.id)} className="badge-soft badge-soft-warning text-decoration-none">
                                                                {enrollment.order.order_number}
                                                            </a>
                                                        ) : <span className="text-muted">—</span>}
                                                    </td>
                                                    <td>
                                                        {enrollment.status !== 'cancelled' && (
                                                            <div className="action-btn-group">
                                                                <button type="button" className="action-btn action-btn--delete" title="إلغاء التسجيل" onClick={() => confirmCancel(enrollment)}>
                                                                    <i className="ri-close-circle-line"></i>
                                                                </button>
                                                            </div>
                                                        )}
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                            {enrollments.last_page > 1 && (
                                <div className="card-footer border-top">
                                    <Pagination meta={enrollments} only={['enrollments', 'stats', 'filters']} />
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            <GrantEnrollmentModal
                ref={grantModalRef}
                studentsSearchUrl={route('admin.enrollments.search-students')}
                coursesSearchUrl={route('admin.enrollments.search-courses')}
                storeUrl={route('admin.enrollments.store')}
            />
        </AdminLayout>
    );
}
