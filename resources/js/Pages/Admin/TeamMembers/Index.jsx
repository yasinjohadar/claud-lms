import { useRef, useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/Admin/AdminLayout';
import PageHeader from '../../../Components/Admin/PageHeader';
import Alerts from '../../../Components/Admin/Alerts';
import StatCardGradient from '../../../Components/Admin/StatCardGradient';
import Pagination from '../../../Components/Admin/Pagination';
import { showToast } from '../../../lib/toast';
import { confirmAction } from '../../../lib/confirm';

export default function TeamMembersIndex({ members, stats, filters }) {
    const [search, setSearch] = useState(filters.search || '');
    const [teamGroup, setTeamGroup] = useState(filters.team_group || '');
    const [source, setSource] = useState(filters.source || '');
    const [status, setStatus] = useState(filters.status || '');
    const debounce = useRef(null);

    function applyFilters(next) {
        router.get(route('admin.team-members.index'), next, {
            preserveState: true,
            preserveScroll: true,
            replace: true,
            only: ['members', 'stats', 'filters'],
        });
    }

    function handleSearchChange(value) {
        setSearch(value);
        clearTimeout(debounce.current);
        debounce.current = setTimeout(() => applyFilters({ search: value, team_group: teamGroup, source, status }), 400);
    }

    function handleFilterChange(setter, key, value) {
        setter(value);
        applyFilters({ search, team_group: teamGroup, source, status, [key]: value });
    }

    function resetFilters() {
        setSearch(''); setTeamGroup(''); setSource(''); setStatus('');
        router.get(route('admin.team-members.index'), {}, { preserveScroll: true });
    }

    const hasActiveFilters = !!(filters.search || filters.team_group || filters.source || filters.status);

    function confirmDelete(member) {
        confirmAction({
            title: 'تأكيد حذف عضو الفريق',
            message: 'سيتم إزالة العضو من الصفحة الرئيسية وصفحة من نحن.',
            subject: member.display_name,
            subjectMeta: member.role_title,
            variant: 'danger',
            confirmText: 'نعم، احذف العضو',
            onConfirm: () => new Promise((resolve) => {
                router.delete(route('admin.team-members.destroy', member.id), {
                    preserveScroll: true,
                    onSuccess: () => showToast('تم حذف عضو الفريق بنجاح', 'success'),
                    onFinish: resolve,
                });
            }),
        });
    }

    return (
        <AdminLayout>
            <Head title="فريق العمل" />
            <div className="main-content app-content">
                <div className="container-fluid">
                    <Alerts />

                    <PageHeader
                        breadcrumbs={[
                            { label: 'لوحة التحكم', url: route('admin.dashboard'), inertia: true },
                            { label: 'فريق العمل' },
                        ]}
                        title="إدارة فريق العمل"
                        subtitle="عرض أعضاء الفريق في الصفحة الرئيسية وصفحة من نحن"
                        actions={(
                            <Link href={route('admin.team-members.create')} className="btn btn-link text-primary fw-bold text-decoration-none p-0">
                                <i className="ri-user-add-line me-1 fs-18"></i> إضافة عضو جديد
                            </Link>
                        )}
                    />

                    <div className="row g-3 mb-4">
                        <StatCardGradient variant="purple" icon="ri-team-line" label="إجمالي الأعضاء" value={stats.total.toLocaleString()} hint="كل الأعضاء" />
                        <StatCardGradient variant="green" icon="ri-checkbox-circle-line" label="منشورون" value={stats.published.toLocaleString()} hint="يظهرون في الموقع" />
                        <StatCardGradient variant="cyan" icon="ri-presentation-line" label="مدربون" value={stats.instructors.toLocaleString()} hint="مجموعة المدربين" />
                        <StatCardGradient variant="orange" icon="ri-link" label="مرتبطون بنظام" value={stats.linked.toLocaleString()} hint="مستخدمون موجودون" />
                    </div>

                    <div className="filter-panel">
                        <div className="filter-panel__title">تصفية الأعضاء</div>
                        <div className="filter-panel__subtitle">ابحث أو فلتر حسب المجموعة والمصدر</div>
                        <div className="row g-2 g-md-3 align-items-end">
                            <div className="col-lg-4">
                                <label className="form-label fs-12 text-muted mb-1">بحث</label>
                                <div className="search-input-wrap">
                                    <i className="ri-search-line"></i>
                                    <input type="text" className="form-control" placeholder="البحث بالاسم أو المسمى..." value={search} onChange={(e) => handleSearchChange(e.target.value)} autoComplete="off" />
                                </div>
                            </div>
                            <div className="col-lg-2">
                                <label className="form-label fs-12 text-muted mb-1">المجموعة</label>
                                <select className="form-select" value={teamGroup} onChange={(e) => handleFilterChange(setTeamGroup, 'team_group', e.target.value)}>
                                    <option value="">الكل</option>
                                    <option value="instructor">مدربون</option>
                                    <option value="admin">فريق إداري</option>
                                    <option value="management">إدارة</option>
                                </select>
                            </div>
                            <div className="col-lg-2">
                                <label className="form-label fs-12 text-muted mb-1">المصدر</label>
                                <select className="form-select" value={source} onChange={(e) => handleFilterChange(setSource, 'source', e.target.value)}>
                                    <option value="">الكل</option>
                                    <option value="user">مستخدم نظام</option>
                                    <option value="manual">إدخال يدوي</option>
                                </select>
                            </div>
                            <div className="col-lg-2">
                                <label className="form-label fs-12 text-muted mb-1">الحالة</label>
                                <select className="form-select" value={status} onChange={(e) => handleFilterChange(setStatus, 'status', e.target.value)}>
                                    <option value="">الكل</option>
                                    <option value="published">منشور</option>
                                    <option value="draft">غير منشور</option>
                                </select>
                            </div>
                            <div className="col-lg-2 d-flex gap-2">
                                <button type="button" className="btn btn-light border w-100" onClick={resetFilters} title="إعادة تعيين">
                                    <i className="ri-refresh-line me-1"></i> إعادة تعيين
                                </button>
                            </div>
                        </div>
                    </div>

                    <div className="card custom-card data-table-card">
                        <div className="card-header d-flex align-items-center justify-content-between flex-wrap gap-2">
                            <div className="d-flex align-items-center gap-2">
                                <span className="fw-bold fs-16">قائمة أعضاء الفريق</span>
                                <span className="table-count-badge">{stats.filtered.toLocaleString()}</span>
                            </div>
                        </div>
                        <div className="card-body p-0">
                            <div className="table-responsive">
                                <table className="table data-table mb-0">
                                    <thead>
                                        <tr>
                                            <th style={{ width: 50 }}>#</th>
                                            <th style={{ minWidth: 220 }}>العضو</th>
                                            <th style={{ minWidth: 120 }}>المجموعة</th>
                                            <th style={{ minWidth: 100 }}>المصدر</th>
                                            <th style={{ minWidth: 90 }}>التقييم</th>
                                            <th style={{ minWidth: 120 }}>العرض</th>
                                            <th style={{ minWidth: 90 }}>الحالة</th>
                                            <th style={{ minWidth: 80 }}>إجراء</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {members.data.length === 0 && (
                                            <tr>
                                                <td colSpan={8}>
                                                    <div className="empty-state">
                                                        <div className="empty-state-icon"><i className="ri-team-line"></i></div>
                                                        {hasActiveFilters ? (
                                                            <>
                                                                <h5 className="fw-bold mb-2">لا توجد نتائج</h5>
                                                                <p className="text-muted mb-3">لم يتم العثور على أعضاء مطابقين.</p>
                                                                <button type="button" className="btn btn-light border btn-sm" onClick={resetFilters}>
                                                                    <i className="ri-refresh-line me-1"></i> إعادة تعيين
                                                                </button>
                                                            </>
                                                        ) : (
                                                            <>
                                                                <h5 className="fw-bold mb-2">لا يوجد أعضاء فريق</h5>
                                                                <p className="text-muted mb-3">ابدأ بإضافة أعضاء الفريق لعرضهم في الموقع.</p>
                                                                <Link href={route('admin.team-members.create')} className="btn btn-primary btn-sm">
                                                                    <i className="ri-add-line me-1"></i> إضافة عضو
                                                                </Link>
                                                            </>
                                                        )}
                                                    </div>
                                                </td>
                                            </tr>
                                        )}
                                        {members.data.map((member, index) => (
                                            <tr key={member.id}>
                                                <td className="text-muted fw-medium">{members.from + index}</td>
                                                <td>
                                                    <div className="d-flex align-items-center gap-2">
                                                        {member.avatar_url ? (
                                                            <img src={member.avatar_url} className="row-avatar row-avatar--img" alt="" />
                                                        ) : (
                                                            <span className={`row-avatar ${index % 2 === 1 ? 'row-avatar--alt' : ''}`}>
                                                                <i className={member.avatar_icon || 'ri-user-line'}></i>
                                                            </span>
                                                        )}
                                                        <div>
                                                            <Link href={route('admin.team-members.edit', member.id)} className="fw-bold row-title-link text-decoration-none d-block">
                                                                {member.display_name}
                                                            </Link>
                                                            <span className="text-muted fs-11 en-text">{member.role_title}</span>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td><span className="badge-soft badge-soft-primary">{member.team_group_label}</span></td>
                                                <td>
                                                    {member.user_id ? (
                                                        <span className="badge-soft badge-soft-info"><i className="ri-link me-1"></i> مستخدم</span>
                                                    ) : (
                                                        <span className="badge-soft badge-soft-secondary">يدوي</span>
                                                    )}
                                                </td>
                                                <td>
                                                    {member.rating ? (
                                                        <><span className="en-text fw-medium">{Number(member.rating).toFixed(1)}</span> <i className="ri-star-fill text-warning fs-12"></i></>
                                                    ) : <span className="text-muted fs-12">—</span>}
                                                </td>
                                                <td>
                                                    {!member.show_on_home && !member.show_on_page && <span className="text-muted fs-12">—</span>}
                                                    {member.show_on_home && <span className="badge-soft badge-soft-success me-1">رئيسية</span>}
                                                    {member.show_on_page && <span className="badge-soft badge-soft-info">من نحن</span>}
                                                </td>
                                                <td>
                                                    {member.is_published ? (
                                                        <span className="badge-soft badge-soft-success">منشور</span>
                                                    ) : (
                                                        <span className="badge-soft badge-soft-secondary">مسودة</span>
                                                    )}
                                                </td>
                                                <td>
                                                    <div className="action-btn-group">
                                                        <Link href={route('admin.team-members.edit', member.id)} className="action-btn action-btn--edit" title="تعديل">
                                                            <i className="ri-pencil-line"></i>
                                                        </Link>
                                                        <button type="button" className="action-btn action-btn--delete" title="حذف" onClick={() => confirmDelete(member)}>
                                                            <i className="ri-delete-bin-line"></i>
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                            {members.last_page > 1 && (
                                <div className="card-footer border-top bg-transparent py-3">
                                    <Pagination meta={members} only={['members', 'stats', 'filters']} />
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
}
