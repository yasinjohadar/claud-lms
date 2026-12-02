import { useRef, useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/Admin/AdminLayout';
import PageHeader from '../../../Components/Admin/PageHeader';
import Alerts from '../../../Components/Admin/Alerts';
import StatCardGradient from '../../../Components/Admin/StatCardGradient';
import Pagination from '../../../Components/Admin/Pagination';
import { showToast } from '../../../lib/toast';
import { confirmAction } from '../../../lib/confirm';

export default function QuestionModulesIndex({ questionModules, courses, stats, filters }) {
    const [search, setSearch] = useState(filters.search || '');
    const [courseId, setCourseId] = useState(filters.course_id || '');
    const [status, setStatus] = useState(filters.status || '');
    const debounce = useRef(null);

    function applyFilters(next) {
        router.get(route('question-modules.index'), next, {
            preserveState: true,
            preserveScroll: true,
            replace: true,
            only: ['questionModules', 'stats', 'filters'],
        });
    }

    function handleSearchChange(value) {
        setSearch(value);
        clearTimeout(debounce.current);
        debounce.current = setTimeout(() => applyFilters({ search: value, course_id: courseId, status }), 400);
    }

    function handleFilterChange(setter, key, value) {
        setter(value);
        applyFilters({ search, course_id: courseId, status, [key]: value });
    }

    function resetFilters() {
        setSearch(''); setCourseId(''); setStatus('');
        router.get(route('question-modules.index'), {}, { preserveScroll: true });
    }

    const hasActiveFilters = !!(filters.search || filters.course_id || filters.status);

    function confirmDelete(module) {
        confirmAction({
            title: 'تأكيد حذف وحدة الأسئلة',
            message: 'لا يمكن التراجع عن هذا الإجراء.',
            subject: module.title,
            variant: 'danger',
            confirmText: 'نعم، احذف الوحدة',
            onConfirm: () => new Promise((resolve) => {
                router.delete(route('question-modules.destroy', module.id), {
                    preserveScroll: true,
                    onSuccess: () => showToast('تم حذف وحدة الأسئلة بنجاح', 'success'),
                    onFinish: resolve,
                });
            }),
        });
    }

    function togglePublish(module) {
        router.post(route('question-modules.toggle-publish', module.id), {}, {
            preserveScroll: true, only: ['questionModules', 'stats'],
            onSuccess: () => showToast('تم تحديث حالة النشر', 'success'),
        });
    }

    function toggleVisibility(module) {
        router.post(route('question-modules.toggle-visibility', module.id), {}, {
            preserveScroll: true, only: ['questionModules', 'stats'],
            onSuccess: () => showToast('تم تحديث الظهور', 'success'),
        });
    }

    return (
        <AdminLayout>
            <Head title="وحدات الأسئلة" />
            <div className="main-content app-content">
                <div className="container-fluid">
                    <Alerts />

                    <PageHeader
                        breadcrumbs={[
                            { label: 'لوحة التحكم', url: route('admin.dashboard'), inertia: true },
                            { label: 'الاختبارات والأسئلة' },
                            { label: 'وحدات الأسئلة' },
                        ]}
                        title="وحدات الأسئلة"
                        subtitle="وحدات تقييم مرتبطة بأقسام الكورسات، منفصلة عن نظام الاختبارات"
                        actions={(
                            <div className="d-flex align-items-center gap-3 flex-wrap">
                                <a href={route('admin.question-module-grading.index')} className="btn btn-light border btn-wave">
                                    <i className="ri-checkbox-multiple-line me-1"></i> تصحيح الوحدات
                                </a>
                                <Link href={route('question-modules.create')} className="btn btn-link text-primary fw-bold text-decoration-none p-0">
                                    <i className="ri-add-circle-line me-1 fs-18"></i> إضافة وحدة جديدة
                                </Link>
                            </div>
                        )}
                    />

                    <div className="row g-3 mb-4">
                        <StatCardGradient col="col-sm-6 col-xl-4" variant="purple" icon="ri-file-list-3-line" label="إجمالي الوحدات" value={stats.total.toLocaleString()} hint={`${stats.filtered.toLocaleString()} حسب الفلاتر`} />
                        <StatCardGradient col="col-sm-6 col-xl-4" variant="green" icon="ri-checkbox-circle-line" label="وحدات منشورة" value={stats.published.toLocaleString()} hint="متاحة للطلاب" />
                        <StatCardGradient col="col-sm-6 col-xl-4" variant="cyan" icon="ri-eye-line" label="وحدات ظاهرة" value={stats.visible.toLocaleString()} hint="ظاهرة في القائمة" />
                    </div>

                    <div className="filter-panel">
                        <div className="filter-panel__title">تصفية الوحدات</div>
                        <div className="filter-panel__subtitle">ابحث بعنوان الوحدة أو فلتر حسب الكورس والحالة</div>
                        <div className="row g-2 g-md-3 align-items-end">
                            <div className="col-lg-5">
                                <label className="form-label fs-12 text-muted mb-1">بحث</label>
                                <div className="search-input-wrap">
                                    <i className="ri-search-line"></i>
                                    <input type="text" className="form-control" placeholder="ابحث بعنوان الوحدة..." value={search} onChange={(e) => handleSearchChange(e.target.value)} autoComplete="off" />
                                </div>
                            </div>
                            <div className="col-lg-3">
                                <label className="form-label fs-12 text-muted mb-1">الكورس</label>
                                <select className="form-select" value={courseId} onChange={(e) => handleFilterChange(setCourseId, 'course_id', e.target.value)}>
                                    <option value="">جميع الكورسات</option>
                                    {courses.map((c) => <option value={c.id} key={c.id}>{c.title}</option>)}
                                </select>
                            </div>
                            <div className="col-lg-2">
                                <label className="form-label fs-12 text-muted mb-1">الحالة</label>
                                <select className="form-select" value={status} onChange={(e) => handleFilterChange(setStatus, 'status', e.target.value)}>
                                    <option value="">الكل</option>
                                    <option value="published">منشور</option>
                                    <option value="draft">مسودة</option>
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
                                <span className="fw-bold fs-16">قائمة الوحدات</span>
                                <span className="table-count-badge">{stats.filtered.toLocaleString()}</span>
                            </div>
                        </div>
                        <div className="card-body p-0">
                            <div className="table-responsive">
                                <table className="table data-table mb-0">
                                    <thead>
                                        <tr>
                                            <th style={{ width: 50 }}>#</th>
                                            <th style={{ minWidth: 240 }}>العنوان</th>
                                            <th style={{ minWidth: 180 }}>الكورس / القسم</th>
                                            <th style={{ minWidth: 90 }}>الأسئلة</th>
                                            <th style={{ minWidth: 140 }}>الحالة</th>
                                            <th style={{ minWidth: 200 }}>الإجراءات</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {questionModules.data.length === 0 && (
                                            <tr>
                                                <td colSpan={6}>
                                                    <div className="empty-state">
                                                        <div className="empty-state-icon"><i className="ri-file-list-3-line"></i></div>
                                                        {hasActiveFilters ? (
                                                            <>
                                                                <h5 className="fw-bold mb-2">لا توجد نتائج</h5>
                                                                <p className="text-muted mb-3">لم يتم العثور على وحدات مطابقة.</p>
                                                                <button type="button" className="btn btn-light border btn-sm" onClick={resetFilters}>
                                                                    <i className="ri-refresh-line me-1"></i> إعادة تعيين
                                                                </button>
                                                            </>
                                                        ) : (
                                                            <>
                                                                <h5 className="fw-bold mb-2">لا توجد وحدات أسئلة</h5>
                                                                <p className="text-muted mb-3">لم يتم إنشاء أي وحدة بعد.</p>
                                                                <Link href={route('question-modules.create')} className="btn btn-primary btn-sm">
                                                                    <i className="ri-add-line me-1"></i> إضافة وحدة جديدة
                                                                </Link>
                                                            </>
                                                        )}
                                                    </div>
                                                </td>
                                            </tr>
                                        )}
                                        {questionModules.data.map((module, index) => (
                                            <tr key={module.id}>
                                                <td className="text-muted fw-medium">{questionModules.from + index}</td>
                                                <td>
                                                    <Link href={route('question-modules.show', module.id)} className="fw-bold row-title-link text-decoration-none d-block">{module.title}</Link>
                                                    <span className="text-muted fs-11">{module.creator?.name}</span>
                                                </td>
                                                <td>
                                                    {module.module?.course ? (
                                                        <>
                                                            <span className="badge-soft badge-soft-primary">{module.module.course.title}</span>
                                                            {module.module.section && <span className="text-muted fs-11 d-block mt-1">{module.module.section.title}</span>}
                                                        </>
                                                    ) : <span className="text-muted fs-12">—</span>}
                                                </td>
                                                <td><span className="badge-soft badge-soft-info"><i className="ri-question-line me-1"></i>{module.questions_count}</span></td>
                                                <td>
                                                    <span className={`badge-soft ${module.is_published ? 'badge-soft-success' : 'badge-soft-secondary'} me-1`}>{module.is_published ? 'منشور' : 'مسودة'}</span>
                                                    <span className={`badge-soft ${module.is_visible ? 'badge-soft-info' : 'badge-soft-secondary'}`}>{module.is_visible ? 'ظاهر' : 'مخفي'}</span>
                                                </td>
                                                <td>
                                                    <div className="action-btn-group">
                                                        <Link href={route('question-modules.show', module.id)} className="action-btn action-btn--view" title="عرض">
                                                            <i className="ri-eye-line"></i>
                                                        </Link>
                                                        <Link href={route('question-modules.manage-questions', module.id)} className="action-btn action-btn--view" title="إدارة الأسئلة">
                                                            <i className="ri-list-check-2"></i>
                                                        </Link>
                                                        <Link href={route('question-modules.edit', module.id)} className="action-btn action-btn--edit" title="تعديل">
                                                            <i className="ri-pencil-line"></i>
                                                        </Link>
                                                        <button type="button" className={`action-btn action-btn--success ${module.is_published ? 'is-active' : ''}`} title={module.is_published ? 'إلغاء النشر' : 'نشر'} onClick={() => togglePublish(module)}>
                                                            <i className={`ri-${module.is_published ? 'eye-off-line' : 'checkbox-circle-line'}`}></i>
                                                        </button>
                                                        <button type="button" className={`action-btn action-btn--key ${module.is_visible ? 'is-active' : ''}`} title={module.is_visible ? 'إخفاء' : 'إظهار'} onClick={() => toggleVisibility(module)}>
                                                            <i className={`ri-${module.is_visible ? 'eye-line' : 'eye-off-line'}`}></i>
                                                        </button>
                                                        <button type="button" className="action-btn action-btn--delete" title="حذف" onClick={() => confirmDelete(module)}>
                                                            <i className="ri-delete-bin-line"></i>
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                            {questionModules.last_page > 1 && (
                                <div className="card-footer border-top bg-transparent py-3">
                                    <Pagination meta={questionModules} only={['questionModules', 'stats', 'filters']} />
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
}
