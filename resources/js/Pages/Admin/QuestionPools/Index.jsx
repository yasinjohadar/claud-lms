import { useRef, useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/Admin/AdminLayout';
import PageHeader from '../../../Components/Admin/PageHeader';
import Alerts from '../../../Components/Admin/Alerts';
import StatCardGradient from '../../../Components/Admin/StatCardGradient';
import Pagination from '../../../Components/Admin/Pagination';
import { showToast } from '../../../lib/toast';
import { confirmAction } from '../../../lib/confirm';

export default function QuestionPoolsIndex({ pools, courses, stats, filters }) {
    const [search, setSearch] = useState(filters.search || '');
    const [courseId, setCourseId] = useState(filters.course_id || '');
    const debounce = useRef(null);

    function applyFilters(next) {
        router.get(route('question-pools.index'), next, {
            preserveState: true,
            preserveScroll: true,
            replace: true,
            only: ['pools', 'stats', 'filters'],
        });
    }

    function handleSearchChange(value) {
        setSearch(value);
        clearTimeout(debounce.current);
        debounce.current = setTimeout(() => applyFilters({ search: value, course_id: courseId }), 400);
    }

    function handleCourseChange(value) {
        setCourseId(value);
        applyFilters({ search, course_id: value });
    }

    function resetFilters() {
        setSearch(''); setCourseId('');
        router.get(route('question-pools.index'), {}, { preserveScroll: true });
    }

    const hasActiveFilters = !!(filters.search || filters.course_id);

    function confirmDelete(pool) {
        confirmAction({
            title: 'تأكيد حذف مجموعة الأسئلة',
            message: 'لا يمكن التراجع عن هذا الإجراء.',
            subject: pool.name,
            variant: 'danger',
            confirmText: 'نعم، احذف المجموعة',
            onConfirm: () => new Promise((resolve) => {
                router.delete(route('question-pools.destroy', pool.id), {
                    preserveScroll: true,
                    onSuccess: () => showToast('تم حذف مجموعة الأسئلة بنجاح', 'success'),
                    onFinish: resolve,
                });
            }),
        });
    }

    function duplicate(pool) {
        router.post(route('question-pools.duplicate', pool.id), {}, {
            onSuccess: () => showToast('تم نسخ المجموعة بنجاح', 'success'),
        });
    }

    return (
        <AdminLayout>
            <Head title="مجموعات الأسئلة" />
            <div className="main-content app-content">
                <div className="container-fluid">
                    <Alerts />

                    <PageHeader
                        breadcrumbs={[
                            { label: 'لوحة التحكم', url: route('admin.dashboard'), inertia: true },
                            { label: 'الاختبارات والأسئلة' },
                            { label: 'مجموعات الأسئلة' },
                        ]}
                        title="مجموعات الأسئلة"
                        subtitle="مجموعات أسئلة قابلة لإعادة الاستخدام والسحب العشوائي منها في الاختبارات"
                        actions={(
                            <div className="d-flex align-items-center gap-3 flex-wrap">
                                <Link href={route('question-bank.index')} className="btn btn-light border btn-wave">
                                    <i className="ri-database-2-line me-1"></i> بنك الأسئلة
                                </Link>
                                <Link href={route('question-pools.create')} className="btn btn-link text-primary fw-bold text-decoration-none p-0">
                                    <i className="ri-add-circle-line me-1 fs-18"></i> إضافة مجموعة جديدة
                                </Link>
                            </div>
                        )}
                    />

                    <div className="row g-3 mb-4">
                        <StatCardGradient col="col-sm-6 col-xl-4" variant="purple" icon="ri-stack-line" label="إجمالي المجموعات" value={stats.total.toLocaleString()} hint={`${stats.filtered.toLocaleString()} حسب الفلاتر`} />
                        <StatCardGradient col="col-sm-6 col-xl-4" variant="green" icon="ri-question-line" label="إجمالي الأسئلة المرتبطة" value={stats.total_questions.toLocaleString()} hint="عبر كل المجموعات" />
                        <StatCardGradient col="col-sm-6 col-xl-4" variant="cyan" icon="ri-graduation-cap-line" label="الكورسات" value={stats.courses.toLocaleString()} hint="كورس منشور" />
                    </div>

                    <div className="filter-panel">
                        <div className="filter-panel__title">تصفية المجموعات</div>
                        <div className="filter-panel__subtitle">ابحث باسم المجموعة أو فلتر حسب الكورس</div>
                        <div className="row g-2 g-md-3 align-items-end">
                            <div className="col-lg-6">
                                <label className="form-label fs-12 text-muted mb-1">بحث</label>
                                <div className="search-input-wrap">
                                    <i className="ri-search-line"></i>
                                    <input type="text" className="form-control" placeholder="ابحث باسم المجموعة..." value={search} onChange={(e) => handleSearchChange(e.target.value)} autoComplete="off" />
                                </div>
                            </div>
                            <div className="col-lg-4">
                                <label className="form-label fs-12 text-muted mb-1">الكورس</label>
                                <select className="form-select" value={courseId} onChange={(e) => handleCourseChange(e.target.value)}>
                                    <option value="">جميع الكورسات</option>
                                    {courses.map((c) => <option value={c.id} key={c.id}>{c.title}</option>)}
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
                                <span className="fw-bold fs-16">قائمة المجموعات</span>
                                <span className="table-count-badge">{stats.filtered.toLocaleString()}</span>
                            </div>
                        </div>
                        <div className="card-body p-0">
                            <div className="table-responsive">
                                <table className="table data-table mb-0">
                                    <thead>
                                        <tr>
                                            <th style={{ width: 50 }}>#</th>
                                            <th style={{ minWidth: 220 }}>اسم المجموعة</th>
                                            <th style={{ minWidth: 150 }}>الكورس</th>
                                            <th style={{ minWidth: 220 }}>الوصف</th>
                                            <th style={{ minWidth: 100 }}>الأسئلة</th>
                                            <th style={{ minWidth: 160 }}>الإجراءات</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {pools.data.length === 0 && (
                                            <tr>
                                                <td colSpan={6}>
                                                    <div className="empty-state">
                                                        <div className="empty-state-icon"><i className="ri-stack-line"></i></div>
                                                        {hasActiveFilters ? (
                                                            <>
                                                                <h5 className="fw-bold mb-2">لا توجد نتائج</h5>
                                                                <p className="text-muted mb-3">لم يتم العثور على مجموعات مطابقة.</p>
                                                                <button type="button" className="btn btn-light border btn-sm" onClick={resetFilters}>
                                                                    <i className="ri-refresh-line me-1"></i> إعادة تعيين
                                                                </button>
                                                            </>
                                                        ) : (
                                                            <>
                                                                <h5 className="fw-bold mb-2">لا توجد مجموعات أسئلة</h5>
                                                                <p className="text-muted mb-3">لم يتم إنشاء أي مجموعة بعد.</p>
                                                                <Link href={route('question-pools.create')} className="btn btn-primary btn-sm">
                                                                    <i className="ri-add-line me-1"></i> إضافة مجموعة جديدة
                                                                </Link>
                                                            </>
                                                        )}
                                                    </div>
                                                </td>
                                            </tr>
                                        )}
                                        {pools.data.map((pool, index) => (
                                            <tr key={pool.id}>
                                                <td className="text-muted fw-medium">{pools.from + index}</td>
                                                <td>
                                                    <Link href={route('question-pools.show', pool.id)} className="fw-bold row-title-link text-decoration-none d-block">{pool.name}</Link>
                                                    <span className="text-muted fs-11">{pool.creator?.name}</span>
                                                </td>
                                                <td>{pool.course ? <span className="badge-soft badge-soft-primary">{pool.course.title}</span> : <span className="text-muted fs-12">—</span>}</td>
                                                <td className="text-muted fs-13 text-truncate" style={{ maxWidth: 260 }}>{pool.description || '—'}</td>
                                                <td><span className="badge-soft badge-soft-info"><i className="ri-question-line me-1"></i>{pool.pool_items_count}</span></td>
                                                <td>
                                                    <div className="action-btn-group">
                                                        <Link href={route('question-pools.show', pool.id)} className="action-btn action-btn--view" title="عرض">
                                                            <i className="ri-eye-line"></i>
                                                        </Link>
                                                        <Link href={route('question-pools.edit', pool.id)} className="action-btn action-btn--edit" title="تعديل">
                                                            <i className="ri-pencil-line"></i>
                                                        </Link>
                                                        <button type="button" className="action-btn action-btn--success" title="نسخ" onClick={() => duplicate(pool)}>
                                                            <i className="ri-file-copy-line"></i>
                                                        </button>
                                                        <button type="button" className="action-btn action-btn--delete" title="حذف" onClick={() => confirmDelete(pool)}>
                                                            <i className="ri-delete-bin-line"></i>
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                            {pools.last_page > 1 && (
                                <div className="card-footer border-top bg-transparent py-3">
                                    <Pagination meta={pools} only={['pools', 'stats', 'filters']} />
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
}
