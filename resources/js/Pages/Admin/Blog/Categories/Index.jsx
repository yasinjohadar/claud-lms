import { useRef, useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import AdminLayout from '../../../../Layouts/Admin/AdminLayout';
import PageHeader from '../../../../Components/Admin/PageHeader';
import Alerts from '../../../../Components/Admin/Alerts';
import StatCardGradient from '../../../../Components/Admin/StatCardGradient';
import Pagination from '../../../../Components/Admin/Pagination';
import { showToast } from '../../../../lib/toast';
import { confirmAction } from '../../../../lib/confirm';

export default function CategoriesIndex({ categories, parentCategories, stats, filters }) {
    const [search, setSearch] = useState(filters.search || '');
    const [parent, setParent] = useState(filters.parent || '');
    const debounce = useRef(null);

    function applyFilters(next) {
        router.get(route('admin.blog.categories.index'), next, {
            preserveState: true,
            preserveScroll: true,
            replace: true,
            only: ['categories', 'stats', 'filters'],
        });
    }

    function handleSearchChange(value) {
        setSearch(value);
        clearTimeout(debounce.current);
        debounce.current = setTimeout(() => applyFilters({ search: value, parent }), 400);
    }

    function handleParentChange(value) {
        setParent(value);
        applyFilters({ search, parent: value });
    }

    function resetFilters() {
        setSearch(''); setParent('');
        router.get(route('admin.blog.categories.index'), {}, { preserveScroll: true });
    }

    function confirmDelete(category) {
        confirmAction({
            title: 'تأكيد حذف التصنيف',
            message: 'لا يمكن التراجع عن هذا الإجراء. سيتم حذف التصنيف نهائياً.',
            subject: category.name,
            variant: 'danger',
            confirmText: 'نعم، احذف التصنيف',
            onConfirm: () => new Promise((resolve) => {
                router.delete(route('admin.blog.categories.destroy', category.id), {
                    preserveScroll: true,
                    onSuccess: (page) => {
                        const flash = page.props.flash;
                        showToast(flash?.error || 'تم حذف التصنيف بنجاح', flash?.error ? 'error' : 'success');
                    },
                    onFinish: resolve,
                });
            }),
        });
    }

    function toggleActive(category) {
        router.post(route('admin.blog.categories.toggle-active', category.id), {}, {
            preserveScroll: true,
            only: ['categories', 'stats'],
            onSuccess: () => showToast('تم تحديث حالة التصنيف', 'success'),
        });
    }

    return (
        <AdminLayout>
            <Head title="التصنيفات" />
            <div className="main-content app-content">
                <div className="container-fluid">
                    <Alerts />

                    <PageHeader
                        breadcrumbs={[
                            { label: 'لوحة التحكم', url: route('admin.dashboard'), inertia: true },
                            { label: 'المدونة' },
                            { label: 'التصنيفات' },
                        ]}
                        title="تصنيفات المدونة"
                        subtitle="إدارة تصنيفات المقالات وتنظيمها"
                        actions={(
                            <Link href={route('admin.blog.categories.create')} className="btn btn-link text-primary fw-bold text-decoration-none p-0">
                                <i className="ri-add-circle-line me-1 fs-18"></i> إضافة تصنيف جديد
                            </Link>
                        )}
                    />

                    <div className="row g-3 mb-4">
                        <StatCardGradient variant="purple" icon="ri-folder-line" label="إجمالي التصنيفات" value={stats.total.toLocaleString()} hint={`${stats.filtered.toLocaleString()} حسب الفلاتر`} />
                        <StatCardGradient variant="green" icon="ri-checkbox-circle-line" label="تصنيفات نشطة" value={stats.active.toLocaleString()} hint="مفعّلة حالياً" />
                        <StatCardGradient variant="cyan" icon="ri-pause-circle-line" label="غير نشطة" value={stats.inactive.toLocaleString()} hint="معطّلة" />
                        <StatCardGradient variant="orange" icon="ri-article-line" label="إجمالي المقالات" value={stats.posts.toLocaleString()} hint="في كل التصنيفات" />
                    </div>

                    <div className="filter-panel">
                        <div className="filter-panel__title">تصفية التصنيفات</div>
                        <div className="filter-panel__subtitle">ابحث بالاسم أو فلتر حسب التصنيف الأب</div>
                        <div className="row g-2 g-md-3 align-items-end">
                            <div className="col-lg-5">
                                <label className="form-label fs-12 text-muted mb-1">بحث</label>
                                <div className="search-input-wrap">
                                    <i className="ri-search-line"></i>
                                    <input
                                        type="text" className="form-control" placeholder="ابحث بالاسم..."
                                        value={search} onChange={(e) => handleSearchChange(e.target.value)} autoComplete="off"
                                    />
                                </div>
                            </div>
                            <div className="col-lg-5">
                                <label className="form-label fs-12 text-muted mb-1">التصنيف الأب</label>
                                <select className="form-select" value={parent} onChange={(e) => handleParentChange(e.target.value)}>
                                    <option value="">الكل</option>
                                    <option value="root">التصنيفات الرئيسية فقط</option>
                                    {parentCategories.map((p) => (
                                        <option value={p.id} key={p.id}>{p.name}</option>
                                    ))}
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
                                <span className="fw-bold fs-16">قائمة التصنيفات</span>
                                <span className="table-count-badge">{stats.filtered.toLocaleString()}</span>
                            </div>
                        </div>
                        <div className="card-body p-0">
                            <div className="table-responsive">
                                <table className="table data-table mb-0">
                                    <thead>
                                        <tr>
                                            <th style={{ width: 50 }}>#</th>
                                            <th style={{ minWidth: 220 }}>الاسم</th>
                                            <th style={{ minWidth: 140 }}>التصنيف الأب</th>
                                            <th style={{ minWidth: 120 }}>عدد المقالات</th>
                                            <th style={{ minWidth: 80 }}>الترتيب</th>
                                            <th style={{ minWidth: 100 }}>الحالة</th>
                                            <th style={{ minWidth: 150 }}>إجراءات</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {categories.data.length === 0 && (
                                            <tr>
                                                <td colSpan={7}>
                                                    <div className="empty-state">
                                                        <div className="empty-state-icon"><i className="ri-folder-line"></i></div>
                                                        {(filters.search || filters.parent) ? (
                                                            <>
                                                                <h5 className="fw-bold mb-2">لا توجد نتائج</h5>
                                                                <p className="text-muted mb-3">لم يتم العثور على تصنيفات مطابقة.</p>
                                                                <button type="button" className="btn btn-light border btn-sm" onClick={resetFilters}>
                                                                    <i className="ri-refresh-line me-1"></i> إعادة تعيين
                                                                </button>
                                                            </>
                                                        ) : (
                                                            <>
                                                                <h5 className="fw-bold mb-2">لا توجد تصنيفات</h5>
                                                                <p className="text-muted mb-3">لم يتم العثور على تصنيفات مطابقة.</p>
                                                                <Link href={route('admin.blog.categories.create')} className="btn btn-primary btn-sm">
                                                                    <i className="ri-add-line me-1"></i> إضافة تصنيف جديد
                                                                </Link>
                                                            </>
                                                        )}
                                                    </div>
                                                </td>
                                            </tr>
                                        )}
                                        {categories.data.map((category, index) => (
                                            <tr key={category.id}>
                                                <td className="text-muted fw-medium">{categories.from + index}</td>
                                                <td>
                                                    <div className="d-flex align-items-center gap-2">
                                                        <span
                                                            className={`row-avatar ${index % 2 === 1 ? 'row-avatar--alt' : ''}`}
                                                            style={category.color ? { background: category.color } : undefined}
                                                        >
                                                            {category.icon ? <i className={category.icon}></i> : category.name.trim().charAt(0).toUpperCase()}
                                                        </span>
                                                        <div>
                                                            <Link href={route('admin.blog.categories.edit', category.id)} className="fw-bold row-title-link text-decoration-none d-block">
                                                                {category.name}
                                                            </Link>
                                                            {category.slug && <span className="text-muted fs-11" dir="ltr">{category.slug}</span>}
                                                        </div>
                                                    </div>
                                                </td>
                                                <td>
                                                    {category.parent ? (
                                                        <span className="badge-soft badge-soft-secondary">{category.parent.name}</span>
                                                    ) : (
                                                        <span className="badge-soft badge-soft-primary">رئيسي</span>
                                                    )}
                                                </td>
                                                <td>
                                                    <Link href={route('admin.blog.posts.index', { category: category.id })} className="badge-soft badge-soft-info text-decoration-none">
                                                        {category.posts_count.toLocaleString()} مقال
                                                    </Link>
                                                </td>
                                                <td>
                                                    <span className="meta-text"><i className="ri-sort-asc"></i> {category.order}</span>
                                                </td>
                                                <td>
                                                    <span className={`badge-soft ${category.is_active ? 'badge-soft-success' : 'badge-soft-secondary'}`}>
                                                        {category.is_active ? 'نشط' : 'غير نشط'}
                                                    </span>
                                                </td>
                                                <td>
                                                    <div className="action-btn-group">
                                                        <Link className="action-btn action-btn--edit" title="تعديل" href={route('admin.blog.categories.edit', category.id)}>
                                                            <i className="ri-pencil-line"></i>
                                                        </Link>
                                                        <button
                                                            type="button"
                                                            className={`action-btn action-btn--success ${category.is_active ? 'is-active' : ''}`}
                                                            title={category.is_active ? 'تعطيل' : 'تفعيل'}
                                                            onClick={() => toggleActive(category)}
                                                        >
                                                            <i className={`ri-${category.is_active ? 'checkbox-circle-fill' : 'checkbox-circle-line'}`}></i>
                                                        </button>
                                                        <button type="button" className="action-btn action-btn--delete" title="حذف" onClick={() => confirmDelete(category)}>
                                                            <i className="ri-delete-bin-line"></i>
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                            {categories.last_page > 1 && (
                                <div className="card-footer border-top bg-transparent py-3">
                                    <Pagination meta={categories} only={['categories', 'stats', 'filters']} />
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
}
