import { useRef, useState } from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/Admin/AdminLayout';
import PageHeader from '../../../Components/Admin/PageHeader';
import Alerts from '../../../Components/Admin/Alerts';
import StatCardGradient from '../../../Components/Admin/StatCardGradient';
import Pagination from '../../../Components/Admin/Pagination';
import CopyButton from '../../../Components/Admin/CopyButton';
import { showToast } from '../../../lib/toast';
import { confirmAction } from '../../../lib/confirm';
import { USER_STATUS_LABEL, timeAgo } from '../../../lib/labels';

export default function UsersIndex({ users, stats, filters }) {
    const { auth } = usePage().props;
    const can = (p) => (auth?.permissions || []).includes(p);

    const [query, setQuery] = useState(filters.query || '');
    const [status, setStatus] = useState(filters.status || '');
    const [isActive, setIsActive] = useState(filters.is_active || '');
    const searchDebounce = useRef(null);
    const [busyUserId, setBusyUserId] = useState(null);

    function applyFilters(next) {
        router.get(route('admin.users.index'), next, {
            preserveState: true,
            preserveScroll: true,
            replace: true,
            only: ['users', 'stats', 'filters'],
        });
    }

    function handleQueryChange(value) {
        setQuery(value);
        clearTimeout(searchDebounce.current);
        searchDebounce.current = setTimeout(() => applyFilters({ query: value, status, is_active: isActive }), 400);
    }

    function handleStatusChange(value) {
        setStatus(value);
        applyFilters({ query, status: value, is_active: isActive });
    }

    function handleIsActiveChange(value) {
        setIsActive(value);
        applyFilters({ query, status, is_active: value });
    }

    function resetFilters() {
        setQuery(''); setStatus(''); setIsActive('');
        router.get(route('admin.users.index'), {}, { preserveScroll: true });
    }

    function confirmDelete(user) {
        confirmAction({
            title: 'تأكيد حذف المستخدم',
            message: 'لا يمكن التراجع عن هذا الإجراء. سيتم حذف حساب المستخدم وجميع البيانات المرتبطة به نهائياً.',
            subject: user.name,
            subjectMeta: user.email,
            variant: 'danger',
            confirmText: 'نعم، احذف المستخدم',
            onConfirm: () => new Promise((resolve) => {
                router.delete(route('admin.users.destroy', user.id), {
                    preserveScroll: true,
                    onSuccess: () => showToast('تم حذف المستخدم بنجاح', 'success'),
                    onFinish: resolve,
                });
            }),
        });
    }

    function confirmToggleStatus(user) {
        const isActiveNow = !!user.is_active;

        confirmAction({
            title: isActiveNow ? 'تأكيد إيقاف المستخدم' : 'تأكيد تفعيل المستخدم',
            message: isActiveNow
                ? 'لن يتمكن من الدخول إلى النظام حتى إعادة التفعيل.'
                : 'سيتمكن من الدخول واستخدام النظام.',
            subject: user.name,
            subjectMeta: user.email,
            variant: isActiveNow ? 'warning' : 'success',
            confirmText: isActiveNow ? 'نعم، أوقف' : 'نعم، فعّل',
            onConfirm: async () => {
                setBusyUserId(user.id);
                try {
                    const res = await fetch(route('admin.users.toggle-status', user.id), {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                            'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content,
                            Accept: 'application/json',
                        },
                        body: JSON.stringify({ is_active: !isActiveNow }),
                    });
                    const data = await res.json();
                    if (!res.ok || !data.success) {
                        showToast(data.message || 'حدث خطأ', 'error');
                        return;
                    }
                    showToast(data.message || 'تم التحديث بنجاح', 'success');
                    router.reload({ only: ['users', 'stats'] });
                } catch {
                    showToast('حدث خطأ أثناء التحديث', 'error');
                } finally {
                    setBusyUserId(null);
                }
            },
        });
    }

    return (
        <AdminLayout>
            <Head title="قائمة المستخدمين" />

            <div className="main-content app-content">
                <div className="container-fluid">
                    <Alerts />

                    <PageHeader
                        breadcrumbs={[
                            { label: 'لوحة التحكم', url: route('admin.dashboard'), inertia: true },
                            { label: 'المستخدمون' },
                        ]}
                        title="كافة المستخدمين"
                        subtitle="إدارة حسابات المستخدمين والأدوار والصلاحيات"
                        actions={(
                            <Link href={route('admin.users.create')} className="btn btn-link text-primary fw-bold text-decoration-none p-0">
                                <i className="ri-user-add-line me-1 fs-18"></i> إنشاء مستخدم جديد
                            </Link>
                        )}
                    />

                    <div className="row g-3 mb-4">
                        <StatCardGradient variant="purple" icon="ri-group-line" label="إجمالي المستخدمين" value={stats.total.toLocaleString()} hint="حسب الفلاتر الحالية" />
                        <StatCardGradient variant="green" icon="ri-checkbox-circle-line" label="مستخدمون نشطون" value={stats.active.toLocaleString()} hint="حسابات مفعلة" />
                        <StatCardGradient variant="cyan" icon="ri-wifi-line" label="متصلون الآن" value={stats.online.toLocaleString()} hint="جلسات نشطة" />
                        <StatCardGradient variant="orange" icon="ri-book-open-line" label="طلاب" value={stats.students.toLocaleString()} hint="دور student" />
                    </div>

                    <div className="filter-panel">
                        <div className="filter-panel__title">تصفية المستخدمين</div>
                        <div className="filter-panel__subtitle">ابحث أو فلتر حسب الحالة والتفعيل</div>
                        <div className="row g-2 g-md-3 align-items-end">
                            <div className="col-lg-4">
                                <label className="form-label fs-12 text-muted mb-1">بحث</label>
                                <div className="search-input-wrap">
                                    <i className="ri-search-line"></i>
                                    <input
                                        type="text" className="form-control" placeholder="البحث بالاسم، البريد، أو الهاتف..."
                                        value={query} onChange={(e) => handleQueryChange(e.target.value)} autoComplete="off"
                                    />
                                </div>
                            </div>
                            <div className="col-lg-3">
                                <label className="form-label fs-12 text-muted mb-1">الحالة</label>
                                <select className="form-select" value={status} onChange={(e) => handleStatusChange(e.target.value)}>
                                    <option value="">كل الحالات</option>
                                    <option value="active">مفعل</option>
                                    <option value="inactive">موقوف</option>
                                    <option value="banned">محظور</option>
                                </select>
                            </div>
                            <div className="col-lg-3">
                                <label className="form-label fs-12 text-muted mb-1">الحالة النشطة</label>
                                <select className="form-select" value={isActive} onChange={(e) => handleIsActiveChange(e.target.value)}>
                                    <option value="">كل الحالات النشطة</option>
                                    <option value="1">نشط</option>
                                    <option value="0">غير نشط</option>
                                </select>
                            </div>
                            <div className="col-lg-2 d-flex gap-2">
                                <button type="button" className="btn btn-light border w-100" onClick={resetFilters} title="مسح الفلاتر">
                                    <i className="ri-refresh-line me-1"></i> إعادة تعيين
                                </button>
                            </div>
                        </div>
                    </div>

                    <div className="card custom-card data-table-card">
                        <div className="card-header d-flex align-items-center justify-content-between flex-wrap gap-2">
                            <div className="d-flex align-items-center gap-2">
                                <span className="fw-bold fs-16">قائمة المستخدمين</span>
                                <span className="table-count-badge">{stats.filtered.toLocaleString()}</span>
                            </div>
                        </div>
                        <div className="card-body p-0">
                            <div className="table-responsive">
                                <table className="table data-table mb-0">
                                    <thead>
                                        <tr>
                                            <th style={{ width: 50 }}>#</th>
                                            <th style={{ minWidth: 200 }}>المستخدم</th>
                                            <th style={{ minWidth: 220 }}>البريد</th>
                                            <th style={{ minWidth: 140 }}>الهاتف</th>
                                            <th style={{ minWidth: 130 }}>آخر دخول</th>
                                            <th style={{ minWidth: 110 }}>الأدوار</th>
                                            <th style={{ minWidth: 100 }}>الاتصال</th>
                                            <th style={{ minWidth: 110 }}>التفعيل</th>
                                            <th style={{ minWidth: 80 }}>إجراء</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {users.data.length === 0 && (
                                            <tr>
                                                <td colSpan={9}>
                                                    <div className="empty-state">
                                                        <div className="empty-state-icon"><i className="ri-user-search-line"></i></div>
                                                        <h5 className="fw-bold mb-2">لا توجد نتائج</h5>
                                                        <p className="text-muted mb-3">لم يتم العثور على مستخدمين مطابقين.</p>
                                                        <button type="button" className="btn btn-light border btn-sm" onClick={resetFilters}>
                                                            <i className="ri-refresh-line me-1"></i> إعادة تعيين
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        )}
                                        {users.data.map((user, index) => {
                                            const initials = user.name.trim().charAt(0).toUpperCase();
                                            const roleNames = user.roles?.map((r) => r.name) || [];
                                            const isSelf = auth.user.id === user.id;

                                            return (
                                                <tr key={user.id}>
                                                    <td className="text-muted fw-medium">{users.from + index}</td>
                                                    <td>
                                                        <div className="d-flex align-items-center gap-2">
                                                            {user.photo ? (
                                                                <img src={`/storage/${user.photo}`} className="row-avatar row-avatar--img" alt="" />
                                                            ) : (
                                                                <span className={`row-avatar ${index % 2 === 1 ? 'row-avatar--alt' : ''}`}>{initials}</span>
                                                            )}
                                                            <div>
                                                                <Link href={route('admin.users.show', user.id)} className="fw-bold row-title-link text-decoration-none d-block">
                                                                    {user.name}
                                                                </Link>
                                                                {roleNames[0] && <span className="text-muted fs-11">{roleNames[0]}</span>}
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td>
                                                        {user.email ? (
                                                            <span className="email-copy-wrap">
                                                                <span dir="ltr" className="text-primary">{user.email}</span>
                                                                <CopyButton text={user.email} label="تم النسخ" />
                                                            </span>
                                                        ) : <span className="text-muted">—</span>}
                                                    </td>
                                                    <td>
                                                        {user.phone ? (
                                                            <a href={`https://wa.me/${user.phone.replace(/[^0-9]/g, '')}`} target="_blank" rel="noopener" className="text-success text-decoration-none d-inline-flex align-items-center gap-1">
                                                                <i className="ri-whatsapp-line"></i>
                                                                <span dir="ltr">{user.phone}</span>
                                                            </a>
                                                        ) : <span className="text-muted">—</span>}
                                                    </td>
                                                    <td>
                                                        {user.last_activity ? (
                                                            <span className="meta-text">
                                                                <i className="ri-time-line"></i> {timeAgo(user.last_activity)}
                                                            </span>
                                                        ) : <span className="text-muted fs-12">—</span>}
                                                    </td>
                                                    <td>
                                                        {roleNames.length > 0 ? (
                                                            roleNames.map((role) => <span className="badge-soft badge-soft-primary me-1" key={role}>{role}</span>)
                                                        ) : <span className="text-muted fs-12">—</span>}
                                                    </td>
                                                    <td>
                                                        <span className={`connection-status connection-status--${user.is_online ? 'online' : 'offline'}`}>
                                                            <span className="connection-status__dot"></span> {user.is_online ? 'متصل' : 'غير متصل'}
                                                        </span>
                                                    </td>
                                                    <td>
                                                        {can('user-toggle-status') ? (
                                                            <label className={`activation-pill mb-0 ${user.is_active ? 'activation-pill--active' : 'activation-pill--inactive'}`}>
                                                                <input
                                                                    type="checkbox" className="toggle-status"
                                                                    checked={!!user.is_active}
                                                                    disabled={isSelf || busyUserId === user.id}
                                                                    onChange={() => confirmToggleStatus(user)}
                                                                />
                                                                <i className="ri-shut-down-line"></i>
                                                                <span className="toggle-label">{user.is_active ? 'نشط' : 'غير نشط'}</span>
                                                            </label>
                                                        ) : (
                                                            <span className={`badge-soft ${user.is_active ? 'badge-soft-success' : 'badge-soft-secondary'}`}>
                                                                {user.is_active ? 'نشط' : 'غير نشط'}
                                                            </span>
                                                        )}
                                                    </td>
                                                    <td>
                                                        <div className="action-btn-group">
                                                            <Link className="action-btn action-btn--edit" title="تعديل" href={route('admin.users.edit', user.id)}>
                                                                <i className="ri-pencil-line"></i>
                                                            </Link>
                                                            {!isSelf && (
                                                                <button type="button" className="action-btn action-btn--delete" title="حذف" onClick={() => confirmDelete(user)}>
                                                                    <i className="ri-delete-bin-line"></i>
                                                                </button>
                                                            )}
                                                        </div>
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                            {users.last_page > 1 && (
                                <div className="card-footer border-top bg-transparent py-3">
                                    <Pagination meta={users} only={['users', 'stats', 'filters']} />
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
}
