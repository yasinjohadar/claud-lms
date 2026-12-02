import { useRef, useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/Admin/AdminLayout';
import PageHeader from '../../../Components/Admin/PageHeader';
import Alerts from '../../../Components/Admin/Alerts';
import StatCardGradient from '../../../Components/Admin/StatCardGradient';
import Pagination from '../../../Components/Admin/Pagination';
import { showToast } from '../../../lib/toast';
import { confirmAction } from '../../../lib/confirm';

export default function RolesIndex({ roles, stats, filters }) {
    const [query, setQuery] = useState(filters.query || '');
    const debounce = useRef(null);

    function applyFilters(next) {
        router.get(route('admin.roles.index'), next, {
            preserveState: true,
            preserveScroll: true,
            replace: true,
            only: ['roles', 'stats', 'filters'],
        });
    }

    function handleQueryChange(value) {
        setQuery(value);
        clearTimeout(debounce.current);
        debounce.current = setTimeout(() => applyFilters({ query: value }), 400);
    }

    function resetFilters() {
        setQuery('');
        router.get(route('admin.roles.index'), {}, { preserveScroll: true });
    }

    function confirmDelete(role) {
        confirmAction({
            title: 'تأكيد حذف الدور',
            message: 'لا يمكن التراجع عن هذا الإجراء.',
            subject: role.name,
            variant: 'danger',
            confirmText: 'نعم، احذف الدور',
            onConfirm: () => new Promise((resolve) => {
                router.delete(route('admin.roles.destroy', role.id), {
                    preserveScroll: true,
                    onSuccess: () => showToast('تم حذف الدور بنجاح', 'success'),
                    onFinish: resolve,
                });
            }),
        });
    }

    return (
        <AdminLayout>
            <Head title="الأدوار" />
            <div className="main-content app-content">
                <div className="container-fluid">
                    <Alerts />

                    <PageHeader
                        breadcrumbs={[
                            { label: 'لوحة التحكم', url: route('admin.dashboard'), inertia: true },
                            { label: 'الأدوار' },
                        ]}
                        title="جدول الأدوار"
                        subtitle="إدارة أدوار النظام والصلاحيات المرتبطة بها"
                        actions={(
                            <Link href={route('admin.roles.create')} className="btn btn-link text-primary fw-bold text-decoration-none p-0">
                                <i className="ri-shield-user-line me-1 fs-18"></i> إضافة دور جديد
                            </Link>
                        )}
                    />

                    <div className="row g-3 mb-4">
                        <StatCardGradient col="col-sm-6 col-xl-4" variant="purple" icon="ri-shield-user-line" label="إجمالي الأدوار" value={stats.total.toLocaleString()} hint="أدوار مسجّلة في النظام" />
                        <StatCardGradient col="col-sm-6 col-xl-4" variant="green" icon="ri-lock-unlock-line" label="الصلاحيات المُعيَّنة" value={stats.assigned_permissions.toLocaleString()} hint={`${stats.permissions.toLocaleString()} صلاحية متاحة`} />
                        <StatCardGradient col="col-sm-6 col-xl-4" variant="cyan" icon="ri-group-line" label="المستخدمون المُعيَّنون" value={stats.users.toLocaleString()} hint="عبر جميع الأدوار" />
                    </div>

                    <div className="filter-panel">
                        <div className="filter-panel__title">تصفية الأدوار</div>
                        <div className="filter-panel__subtitle">ابحث عن دور بالاسم</div>
                        <div className="row g-2 g-md-3 align-items-end">
                            <div className="col-lg-10">
                                <label className="form-label fs-12 text-muted mb-1">بحث</label>
                                <div className="search-input-wrap">
                                    <i className="ri-search-line"></i>
                                    <input
                                        type="text" className="form-control" placeholder="البحث باسم الدور..."
                                        value={query} onChange={(e) => handleQueryChange(e.target.value)} autoComplete="off"
                                    />
                                </div>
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
                                <span className="fw-bold fs-16">قائمة الأدوار</span>
                                <span className="table-count-badge">{stats.filtered.toLocaleString()}</span>
                            </div>
                        </div>
                        <div className="card-body p-0">
                            <div className="table-responsive">
                                <table className="table data-table mb-0">
                                    <thead>
                                        <tr>
                                            <th style={{ width: 50 }}>#</th>
                                            <th style={{ minWidth: 220 }}>اسم الدور</th>
                                            <th style={{ minWidth: 130 }}>الصلاحيات</th>
                                            <th style={{ minWidth: 130 }}>المستخدمون</th>
                                            <th style={{ minWidth: 120 }}>إجراء</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {roles.data.length === 0 && (
                                            <tr>
                                                <td colSpan={5}>
                                                    <div className="empty-state">
                                                        <div className="empty-state-icon"><i className="ri-shield-line"></i></div>
                                                        {filters.query ? (
                                                            <>
                                                                <h5 className="fw-bold mb-2">لا توجد نتائج</h5>
                                                                <p className="text-muted mb-3">لم يتم العثور على أدوار مطابقة للبحث.</p>
                                                                <button type="button" className="btn btn-light border btn-sm" onClick={resetFilters}>
                                                                    <i className="ri-refresh-line me-1"></i> إعادة تعيين
                                                                </button>
                                                            </>
                                                        ) : (
                                                            <>
                                                                <h5 className="fw-bold mb-2">لا توجد أدوار</h5>
                                                                <p className="text-muted mb-3">لم يتم إنشاء أي أدوار بعد. ابدأ بإضافة دور جديد.</p>
                                                                <Link href={route('admin.roles.create')} className="btn btn-primary btn-sm">
                                                                    <i className="ri-add-line me-1"></i> إضافة دور جديد
                                                                </Link>
                                                            </>
                                                        )}
                                                    </div>
                                                </td>
                                            </tr>
                                        )}
                                        {roles.data.map((role, index) => (
                                            <tr key={role.id}>
                                                <td className="text-muted fw-medium">{roles.from + index}</td>
                                                <td>
                                                    <div className="d-flex align-items-center gap-2">
                                                        <span className={`row-avatar ${index % 2 === 1 ? 'row-avatar--alt' : ''}`}>{role.name.trim().charAt(0).toUpperCase()}</span>
                                                        <div>
                                                            <Link href={route('admin.roles.edit', role.id)} className="fw-bold row-title-link text-decoration-none d-block">
                                                                {role.name}
                                                            </Link>
                                                            <span className="text-muted fs-11">دور نظام</span>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td>
                                                    <span className="badge-soft badge-soft-primary">
                                                        <i className="ri-lock-line me-1"></i>{role.permissions_count.toLocaleString()}
                                                    </span>
                                                </td>
                                                <td>
                                                    <span className="badge-soft badge-soft-info">
                                                        <i className="ri-user-line me-1"></i>{role.users_count.toLocaleString()}
                                                    </span>
                                                </td>
                                                <td>
                                                    <div className="action-btn-group">
                                                        <Link className="action-btn action-btn--edit" title="تعديل" href={route('admin.roles.edit', role.id)}>
                                                            <i className="ri-pencil-line"></i>
                                                        </Link>
                                                        <button type="button" className="action-btn action-btn--delete" title="حذف" onClick={() => confirmDelete(role)}>
                                                            <i className="ri-delete-bin-line"></i>
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                            {roles.last_page > 1 && (
                                <div className="card-footer border-top bg-transparent py-3">
                                    <Pagination meta={roles} only={['roles', 'stats', 'filters']} />
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
}
