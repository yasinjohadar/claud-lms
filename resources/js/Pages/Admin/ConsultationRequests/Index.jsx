import { useRef, useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/Admin/AdminLayout';
import PageHeader from '../../../Components/Admin/PageHeader';
import Alerts from '../../../Components/Admin/Alerts';
import StatCardGradient from '../../../Components/Admin/StatCardGradient';
import Pagination from '../../../Components/Admin/Pagination';
import CopyButton from '../../../Components/Admin/CopyButton';
import { showToast } from '../../../lib/toast';
import { confirmAction } from '../../../lib/confirm';
import { formatDate } from '../../../lib/labels';

const TYPE_OPTIONS = [
    { value: 'quick', label: 'استشارة سريعة (30 دقيقة)' },
    { value: 'deep', label: 'استشارة معمقة (60 دقيقة)' },
    { value: 'code_review', label: 'مراجعة مشروع / كود' },
    { value: 'learning_path', label: 'تخطيط مسار تعلم' },
    { value: 'other', label: 'أخرى' },
];

const ONLY = ['requests', 'stats', 'filters'];

export default function ConsultationRequestsIndex({ requests, stats, filters }) {
    const [search, setSearch] = useState(filters.search || '');
    const [type, setType] = useState(filters.consultation_type || '');
    const [read, setRead] = useState(filters.read || '');
    const debounce = useRef(null);

    function applyFilters(next) {
        router.get(route('admin.consultation-requests.index'), next, {
            preserveState: true,
            preserveScroll: true,
            replace: true,
            only: ONLY,
        });
    }

    function handleSearchChange(value) {
        setSearch(value);
        clearTimeout(debounce.current);
        debounce.current = setTimeout(() => applyFilters({ search: value, consultation_type: type, read }), 400);
    }

    function handleTypeChange(value) {
        setType(value);
        applyFilters({ search, consultation_type: value, read });
    }

    function handleReadChange(value) {
        setRead(value);
        applyFilters({ search, consultation_type: type, read: value });
    }

    function resetFilters() {
        setSearch(''); setType(''); setRead('');
        router.get(route('admin.consultation-requests.index'), {}, { preserveScroll: true });
    }

    const hasActiveFilters = !!(filters.search || filters.consultation_type || filters.read);

    function confirmDelete(item) {
        confirmAction({
            title: 'تأكيد حذف الطلب',
            message: 'لا يمكن التراجع عن هذا الإجراء.',
            subject: item.name,
            variant: 'danger',
            confirmText: 'نعم، احذف',
            onConfirm: () => new Promise((resolve) => {
                router.delete(route('admin.consultation-requests.destroy', item.id), {
                    preserveScroll: true,
                    onSuccess: () => showToast('تم حذف طلب الاستشارة بنجاح', 'success'),
                    onFinish: resolve,
                });
            }),
        });
    }

    return (
        <AdminLayout>
            <Head title="طلبات الاستشارة" />
            <div className="main-content app-content">
                <div className="container-fluid">
                    <Alerts />

                    <PageHeader
                        breadcrumbs={[
                            { label: 'لوحة التحكم', url: route('admin.dashboard'), inertia: true },
                            { label: 'طلبات الاستشارة' },
                        ]}
                        title="طلبات الاستشارة"
                        subtitle="طلبات حجز موعد استشارة من صفحة حجز موعد"
                    />

                    <div className="row g-3 mb-4">
                        <StatCardGradient variant="purple" icon="ri-calendar-check-line" label="إجمالي الطلبات" value={stats.total.toLocaleString()} hint={`${stats.filtered.toLocaleString()} حسب الفلاتر`} />
                        <StatCardGradient variant="orange" icon="ri-mail-unread-line" label="غير مقروءة" value={stats.unread.toLocaleString()} hint="بانتظار المراجعة" />
                        <StatCardGradient variant="green" icon="ri-mail-check-line" label="مقروءة" value={stats.read.toLocaleString()} hint="تمت مراجعتها" />
                        <StatCardGradient variant="cyan" icon="ri-inbox-line" label="النتائج الحالية" value={stats.filtered.toLocaleString()} hint="في الجدول أدناه" />
                    </div>

                    <div className="filter-panel">
                        <div className="filter-panel__title">تصفية الطلبات</div>
                        <div className="filter-panel__subtitle">ابحث بالاسم أو البريد أو الموضوع، أو فلتر حسب النوع والحالة</div>
                        <div className="row g-2 g-md-3 align-items-end">
                            <div className="col-lg-4">
                                <label className="form-label fs-12 text-muted mb-1">بحث</label>
                                <div className="search-input-wrap">
                                    <i className="ri-search-line"></i>
                                    <input type="text" className="form-control" placeholder="الاسم، البريد، أو موضوع الاستشارة..." value={search} onChange={(e) => handleSearchChange(e.target.value)} autoComplete="off" />
                                </div>
                            </div>
                            <div className="col-lg-3">
                                <label className="form-label fs-12 text-muted mb-1">نوع الاستشارة</label>
                                <select className="form-select" value={type} onChange={(e) => handleTypeChange(e.target.value)}>
                                    <option value="">الكل</option>
                                    {TYPE_OPTIONS.map((t) => <option value={t.value} key={t.value}>{t.label}</option>)}
                                </select>
                            </div>
                            <div className="col-lg-3">
                                <label className="form-label fs-12 text-muted mb-1">الحالة</label>
                                <select className="form-select" value={read} onChange={(e) => handleReadChange(e.target.value)}>
                                    <option value="">الكل</option>
                                    <option value="unread">غير مقروءة</option>
                                    <option value="read">مقروءة</option>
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
                                <span className="fw-bold fs-16">قائمة الطلبات</span>
                                <span className="table-count-badge">{stats.filtered.toLocaleString()}</span>
                            </div>
                        </div>
                        <div className="card-body p-0">
                            <div className="table-responsive">
                                <table className="table data-table mb-0">
                                    <thead>
                                        <tr>
                                            <th style={{ width: 50 }}>#</th>
                                            <th style={{ minWidth: 130 }}>التاريخ</th>
                                            <th style={{ minWidth: 140 }}>الاسم</th>
                                            <th style={{ minWidth: 180 }}>البريد</th>
                                            <th style={{ minWidth: 180 }}>نوع الاستشارة</th>
                                            <th style={{ minWidth: 100 }}>الحالة</th>
                                            <th style={{ minWidth: 110 }}>إجراءات</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {requests.data.length === 0 && (
                                            <tr>
                                                <td colSpan={7}>
                                                    <div className="empty-state">
                                                        <div className="empty-state-icon"><i className="ri-calendar-check-line"></i></div>
                                                        {hasActiveFilters ? (
                                                            <>
                                                                <h5 className="fw-bold mb-2">لا توجد نتائج</h5>
                                                                <p className="text-muted mb-3">لا توجد طلبات استشارة مطابقة للبحث.</p>
                                                                <button type="button" className="btn btn-light border btn-sm" onClick={resetFilters}>
                                                                    <i className="ri-refresh-line me-1"></i> إعادة تعيين
                                                                </button>
                                                            </>
                                                        ) : (
                                                            <>
                                                                <h5 className="fw-bold mb-2">لا توجد طلبات</h5>
                                                                <p className="text-muted mb-0">لا توجد طلبات استشارة حالياً.</p>
                                                            </>
                                                        )}
                                                    </div>
                                                </td>
                                            </tr>
                                        )}
                                        {requests.data.map((item, index) => (
                                            <tr key={item.id} className={!item.is_read ? 'table-row-unread' : ''}>
                                                <td className="text-muted fw-medium">{requests.from + index}</td>
                                                <td>
                                                    <span className="meta-text" title={formatDate(item.created_at, { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })}>
                                                        <i className="ri-time-line"></i> {formatDate(item.created_at, { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })}
                                                    </span>
                                                </td>
                                                <td>
                                                    <div className="d-flex align-items-center gap-2">
                                                        <span className={`row-avatar ${index % 2 === 1 ? 'row-avatar--alt' : ''}`}>
                                                            {item.name.slice(0, 1).toUpperCase()}
                                                        </span>
                                                        <Link href={route('admin.consultation-requests.show', item.id)} className="fw-bold row-title-link text-decoration-none">
                                                            {item.name}
                                                        </Link>
                                                    </div>
                                                </td>
                                                <td>
                                                    {item.email ? (
                                                        <span className="email-copy-wrap">
                                                            <span dir="ltr" className="text-primary">{item.email}</span>
                                                            <CopyButton text={item.email} label="تم نسخ البريد الإلكتروني" />
                                                        </span>
                                                    ) : <span className="text-muted">—</span>}
                                                </td>
                                                <td><span className="badge-soft badge-soft-primary">{item.consultation_type_label}</span></td>
                                                <td>
                                                    {item.is_read ? (
                                                        <span className="badge-soft badge-soft-success">مقروءة</span>
                                                    ) : (
                                                        <span className="badge-soft badge-soft-warning">جديدة</span>
                                                    )}
                                                </td>
                                                <td>
                                                    <div className="action-btn-group">
                                                        <Link href={route('admin.consultation-requests.show', item.id)} className="action-btn action-btn--view" title="عرض">
                                                            <i className="ri-eye-line"></i>
                                                        </Link>
                                                        <button type="button" className="action-btn action-btn--delete" title="حذف" onClick={() => confirmDelete(item)}>
                                                            <i className="ri-delete-bin-line"></i>
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                            {requests.last_page > 1 && (
                                <div className="card-footer border-top bg-transparent py-3">
                                    <Pagination meta={requests} only={ONLY} />
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
}
