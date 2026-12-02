import { useRef, useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import AdminLayout from '../../../../Layouts/Admin/AdminLayout';
import PageHeader from '../../../../Components/Admin/PageHeader';
import Alerts from '../../../../Components/Admin/Alerts';
import StatCardGradient from '../../../../Components/Admin/StatCardGradient';
import Pagination from '../../../../Components/Admin/Pagination';
import { showToast } from '../../../../lib/toast';
import { confirmAction } from '../../../../lib/confirm';
import { formatDate } from '../../../../lib/labels';

const STATUS_LABEL = { published: 'منشور', draft: 'مسودة', scheduled: 'مجدول' };
const STATUS_BADGE = { published: 'badge-soft-success', draft: 'badge-soft-secondary', scheduled: 'badge-soft-info' };

const hasFrontendShowRoute = typeof route === 'function' && route().has('blog.show');

export default function PostsIndex({ posts, categories, authors, stats, filters }) {
    const [search, setSearch] = useState(filters.search || '');
    const [category, setCategory] = useState(filters.category || '');
    const [status, setStatus] = useState(filters.status || '');
    const [author, setAuthor] = useState(filters.author || '');
    const debounce = useRef(null);
    const [busyId, setBusyId] = useState(null);

    function applyFilters(next) {
        router.get(route('admin.blog.posts.index'), next, {
            preserveState: true,
            preserveScroll: true,
            replace: true,
            only: ['posts', 'stats', 'filters'],
        });
    }

    function handleSearchChange(value) {
        setSearch(value);
        clearTimeout(debounce.current);
        debounce.current = setTimeout(() => applyFilters({ search: value, category, status, author }), 400);
    }

    function handleFilterChange(setter, key, value) {
        setter(value);
        applyFilters({ search, category, status, author, [key]: value });
    }

    function resetFilters() {
        setSearch(''); setCategory(''); setStatus(''); setAuthor('');
        router.get(route('admin.blog.posts.index'), {}, { preserveScroll: true });
    }

    const hasActiveFilters = !!(filters.search || filters.category || filters.status || filters.author);

    function confirmDelete(post) {
        confirmAction({
            title: 'تأكيد حذف المقال',
            message: 'لا يمكن التراجع عن هذا الإجراء. سيتم حذف المقال نهائياً.',
            subject: post.title,
            variant: 'danger',
            confirmText: 'نعم، احذف المقال',
            onConfirm: () => new Promise((resolve) => {
                router.delete(route('admin.blog.posts.destroy', post.id), {
                    preserveScroll: true,
                    onSuccess: () => showToast('تم حذف المقال بنجاح', 'success'),
                    onFinish: resolve,
                });
            }),
        });
    }

    function toggleFeatured(post) {
        setBusyId(post.id);
        router.post(route('admin.blog.posts.toggle-featured', post.id), {}, {
            preserveScroll: true,
            only: ['posts', 'stats'],
            onSuccess: () => showToast('تم تحديث حالة المقال المميز', 'success'),
            onFinish: () => setBusyId(null),
        });
    }

    function togglePublish(post) {
        setBusyId(post.id);
        router.post(route('admin.blog.posts.toggle-publish', post.id), {}, {
            preserveScroll: true,
            only: ['posts', 'stats'],
            onSuccess: () => showToast('تم تحديث حالة نشر المقال', 'success'),
            onFinish: () => setBusyId(null),
        });
    }

    return (
        <AdminLayout>
            <Head title="المقالات" />
            <div className="main-content app-content">
                <div className="container-fluid">
                    <Alerts />

                    <PageHeader
                        breadcrumbs={[
                            { label: 'لوحة التحكم', url: route('admin.dashboard'), inertia: true },
                            { label: 'المدونة' },
                            { label: 'المقالات' },
                        ]}
                        title="كافة المقالات"
                        subtitle="إدارة مقالات المدونة والنشر والتصنيف"
                        actions={(
                            <Link href={route('admin.blog.posts.create')} className="btn btn-link text-primary fw-bold text-decoration-none p-0">
                                <i className="ri-add-circle-line me-1 fs-18"></i> إضافة مقال جديد
                            </Link>
                        )}
                    />

                    <div className="row g-3 mb-4">
                        <StatCardGradient variant="purple" icon="ri-article-line" label="إجمالي المقالات" value={stats.total.toLocaleString()} hint={`${stats.filtered.toLocaleString()} حسب الفلاتر`} />
                        <StatCardGradient variant="green" icon="ri-checkbox-circle-line" label="مقالات منشورة" value={stats.published.toLocaleString()} hint="حالة منشور" />
                        <StatCardGradient variant="cyan" icon="ri-draft-line" label="مسودات" value={stats.draft.toLocaleString()} hint="بانتظار النشر" />
                        <StatCardGradient variant="orange" icon="ri-eye-line" label="إجمالي المشاهدات" value={stats.views.toLocaleString()} hint="عبر كل المقالات" />
                    </div>

                    <div className="filter-panel">
                        <div className="filter-panel__title">تصفية المقالات</div>
                        <div className="filter-panel__subtitle">ابحث بالعنوان أو فلتر حسب التصنيف والحالة والكاتب</div>
                        <div className="row g-2 g-md-3 align-items-end">
                            <div className="col-lg-3">
                                <label className="form-label fs-12 text-muted mb-1">بحث</label>
                                <div className="search-input-wrap">
                                    <i className="ri-search-line"></i>
                                    <input
                                        type="text" className="form-control" placeholder="ابحث بالعنوان أو المحتوى..."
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
                                    <option value="draft">مسودة</option>
                                    <option value="published">منشور</option>
                                    <option value="scheduled">مجدول</option>
                                </select>
                            </div>
                            <div className="col-lg-3">
                                <label className="form-label fs-12 text-muted mb-1">الكاتب</label>
                                <select className="form-select" value={author} onChange={(e) => handleFilterChange(setAuthor, 'author', e.target.value)}>
                                    <option value="">كل الكتاب</option>
                                    {authors.map((a) => <option value={a.id} key={a.id}>{a.name}</option>)}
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
                                <span className="fw-bold fs-16">قائمة المقالات</span>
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
                                            <th style={{ minWidth: 120 }}>الكاتب</th>
                                            <th style={{ minWidth: 100 }}>المشاهدات</th>
                                            <th style={{ minWidth: 100 }}>الحالة</th>
                                            <th style={{ minWidth: 120 }}>تاريخ النشر</th>
                                            <th style={{ minWidth: 180 }}>إجراءات</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {posts.data.length === 0 && (
                                            <tr>
                                                <td colSpan={8}>
                                                    <div className="empty-state">
                                                        <div className="empty-state-icon"><i className="ri-article-line"></i></div>
                                                        {hasActiveFilters ? (
                                                            <>
                                                                <h5 className="fw-bold mb-2">لا توجد نتائج</h5>
                                                                <p className="text-muted mb-3">لم يتم العثور على مقالات مطابقة للبحث.</p>
                                                                <button type="button" className="btn btn-light border btn-sm" onClick={resetFilters}>
                                                                    <i className="ri-refresh-line me-1"></i> إعادة تعيين
                                                                </button>
                                                            </>
                                                        ) : (
                                                            <>
                                                                <h5 className="fw-bold mb-2">لا توجد مقالات</h5>
                                                                <p className="text-muted mb-3">لم يتم إنشاء أي مقالات بعد.</p>
                                                                <Link href={route('admin.blog.posts.create')} className="btn btn-primary btn-sm">
                                                                    <i className="ri-add-line me-1"></i> إضافة مقال جديد
                                                                </Link>
                                                            </>
                                                        )}
                                                    </div>
                                                </td>
                                            </tr>
                                        )}
                                        {posts.data.map((post, index) => (
                                            <tr key={post.id}>
                                                <td className="text-muted fw-medium">{posts.from + index}</td>
                                                <td>
                                                    <div className="d-flex align-items-center gap-2">
                                                        {post.featured_image_url ? (
                                                            <img src={post.featured_image_url} alt={post.title} className="row-avatar row-avatar--img" />
                                                        ) : (
                                                            <span className={`row-avatar ${index % 2 === 1 ? 'row-avatar--alt' : ''}`}>
                                                                <i className="ri-article-line"></i>
                                                            </span>
                                                        )}
                                                        <div>
                                                            <Link href={route('admin.blog.posts.edit', post.id)} className="fw-bold row-title-link text-decoration-none d-block">
                                                                {post.title.length > 55 ? `${post.title.slice(0, 55)}…` : post.title}
                                                            </Link>
                                                            {post.is_featured && (
                                                                <span className="badge-soft badge-soft-warning fs-11 mt-1">
                                                                    <i className="ri-star-fill"></i> مميز
                                                                </span>
                                                            )}
                                                        </div>
                                                    </div>
                                                </td>
                                                <td>
                                                    {post.category ? (
                                                        <span className="badge-soft badge-soft-primary">
                                                            {post.category.icon && <i className={`${post.category.icon} me-1`}></i>}
                                                            {post.category.name}
                                                        </span>
                                                    ) : <span className="text-muted fs-12">—</span>}
                                                </td>
                                                <td>
                                                    <span className="meta-text"><i className="ri-user-line"></i> {post.author?.name || 'غير محدد'}</span>
                                                </td>
                                                <td>
                                                    <span className="meta-text"><i className="ri-eye-line"></i> {post.views_count.toLocaleString()}</span>
                                                </td>
                                                <td>
                                                    <span className={`badge-soft ${STATUS_BADGE[post.status] || 'badge-soft-secondary'}`}>
                                                        {STATUS_LABEL[post.status] || post.status}
                                                    </span>
                                                </td>
                                                <td>
                                                    {post.published_at ? (
                                                        <span className="meta-text"><i className="ri-calendar-line"></i> {formatDate(post.published_at, { year: 'numeric', month: '2-digit', day: '2-digit' })}</span>
                                                    ) : <span className="text-muted fs-12">—</span>}
                                                </td>
                                                <td>
                                                    <div className="action-btn-group">
                                                        {post.status === 'published' && hasFrontendShowRoute && (
                                                            <a href={route('blog.show', post.slug)} target="_blank" rel="noopener" className="action-btn action-btn--view" title="عرض">
                                                                <i className="ri-external-link-line"></i>
                                                            </a>
                                                        )}
                                                        <Link className="action-btn action-btn--edit" title="تعديل" href={route('admin.blog.posts.edit', post.id)}>
                                                            <i className="ri-pencil-line"></i>
                                                        </Link>
                                                        <button
                                                            type="button" disabled={busyId === post.id}
                                                            className={`action-btn action-btn--key ${post.is_featured ? 'is-active' : ''}`}
                                                            title={post.is_featured ? 'إزالة من المميز' : 'جعله مميز'}
                                                            onClick={() => toggleFeatured(post)}
                                                        >
                                                            <i className={`ri-star${post.is_featured ? '-fill' : '-line'}`}></i>
                                                        </button>
                                                        <button
                                                            type="button" disabled={busyId === post.id}
                                                            className={`action-btn action-btn--success ${post.status === 'published' ? 'is-active' : ''}`}
                                                            title={post.status === 'published' ? 'إلغاء النشر' : 'نشر'}
                                                            onClick={() => togglePublish(post)}
                                                        >
                                                            <i className={`ri-${post.status === 'published' ? 'checkbox-circle-fill' : 'checkbox-circle-line'}`}></i>
                                                        </button>
                                                        <button type="button" className="action-btn action-btn--delete" title="حذف" onClick={() => confirmDelete(post)}>
                                                            <i className="ri-delete-bin-line"></i>
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                            {posts.last_page > 1 && (
                                <div className="card-footer border-top bg-transparent py-3">
                                    <Pagination meta={posts} only={['posts', 'stats', 'filters']} />
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
}
