import { useRef, useState } from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/Admin/AdminLayout';
import PageHeader from '../../../Components/Admin/PageHeader';
import Alerts from '../../../Components/Admin/Alerts';
import StatCardGradient from '../../../Components/Admin/StatCardGradient';
import Pagination from '../../../Components/Admin/Pagination';
import GrantEnrollmentModal from '../../../Components/Admin/GrantEnrollmentModal';
import { showToast } from '../../../lib/toast';
import { confirmAction } from '../../../lib/confirm';

export default function CoursesIndex({ courses, categories, instructors, stats, filters }) {
    const { auth } = usePage().props;
    const can = (p) => (auth?.permissions || []).includes(p);
    const grantModalRef = useRef(null);

    const [search, setSearch] = useState(filters.search || '');
    const [category, setCategory] = useState(filters.category || '');
    const [status, setStatus] = useState(filters.status || '');
    const [instructor, setInstructor] = useState(filters.instructor || '');
    const debounce = useRef(null);
    const [busyId, setBusyId] = useState(null);

    function applyFilters(next) {
        router.get(route('admin.courses.index'), next, {
            preserveState: true,
            preserveScroll: true,
            replace: true,
            only: ['courses', 'stats', 'filters'],
        });
    }

    function handleSearchChange(value) {
        setSearch(value);
        clearTimeout(debounce.current);
        debounce.current = setTimeout(() => applyFilters({ search: value, category, status, instructor }), 400);
    }

    function handleFilterChange(setter, key, value) {
        setter(value);
        applyFilters({ search, category, status, instructor, [key]: value });
    }

    function resetFilters() {
        setSearch(''); setCategory(''); setStatus(''); setInstructor('');
        router.get(route('admin.courses.index'), {}, { preserveScroll: true });
    }

    const hasActiveFilters = !!(filters.search || filters.category || filters.status || filters.instructor);

    function confirmDelete(course) {
        confirmAction({
            title: 'تأكيد حذف الكورس',
            message: 'لا يمكن التراجع عن هذا الإجراء. سيتم حذف الكورس نهائياً.',
            subject: course.title,
            variant: 'danger',
            confirmText: 'نعم، احذف الكورس',
            onConfirm: () => new Promise((resolve) => {
                router.delete(route('admin.courses.destroy', course.id), {
                    preserveScroll: true,
                    onSuccess: () => showToast('تم حذف الكورس بنجاح', 'success'),
                    onFinish: resolve,
                });
            }),
        });
    }

    function toggleFeatured(course) {
        setBusyId(course.id);
        router.post(route('admin.courses.toggle-featured', course.id), {}, {
            preserveScroll: true,
            only: ['courses', 'stats'],
            onSuccess: () => showToast('تم تحديث حالة التمييز', 'success'),
            onFinish: () => setBusyId(null),
        });
    }

    function togglePublish(course) {
        setBusyId(course.id);
        router.post(route('admin.courses.toggle-publish', course.id), {}, {
            preserveScroll: true,
            only: ['courses', 'stats'],
            onSuccess: () => showToast(course.status === 'published' ? 'تم إلغاء النشر' : 'تم نشر الكورس', 'success'),
            onFinish: () => setBusyId(null),
        });
    }

    return (
        <AdminLayout>
            <Head title="الكورسات" />
            <div className="main-content app-content">
                <div className="container-fluid">
                    <Alerts />

                    <PageHeader
                        breadcrumbs={[
                            { label: 'لوحة التحكم', url: route('admin.dashboard'), inertia: true },
                            { label: 'الكورسات' },
                        ]}
                        title="كافة الكورسات"
                        subtitle="إدارة كورسات المنصة والنشر والتصنيف"
                        actions={(
                            <div className="d-flex align-items-center gap-3 flex-wrap">
                                {can('enrollment-manage') && (
                                    <button type="button" className="btn btn-success btn-wave" onClick={() => grantModalRef.current.open({})}>
                                        <i className="ri-user-add-line me-1"></i> إضافة طالب لكورس
                                    </button>
                                )}
                                <Link href={route('admin.courses.create')} className="btn btn-link text-primary fw-bold text-decoration-none p-0">
                                    <i className="ri-add-circle-line me-1 fs-18"></i> إضافة كورس جديد
                                </Link>
                            </div>
                        )}
                    />

                    <div className="row g-3 mb-4">
                        <StatCardGradient variant="purple" icon="ri-graduation-cap-line" label="إجمالي الكورسات" value={stats.total.toLocaleString()} hint={`${stats.filtered.toLocaleString()} حسب الفلاتر`} />
                        <StatCardGradient variant="green" icon="ri-checkbox-circle-line" label="كورسات منشورة" value={stats.published.toLocaleString()} hint="حالة منشور" />
                        <StatCardGradient variant="cyan" icon="ri-draft-line" label="مسودات" value={stats.draft.toLocaleString()} hint="بانتظار النشر" />
                        <StatCardGradient variant="orange" icon="ri-star-line" label="كورسات مميزة" value={stats.featured.toLocaleString()} hint="في الرئيسية" />
                    </div>

                    <div className="filter-panel">
                        <div className="filter-panel__title">تصفية الكورسات</div>
                        <div className="filter-panel__subtitle">ابحث بالعنوان أو فلتر حسب التصنيف والحالة والمدرب</div>
                        <div className="row g-2 g-md-3 align-items-end">
                            <div className="col-lg-3">
                                <label className="form-label fs-12 text-muted mb-1">بحث</label>
                                <div className="search-input-wrap">
                                    <i className="ri-search-line"></i>
                                    <input
                                        type="text" className="form-control" placeholder="ابحث بالعنوان أو الـ slug..."
                                        value={search} onChange={(e) => handleSearchChange(e.target.value)} autoComplete="off"
                                    />
                                </div>
                            </div>
                            <div className="col-lg-2">
                                <label className="form-label fs-12 text-muted mb-1">التصنيف</label>
                                <select className="form-select" value={category} onChange={(e) => handleFilterChange(setCategory, 'category', e.target.value)}>
                                    <option value="">كل التصنيفات</option>
                                    {categories.map((c) => <option value={c.id} key={c.id}>{c.name}</option>)}
                                </select>
                            </div>
                            <div className="col-lg-2">
                                <label className="form-label fs-12 text-muted mb-1">الحالة</label>
                                <select className="form-select" value={status} onChange={(e) => handleFilterChange(setStatus, 'status', e.target.value)}>
                                    <option value="">كل الحالات</option>
                                    <option value="published">منشور</option>
                                    <option value="draft">مسودة</option>
                                </select>
                            </div>
                            <div className="col-lg-3">
                                <label className="form-label fs-12 text-muted mb-1">المدرب</label>
                                <select className="form-select" value={instructor} onChange={(e) => handleFilterChange(setInstructor, 'instructor', e.target.value)}>
                                    <option value="">كل المدربين</option>
                                    {instructors.map((i) => <option value={i.id} key={i.id}>{i.name}</option>)}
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
                                <span className="fw-bold fs-16">قائمة الكورسات</span>
                                <span className="table-count-badge">{stats.filtered.toLocaleString()}</span>
                            </div>
                        </div>
                        <div className="card-body p-0">
                            <div className="table-responsive">
                                <table className="table data-table mb-0">
                                    <thead>
                                        <tr>
                                            <th style={{ width: 50 }}>#</th>
                                            <th style={{ minWidth: 260 }}>العنوان</th>
                                            <th style={{ minWidth: 140 }}>التصنيف</th>
                                            <th style={{ minWidth: 120 }}>المدرب</th>
                                            <th style={{ minWidth: 90 }}>السعر</th>
                                            <th style={{ minWidth: 100 }}>الحالة</th>
                                            <th style={{ minWidth: 200 }}>إجراءات</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {courses.data.length === 0 && (
                                            <tr>
                                                <td colSpan={7}>
                                                    <div className="empty-state">
                                                        <div className="empty-state-icon"><i className="ri-graduation-cap-line"></i></div>
                                                        {hasActiveFilters ? (
                                                            <>
                                                                <h5 className="fw-bold mb-2">لا توجد نتائج</h5>
                                                                <p className="text-muted mb-3">لم يتم العثور على كورسات مطابقة للبحث.</p>
                                                                <button type="button" className="btn btn-light border btn-sm" onClick={resetFilters}>
                                                                    <i className="ri-refresh-line me-1"></i> إعادة تعيين
                                                                </button>
                                                            </>
                                                        ) : (
                                                            <>
                                                                <h5 className="fw-bold mb-2">لا توجد كورسات</h5>
                                                                <p className="text-muted mb-3">لم يتم إنشاء أي كورسات بعد.</p>
                                                                <Link href={route('admin.courses.create')} className="btn btn-primary btn-sm">
                                                                    <i className="ri-add-line me-1"></i> إضافة كورس جديد
                                                                </Link>
                                                            </>
                                                        )}
                                                    </div>
                                                </td>
                                            </tr>
                                        )}
                                        {courses.data.map((course, index) => {
                                            const icon = course.icon
                                                ? (course.icon.startsWith('fa') ? course.icon : `fas fa-${course.icon}`)
                                                : null;
                                            return (
                                                <tr key={course.id}>
                                                    <td className="text-muted fw-medium">{courses.from + index}</td>
                                                    <td>
                                                        <div className="d-flex align-items-center gap-2">
                                                            <span
                                                                className={`row-avatar ${index % 2 === 1 ? 'row-avatar--alt' : ''}`}
                                                                style={course.category?.color ? { background: course.category.color } : undefined}
                                                            >
                                                                <i className={icon || 'ri-book-open-line'}></i>
                                                            </span>
                                                            <div>
                                                                <Link href={route('admin.courses.edit', course.id)} className="fw-bold row-title-link text-decoration-none d-block">
                                                                    {course.title.length > 55 ? `${course.title.slice(0, 55)}…` : course.title}
                                                                </Link>
                                                                <span className="text-muted fs-11" dir="ltr">{course.slug}</span>
                                                                {course.is_featured && (
                                                                    <span className="badge-soft badge-soft-warning fs-11 mt-1 d-inline-block">
                                                                        <i className="ri-star-fill"></i> مميز
                                                                    </span>
                                                                )}
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td>
                                                        {course.category ? (
                                                            <span className="badge-soft badge-soft-primary">
                                                                {course.category.icon && <i className={`${course.category.icon} me-1`}></i>}
                                                                {course.category.name}
                                                            </span>
                                                        ) : <span className="text-muted fs-12">—</span>}
                                                    </td>
                                                    <td>
                                                        <span className="meta-text"><i className="ri-user-star-line"></i> {course.instructor?.name || '—'}</span>
                                                    </td>
                                                    <td>
                                                        <span className="meta-text en-text"><i className="ri-money-dollar-circle-line"></i> ${Number(course.price).toFixed(2)}</span>
                                                    </td>
                                                    <td>
                                                        <span className={`badge-soft ${course.status === 'published' ? 'badge-soft-success' : 'badge-soft-secondary'}`}>
                                                            {course.status === 'published' ? 'منشور' : 'مسودة'}
                                                        </span>
                                                    </td>
                                                    <td>
                                                        <div className="action-btn-group">
                                                            <a href={route('courses.show', course.slug)} target="_blank" rel="noopener" className="action-btn action-btn--view" title="عرض">
                                                                <i className="ri-external-link-line"></i>
                                                            </a>
                                                            <Link href={route('admin.courses.curriculum', course.id)} className="action-btn action-btn--view" title="المنهاج">
                                                                <i className="ri-list-ordered"></i>
                                                            </Link>
                                                            <Link href={route('admin.courses.edit', course.id)} className="action-btn action-btn--edit" title="تعديل">
                                                                <i className="ri-pencil-line"></i>
                                                            </Link>
                                                            {can('enrollment-manage') && (
                                                                <button
                                                                    type="button" className="action-btn action-btn--success" title="إضافة طالب"
                                                                    onClick={() => grantModalRef.current.open({ courseId: course.id, courseLabel: course.title })}
                                                                >
                                                                    <i className="ri-user-add-line"></i>
                                                                </button>
                                                            )}
                                                            <button
                                                                type="button" disabled={busyId === course.id}
                                                                className={`action-btn action-btn--key ${course.is_featured ? 'is-active' : ''}`}
                                                                title={course.is_featured ? 'إزالة من المميز' : 'جعله مميز'}
                                                                onClick={() => toggleFeatured(course)}
                                                            >
                                                                <i className={`ri-star${course.is_featured ? '-fill' : '-line'}`}></i>
                                                            </button>
                                                            <button
                                                                type="button" disabled={busyId === course.id}
                                                                className={`action-btn action-btn--success ${course.status === 'published' ? 'is-active' : ''}`}
                                                                title={course.status === 'published' ? 'إلغاء النشر' : 'نشر'}
                                                                onClick={() => togglePublish(course)}
                                                            >
                                                                <i className={`ri-${course.status === 'published' ? 'checkbox-circle-fill' : 'checkbox-circle-line'}`}></i>
                                                            </button>
                                                            <button type="button" className="action-btn action-btn--delete" title="حذف" onClick={() => confirmDelete(course)}>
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
                            {courses.last_page > 1 && (
                                <div className="card-footer border-top bg-transparent py-3">
                                    <Pagination meta={courses} only={['courses', 'stats', 'filters']} />
                                </div>
                            )}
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
                </div>
            </div>
        </AdminLayout>
    );
}
