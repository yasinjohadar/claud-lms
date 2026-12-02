import { useRef, useState } from 'react';
import { Head, router } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/Admin/AdminLayout';
import PageHeader from '../../../Components/Admin/PageHeader';
import Alerts from '../../../Components/Admin/Alerts';
import StatCardGradient from '../../../Components/Admin/StatCardGradient';
import Pagination from '../../../Components/Admin/Pagination';
import CopyButton from '../../../Components/Admin/CopyButton';
import { showToast } from '../../../lib/toast';
import { confirmAction } from '../../../lib/confirm';
import { formatDate } from '../../../lib/labels';

export default function NewsletterSubscribersIndex({ subscribers, stats, filters }) {
    const [search, setSearch] = useState(filters.search || '');
    const [status, setStatus] = useState(filters.status || '');
    const debounce = useRef(null);

    function applyFilters(next) {
        router.get(route('admin.newsletter-subscribers.index'), next, {
            preserveState: true,
            preserveScroll: true,
            replace: true,
            only: ['subscribers', 'stats', 'filters'],
        });
    }

    function handleSearchChange(value) {
        setSearch(value);
        clearTimeout(debounce.current);
        debounce.current = setTimeout(() => applyFilters({ search: value, status }), 400);
    }

    function handleStatusChange(value) {
        setStatus(value);
        applyFilters({ search, status: value });
    }

    function resetFilters() {
        setSearch(''); setStatus('');
        router.get(route('admin.newsletter-subscribers.index'), {}, { preserveScroll: true });
    }

    const hasActiveFilters = !!(filters.search || filters.status);

    function confirmDelete(subscriber) {
        confirmAction({
            title: 'تأكيد حذف المشترك',
            message: 'لا يمكن التراجع عن هذا الإجراء.',
            subject: subscriber.email,
            variant: 'danger',
            confirmText: 'نعم، احذف',
            onConfirm: () => new Promise((resolve) => {
                router.delete(route('admin.newsletter-subscribers.destroy', subscriber.id), {
                    preserveScroll: true,
                    onSuccess: () => showToast('تم حذف المشترك بنجاح', 'success'),
                    onFinish: resolve,
                });
            }),
        });
    }

    return (
        <AdminLayout>
            <Head title="النشرة البريدية" />
            <div className="main-content app-content">
                <div className="container-fluid">
                    <Alerts />

                    <PageHeader
                        breadcrumbs={[
                            { label: 'لوحة التحكم', url: route('admin.dashboard'), inertia: true },
                            { label: 'النشرة البريدية' },
                        ]}
                        title="المشتركون في النشرة البريدية"
                        subtitle="إدارة اشتراكات النشرة البريدية"
                        actions={(
                            <a href={route('admin.newsletter-subscribers.export', { search: filters.search || undefined })} className="btn btn-link text-success fw-bold text-decoration-none p-0">
                                <i className="ri-download-2-line me-1 fs-18"></i> تصدير CSV
                            </a>
                        )}
                    />

                    <div className="row g-3 mb-4">
                        <StatCardGradient variant="purple" icon="ri-group-line" label="إجمالي المشتركين" value={stats.total.toLocaleString()} hint={`${stats.filtered.toLocaleString()} حسب الفلاتر`} />
                        <StatCardGradient variant="green" icon="ri-checkbox-circle-line" label="نشط" value={stats.active.toLocaleString()} hint="اشتراك فعّال" />
                        <StatCardGradient variant="cyan" icon="ri-calendar-check-line" label="جدد هذا الشهر" value={stats.this_month.toLocaleString()} hint={stats.this_month_label} />
                        <StatCardGradient variant="orange" icon="ri-mail-send-line" label="النتائج الحالية" value={stats.filtered.toLocaleString()} hint="في الجدول أدناه" />
                    </div>

                    <div className="filter-panel">
                        <div className="filter-panel__title">تصفية المشتركين</div>
                        <div className="filter-panel__subtitle">ابحث بالبريد أو فلتر حسب حالة الاشتراك</div>
                        <div className="row g-2 g-md-3 align-items-end">
                            <div className="col-lg-6">
                                <label className="form-label fs-12 text-muted mb-1">بحث بالبريد</label>
                                <div className="search-input-wrap">
                                    <i className="ri-search-line"></i>
                                    <input type="text" className="form-control" placeholder="البريد الإلكتروني..." value={search} onChange={(e) => handleSearchChange(e.target.value)} autoComplete="off" />
                                </div>
                            </div>
                            <div className="col-lg-4">
                                <label className="form-label fs-12 text-muted mb-1">الحالة</label>
                                <select className="form-select" value={status} onChange={(e) => handleStatusChange(e.target.value)}>
                                    <option value="">الكل</option>
                                    <option value="active">نشط</option>
                                    <option value="inactive">ملغي</option>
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
                                <span className="fw-bold fs-16">قائمة المشتركين</span>
                                <span className="table-count-badge">{stats.filtered.toLocaleString()}</span>
                            </div>
                        </div>
                        <div className="card-body p-0">
                            <div className="table-responsive">
                                <table className="table data-table mb-0">
                                    <thead>
                                        <tr>
                                            <th style={{ width: 50 }}>#</th>
                                            <th style={{ minWidth: 220 }}>البريد الإلكتروني</th>
                                            <th style={{ minWidth: 120 }}>المصدر</th>
                                            <th style={{ minWidth: 140 }}>تاريخ الاشتراك</th>
                                            <th style={{ minWidth: 100 }}>الحالة</th>
                                            <th style={{ minWidth: 80 }}>إجراءات</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {subscribers.data.length === 0 && (
                                            <tr>
                                                <td colSpan={6}>
                                                    <div className="empty-state">
                                                        <div className="empty-state-icon"><i className="ri-mail-line"></i></div>
                                                        {hasActiveFilters ? (
                                                            <>
                                                                <h5 className="fw-bold mb-2">لا توجد نتائج</h5>
                                                                <p className="text-muted mb-3">لا يوجد مشتركون مطابقون للبحث.</p>
                                                                <button type="button" className="btn btn-light border btn-sm" onClick={resetFilters}>
                                                                    <i className="ri-refresh-line me-1"></i> إعادة تعيين
                                                                </button>
                                                            </>
                                                        ) : (
                                                            <>
                                                                <h5 className="fw-bold mb-2">لا يوجد مشتركون</h5>
                                                                <p className="text-muted mb-0">لم يشترك أحد في النشرة البريدية بعد.</p>
                                                            </>
                                                        )}
                                                    </div>
                                                </td>
                                            </tr>
                                        )}
                                        {subscribers.data.map((subscriber, index) => (
                                            <tr key={subscriber.id}>
                                                <td className="text-muted fw-medium">{subscribers.from + index}</td>
                                                <td>
                                                    <span className="email-copy-wrap">
                                                        <span dir="ltr" className="fw-bold text-primary">{subscriber.email}</span>
                                                        <CopyButton text={subscriber.email} label="تم نسخ البريد الإلكتروني" />
                                                    </span>
                                                </td>
                                                <td><span className="badge-soft badge-soft-info">{subscriber.source_label}</span></td>
                                                <td>
                                                    <span className="meta-text">
                                                        <i className="ri-calendar-line"></i> {formatDate(subscriber.subscribed_at || subscriber.created_at, { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })}
                                                    </span>
                                                </td>
                                                <td>
                                                    {subscriber.is_active ? (
                                                        <span className="badge-soft badge-soft-success">نشط</span>
                                                    ) : (
                                                        <span className="badge-soft badge-soft-secondary">ملغي</span>
                                                    )}
                                                </td>
                                                <td>
                                                    <button type="button" className="action-btn action-btn--delete" title="حذف" onClick={() => confirmDelete(subscriber)}>
                                                        <i className="ri-delete-bin-line"></i>
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                            {subscribers.last_page > 1 && (
                                <div className="card-footer border-top bg-transparent py-3">
                                    <Pagination meta={subscribers} only={['subscribers', 'stats', 'filters']} />
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
}
