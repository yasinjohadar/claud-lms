import { useRef, useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import AdminLayout from '../../../../Layouts/Admin/AdminLayout';
import PageHeader from '../../../../Components/Admin/PageHeader';
import Alerts from '../../../../Components/Admin/Alerts';
import StatCardGradient from '../../../../Components/Admin/StatCardGradient';
import Pagination from '../../../../Components/Admin/Pagination';
import { showToast } from '../../../../lib/toast';
import { confirmAction } from '../../../../lib/confirm';

export default function TagsIndex({ tags, stats, filters }) {
    const [search, setSearch] = useState(filters.search || '');
    const [sort, setSort] = useState(filters.sort || '');
    const debounce = useRef(null);

    function applyFilters(next) {
        router.get(route('admin.blog.tags.index'), next, {
            preserveState: true,
            preserveScroll: true,
            replace: true,
            only: ['tags', 'stats', 'filters'],
        });
    }

    function handleSearchChange(value) {
        setSearch(value);
        clearTimeout(debounce.current);
        debounce.current = setTimeout(() => applyFilters({ search: value, sort }), 400);
    }

    function handleSortChange(value) {
        setSort(value);
        applyFilters({ search, sort: value });
    }

    function resetFilters() {
        setSearch(''); setSort('');
        router.get(route('admin.blog.tags.index'), {}, { preserveScroll: true });
    }

    function confirmDelete(tag) {
        confirmAction({
            title: 'تأكيد حذف الوسم',
            message: 'لا يمكن التراجع عن هذا الإجراء.',
            subject: tag.name,
            variant: 'danger',
            confirmText: 'نعم، احذف الوسم',
            onConfirm: () => new Promise((resolve) => {
                router.delete(route('admin.blog.tags.destroy', tag.id), {
                    preserveScroll: true,
                    onSuccess: () => showToast('تم حذف الوسم بنجاح', 'success'),
                    onFinish: resolve,
                });
            }),
        });
    }

    return (
        <AdminLayout>
            <Head title="الوسوم" />
            <div className="main-content app-content">
                <div className="container-fluid">
                    <Alerts />

                    <PageHeader
                        breadcrumbs={[
                            { label: 'لوحة التحكم', url: route('admin.dashboard'), inertia: true },
                            { label: 'المدونة' },
                            { label: 'الوسوم' },
                        ]}
                        title="وسوم المدونة"
                        subtitle="إدارة وسوم المقالات وتصنيف المحتوى"
                        actions={(
                            <Link href={route('admin.blog.tags.create')} className="btn btn-link text-primary fw-bold text-decoration-none p-0">
                                <i className="ri-add-circle-line me-1 fs-18"></i> إضافة وسم جديد
                            </Link>
                        )}
                    />

                    <div className="row g-3 mb-4">
                        <StatCardGradient col="col-sm-6 col-xl-4" variant="purple" icon="ri-price-tag-3-line" label="إجمالي الوسوم" value={stats.total.toLocaleString()} hint={`${stats.filtered.toLocaleString()} حسب الفلاتر`} />
                        <StatCardGradient col="col-sm-6 col-xl-4" variant="green" icon="ri-checkbox-circle-line" label="وسوم مستخدمة" value={stats.used.toLocaleString()} hint="مرتبطة بمقالات" />
                        <StatCardGradient col="col-sm-6 col-xl-4" variant="cyan" icon="ri-article-line" label="إجمالي الربط" value={stats.articles.toLocaleString()} hint="وسم × مقال" />
                    </div>

                    <div className="filter-panel">
                        <div className="filter-panel__title">تصفية الوسوم</div>
                        <div className="filter-panel__subtitle">ابحث بالاسم أو رتّب حسب الاستخدام</div>
                        <div className="row g-2 g-md-3 align-items-end">
                            <div className="col-lg-5">
                                <label className="form-label fs-12 text-muted mb-1">بحث</label>
                                <div className="search-input-wrap">
                                    <i className="ri-search-line"></i>
                                    <input
                                        type="text" className="form-control" placeholder="البحث بالاسم..."
                                        value={search} onChange={(e) => handleSearchChange(e.target.value)} autoComplete="off"
                                    />
                                </div>
                            </div>
                            <div className="col-lg-5">
                                <label className="form-label fs-12 text-muted mb-1">الترتيب</label>
                                <select className="form-select" value={sort} onChange={(e) => handleSortChange(e.target.value)}>
                                    <option value="">الترتيب الافتراضي</option>
                                    <option value="popular">الأكثر استخداماً</option>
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
                                <span className="fw-bold fs-16">قائمة الوسوم</span>
                                <span className="table-count-badge">{stats.filtered.toLocaleString()}</span>
                            </div>
                        </div>
                        <div className="card-body p-0">
                            <div className="table-responsive">
                                <table className="table data-table mb-0">
                                    <thead>
                                        <tr>
                                            <th style={{ width: 50 }}>#</th>
                                            <th style={{ minWidth: 180 }}>الاسم</th>
                                            <th style={{ minWidth: 130 }}>عدد المقالات</th>
                                            <th style={{ minWidth: 140 }}>اللون</th>
                                            <th style={{ minWidth: 100 }}>إجراء</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {tags.data.length === 0 && (
                                            <tr>
                                                <td colSpan={5}>
                                                    <div className="empty-state">
                                                        <div className="empty-state-icon"><i className="ri-price-tag-3-line"></i></div>
                                                        {(filters.search || filters.sort) ? (
                                                            <>
                                                                <h5 className="fw-bold mb-2">لا توجد نتائج</h5>
                                                                <p className="text-muted mb-3">لم يتم العثور على وسوم مطابقة للبحث.</p>
                                                                <button type="button" className="btn btn-light border btn-sm" onClick={resetFilters}>
                                                                    <i className="ri-refresh-line me-1"></i> إعادة تعيين
                                                                </button>
                                                            </>
                                                        ) : (
                                                            <>
                                                                <h5 className="fw-bold mb-2">لا توجد وسوم</h5>
                                                                <p className="text-muted mb-3">لم يتم إنشاء أي وسوم بعد.</p>
                                                                <Link href={route('admin.blog.tags.create')} className="btn btn-primary btn-sm">
                                                                    <i className="ri-add-line me-1"></i> إضافة وسم جديد
                                                                </Link>
                                                            </>
                                                        )}
                                                    </div>
                                                </td>
                                            </tr>
                                        )}
                                        {tags.data.map((tag, index) => {
                                            const tagColor = tag.color || '#6366f1';
                                            return (
                                                <tr key={tag.id}>
                                                    <td className="text-muted fw-medium">{tags.from + index}</td>
                                                    <td>
                                                        <span className="tag-name-badge" style={{ '--tag-color': tagColor }}>
                                                            <i className="ri-hashtag"></i>{tag.name}
                                                        </span>
                                                    </td>
                                                    <td>
                                                        <span className="badge-soft badge-soft-info">
                                                            <i className="ri-article-line me-1"></i>{tag.posts_count.toLocaleString()} مقال
                                                        </span>
                                                    </td>
                                                    <td>
                                                        <span className="tag-color-chip">
                                                            <span className="tag-color-chip__dot" style={{ backgroundColor: tagColor }}></span>
                                                            <span dir="ltr" className="tag-color-chip__hex">{tag.color || '—'}</span>
                                                        </span>
                                                    </td>
                                                    <td>
                                                        <div className="action-btn-group">
                                                            <Link className="action-btn action-btn--edit" title="تعديل" href={route('admin.blog.tags.edit', tag.id)}>
                                                                <i className="ri-pencil-line"></i>
                                                            </Link>
                                                            <button type="button" className="action-btn action-btn--delete" title="حذف" onClick={() => confirmDelete(tag)}>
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
                            {tags.last_page > 1 && (
                                <div className="card-footer border-top bg-transparent py-3">
                                    <Pagination meta={tags} only={['tags', 'stats', 'filters']} />
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
}
