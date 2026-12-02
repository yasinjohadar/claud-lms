import { useEffect, useRef, useState } from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/Admin/AdminLayout';
import PageHeader from '../../../Components/Admin/PageHeader';
import Alerts from '../../../Components/Admin/Alerts';
import StatCardGradient from '../../../Components/Admin/StatCardGradient';
import Pagination from '../../../Components/Admin/Pagination';
import ImpersonateModal from '../../../Components/Admin/ImpersonateModal';
import GrantEnrollmentModal from '../../../Components/Admin/GrantEnrollmentModal';
import CopyButton from '../../../Components/Admin/CopyButton';
import { showToast } from '../../../lib/toast';
import { confirmAction } from '../../../lib/confirm';
import { STUDENT_STATUS_LABEL as STATUS_LABELS, STUDENT_STATUS_BADGE as STATUS_BADGE, formatDate } from '../../../lib/labels';

export default function StudentsIndex({ students, stats, statusOptions, filters }) {
    const { auth } = usePage().props;
    const permissions = auth?.permissions || [];
    const can = (p) => permissions.includes(p);

    const [search, setSearch] = useState(filters.search || '');
    const [status, setStatus] = useState(filters.status || '');
    const searchDebounce = useRef(null);

    const impersonateModalRef = useRef(null);
    const grantModalRef = useRef(null);
    const [busyStudentId, setBusyStudentId] = useState(null);

    function applyFilters(next) {
        router.get(route('admin.students.index'), next, {
            preserveState: true,
            preserveScroll: true,
            replace: true,
            only: ['students', 'stats', 'filters'],
        });
    }

    function handleSearchChange(value) {
        setSearch(value);
        clearTimeout(searchDebounce.current);
        searchDebounce.current = setTimeout(() => applyFilters({ search: value, status }), 400);
    }

    function handleStatusChange(value) {
        setStatus(value);
        applyFilters({ search, status: value });
    }

    function resetFilters() {
        setSearch('');
        setStatus('');
        router.get(route('admin.students.index'), {}, { preserveScroll: true });
    }

    function confirmDelete(student) {
        confirmAction({
            title: 'حذف الطالب',
            message: `هل أنت متأكد من حذف ${student.user?.name || 'هذا الطالب'}؟ سيتم حذف حساب المستخدم أيضاً.`,
            variant: 'danger',
            confirmText: 'نعم، احذف',
            onConfirm: () => new Promise((resolve) => {
                router.delete(route('admin.students.destroy', student.id), {
                    preserveScroll: true,
                    onSuccess: () => showToast('تم حذف الطالب بنجاح', 'success'),
                    onFinish: resolve,
                });
            }),
        });
    }

    function confirmToggleStatus(student) {
        const user = student.user;
        const isActive = student.status === 'active' && !!user?.is_active;

        confirmAction({
            title: isActive ? 'تأكيد إيقاف الطالب' : 'تأكيد تفعيل الطالب',
            message: isActive
                ? 'لن يتمكن الطالب من الدخول إلى النظام حتى إعادة تفعيل حسابه.'
                : 'سيتمكن الطالب من الدخول واستخدام النظام.',
            subject: user?.name,
            subjectMeta: user?.email,
            variant: isActive ? 'warning' : 'success',
            confirmText: isActive ? 'نعم، أوقف' : 'نعم، فعّل',
            onConfirm: async () => {
                setBusyStudentId(student.id);
                try {
                    const res = await fetch(route('admin.students.toggle-status', student.id), {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                            'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content,
                            Accept: 'application/json',
                        },
                        body: JSON.stringify({ is_active: !isActive }),
                    });
                    const data = await res.json();
                    if (!res.ok || !data.success) {
                        showToast(data.message || 'حدث خطأ', 'error');
                        return;
                    }
                    showToast(data.message || 'تم التحديث بنجاح', 'success');
                    router.reload({ only: ['students', 'stats'] });
                } catch {
                    showToast('حدث خطأ أثناء التحديث', 'error');
                } finally {
                    setBusyStudentId(null);
                }
            },
        });
    }

    const headerActions = (
        <>
            {can('enrollment-manage') && (
                <button
                    type="button"
                    className="btn btn-success btn-wave me-2"
                    onClick={() => grantModalRef.current.open({})}
                >
                    <i className="ri-user-add-line me-1"></i> تسجيل في كورس
                </button>
            )}
            <Link href={route('admin.students.create')} className="btn btn-link text-primary fw-bold text-decoration-none p-0">
                <i className="ri-user-add-line me-1 fs-18"></i> إضافة طالب
            </Link>
        </>
    );

    return (
        <AdminLayout>
            <Head title="قائمة الطلاب" />

            <div className="main-content app-content">
                <div className="container-fluid">
                    <Alerts />

                    <PageHeader
                        breadcrumbs={[
                            { label: 'لوحة التحكم', url: route('admin.dashboard'), inertia: true },
                            { label: 'الطلاب' },
                        ]}
                        title="إدارة الطلاب"
                        subtitle="ملفات الطلاب والتسجيلات والتقدم"
                        actions={headerActions}
                    />

                    <div className="row g-3 mb-4">
                        <StatCardGradient variant="purple" icon="ri-graduation-cap-line" label="إجمالي الطلاب" value={stats.total.toLocaleString()} hint="كل الملفات" />
                        <StatCardGradient variant="green" icon="ri-checkbox-circle-line" label="طلاب نشطون" value={stats.active.toLocaleString()} hint="حالة active" />
                        <StatCardGradient variant="cyan" icon="ri-book-open-line" label="مسجّلون بكورسات" value={stats.enrolled.toLocaleString()} hint="تسجيل نشط" />
                        <StatCardGradient variant="orange" icon="ri-filter-3-line" label="نتائج الفلتر" value={stats.filtered.toLocaleString()} hint="حسب البحث" />
                    </div>

                    <div className="filter-panel">
                        <div className="filter-panel__title">تصفية الطلاب</div>
                        <div className="filter-panel__subtitle">ابحث بالاسم أو البريد أو رمز الطالب</div>
                        <div className="row g-2 g-md-3 align-items-end">
                            <div className="col-lg-5">
                                <label className="form-label fs-12 text-muted mb-1">بحث</label>
                                <div className="search-input-wrap">
                                    <i className="ri-search-line"></i>
                                    <input
                                        type="text"
                                        className="form-control"
                                        placeholder="الاسم، البريد، الهاتف، رمز الطالب..."
                                        value={search}
                                        onChange={(e) => handleSearchChange(e.target.value)}
                                        autoComplete="off"
                                    />
                                </div>
                            </div>
                            <div className="col-lg-4">
                                <label className="form-label fs-12 text-muted mb-1">الحالة</label>
                                <select className="form-select" value={status} onChange={(e) => handleStatusChange(e.target.value)}>
                                    <option value="">كل الحالات</option>
                                    {Object.entries(statusOptions).map(([value, label]) => (
                                        <option key={value} value={value}>{label}</option>
                                    ))}
                                </select>
                            </div>
                            <div className="col-lg-3 d-flex gap-2">
                                <button type="button" className="btn btn-light border" onClick={resetFilters} title="مسح الفلاتر">
                                    <i className="ri-refresh-line me-1"></i> إعادة تعيين
                                </button>
                            </div>
                        </div>
                    </div>

                    <div className="card custom-card data-table-card">
                        <div className="card-header d-flex align-items-center justify-content-between flex-wrap gap-2">
                            <div className="d-flex align-items-center gap-2">
                                <span className="fw-bold fs-16">قائمة الطلاب</span>
                                <span className="table-count-badge">{stats.filtered.toLocaleString()}</span>
                            </div>
                        </div>
                        <div className="card-body p-0">
                            <div className="table-responsive">
                                <table className="table data-table mb-0">
                                    <thead>
                                        <tr>
                                            <th style={{ width: 50 }}>#</th>
                                            <th style={{ minWidth: 200 }}>الطالب</th>
                                            <th style={{ minWidth: 120 }}>رمز الطالب</th>
                                            <th style={{ minWidth: 220 }}>البريد</th>
                                            <th style={{ minWidth: 110 }}>الحالة</th>
                                            <th style={{ minWidth: 110 }}>التفعيل</th>
                                            <th style={{ minWidth: 100 }}>كورسات</th>
                                            <th style={{ minWidth: 120 }}>تاريخ التسجيل</th>
                                            <th style={{ minWidth: 80 }}>إجراء</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {students.data.length === 0 && (
                                            <tr>
                                                <td colSpan={9}>
                                                    <div className="empty-state">
                                                        <div className="empty-state-icon"><i className="ri-graduation-cap-line"></i></div>
                                                        <h5 className="fw-bold mb-2">لا يوجد طلاب</h5>
                                                        <p className="text-muted mb-3">لم يتم العثور على طلاب مطابقين.</p>
                                                        <Link href={route('admin.students.create')} className="btn btn-primary btn-sm">إضافة طالب</Link>
                                                    </div>
                                                </td>
                                            </tr>
                                        )}
                                        {students.data.map((student, index) => {
                                            const user = student.user;
                                            const initials = user ? user.name.trim().charAt(0).toUpperCase() : 'ط';
                                            const isActive = student.status === 'active' && !!user?.is_active;
                                            const canToggle = user && auth.user.id !== user.id && ['active', 'suspended', 'inactive'].includes(student.status);

                                            return (
                                                <tr key={student.id}>
                                                    <td className="text-muted fw-medium">{students.from + index}</td>
                                                    <td>
                                                        <div className="d-flex align-items-center gap-2">
                                                            <span className={`row-avatar ${index % 2 === 1 ? 'row-avatar--alt' : ''}`}>{initials}</span>
                                                            <div>
                                                                <Link href={route('admin.students.show', student.id)} className="fw-bold row-title-link text-decoration-none d-block">
                                                                    {user?.name || '—'}
                                                                </Link>
                                                                {user?.phone && <span className="text-muted fs-11" dir="ltr">{user.phone}</span>}
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td><span className="badge-soft badge-soft-primary">{student.student_code || '—'}</span></td>
                                                    <td>
                                                        {user?.email ? (
                                                            <div className="d-flex align-items-center gap-1">
                                                                <span dir="ltr" className="text-primary">{user.email}</span>
                                                                <CopyButton text={user.email} label="تم نسخ البريد" />
                                                            </div>
                                                        ) : <span className="text-muted">—</span>}
                                                    </td>
                                                    <td>
                                                        <span className={`badge-soft ${STATUS_BADGE[student.status] || 'badge-soft-secondary'}`}>
                                                            {STATUS_LABELS[student.status] || student.status}
                                                        </span>
                                                    </td>
                                                    <td>
                                                        {can('student-toggle-status') ? (
                                                            canToggle ? (
                                                                <label className={`activation-pill mb-0 ${isActive ? 'activation-pill--active' : 'activation-pill--inactive'}`}>
                                                                    <input
                                                                        type="checkbox"
                                                                        className="toggle-status"
                                                                        checked={isActive}
                                                                        disabled={busyStudentId === student.id}
                                                                        onChange={() => confirmToggleStatus(student)}
                                                                    />
                                                                    <i className="ri-shut-down-line"></i>
                                                                    <span className="toggle-label">{isActive ? 'نشط' : 'موقوف'}</span>
                                                                </label>
                                                            ) : <span className="text-muted fs-12">—</span>
                                                        ) : (
                                                            <span className={`badge-soft ${isActive ? 'badge-soft-success' : 'badge-soft-warning'}`}>
                                                                {isActive ? 'نشط' : 'موقوف'}
                                                            </span>
                                                        )}
                                                    </td>
                                                    <td>{student.active_enrollments_count}</td>
                                                    <td><span className="meta-text">{formatDate(student.created_at)}</span></td>
                                                    <td>
                                                        <div className="action-btn-group">
                                                            <Link className="action-btn action-btn--view" title="عرض" href={route('admin.students.show', student.id)}>
                                                                <i className="ri-eye-line"></i>
                                                            </Link>
                                                            {can('enrollment-manage') && (
                                                                <button
                                                                    type="button"
                                                                    className="action-btn action-btn--success"
                                                                    title="تسجيل في كورس"
                                                                    onClick={() => grantModalRef.current.open({
                                                                        studentId: student.id,
                                                                        studentLabel: `${user?.name || 'طالب'}${student.student_code ? ' — #' + student.student_code : ''}`,
                                                                    })}
                                                                >
                                                                    <i className="ri-user-add-line"></i>
                                                                </button>
                                                            )}
                                                            <Link className="action-btn action-btn--edit" title="تعديل" href={route('admin.students.edit', student.id)}>
                                                                <i className="ri-pencil-line"></i>
                                                            </Link>
                                                            {can('student-impersonate') && user && (
                                                                <button
                                                                    type="button"
                                                                    className="action-btn action-btn--impersonate"
                                                                    title={`الدخول كـ ${user.name}`}
                                                                    onClick={() => impersonateModalRef.current.open({
                                                                        url: route('admin.students.impersonate', student.id),
                                                                        studentName: user.name,
                                                                    })}
                                                                >
                                                                    <i className="ri-shield-user-line"></i>
                                                                </button>
                                                            )}
                                                            <button
                                                                type="button"
                                                                className="action-btn action-btn--delete"
                                                                title="حذف"
                                                                onClick={() => confirmDelete(student)}
                                                            >
                                                                <i className="ri-delete-bin-line"></i>
                                                            </button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                            {students.last_page > 1 && (
                                <div className="card-footer border-top bg-transparent py-3">
                                    <Pagination meta={students} only={['students', 'stats', 'filters']} />
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {can('student-impersonate') && <ImpersonateModal ref={impersonateModalRef} />}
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
