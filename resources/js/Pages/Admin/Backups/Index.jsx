import { useEffect, useRef, useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/Admin/AdminLayout';
import PageHeader from '../../../Components/Admin/PageHeader';
import Alerts from '../../../Components/Admin/Alerts';
import StatCardGradient from '../../../Components/Admin/StatCardGradient';
import Pagination from '../../../Components/Admin/Pagination';
import { showToast } from '../../../lib/toast';
import { confirmAction } from '../../../lib/confirm';
import { BACKUP_STATUS_LABEL, BACKUP_STATUS_BADGE, BACKUP_TYPE_LABEL } from '../../../lib/labels';

export default function BackupsIndex({ backups, stats, storageConfigs, filters }) {
    const [status, setStatus] = useState(filters.status || '');
    const [backupType, setBackupType] = useState(filters.backup_type || '');
    const [storageConfigId, setStorageConfigId] = useState(filters.storage_config_id || '');
    const pollTimer = useRef(null);

    function applyFilters(next) {
        router.get(route('admin.backups.index'), next, {
            preserveState: true,
            preserveScroll: true,
            replace: true,
            only: ['backups', 'stats', 'filters'],
        });
    }

    function handleFilterChange(setter, key, value) {
        setter(value);
        applyFilters({ status, backup_type: backupType, storage_config_id: storageConfigId, [key]: value });
    }

    function resetFilters() {
        setStatus(''); setBackupType(''); setStorageConfigId('');
        router.get(route('admin.backups.index'), {}, { preserveScroll: true });
    }

    const hasActiveFilters = !!(filters.status || filters.backup_type || filters.storage_config_id);
    const hasActiveBackups = backups.data.some((b) => b.status === 'pending' || b.status === 'running');

    // Mirrors the old Blade page's "reload every 15s while something is running" polling,
    // but as an Inertia partial reload instead of a full page refresh.
    useEffect(() => {
        if (!hasActiveBackups) return;
        pollTimer.current = setTimeout(() => {
            router.reload({ only: ['backups', 'stats'], preserveScroll: true });
        }, 15000);
        return () => clearTimeout(pollTimer.current);
    }, [hasActiveBackups, backups]);

    function confirmDelete(backup) {
        confirmAction({
            title: 'تأكيد حذف النسخة',
            message: 'لا يمكن التراجع عن هذا الإجراء.',
            subject: backup.name,
            variant: 'danger',
            confirmText: 'نعم، احذف',
            onConfirm: () => new Promise((resolve) => {
                router.delete(route('admin.backups.destroy', backup.id), {
                    preserveScroll: true,
                    onSuccess: () => showToast('تم حذف النسخة الاحتياطية بنجاح', 'success'),
                    onFinish: resolve,
                });
            }),
        });
    }

    return (
        <AdminLayout>
            <Head title="النسخ الاحتياطية" />
            <div className="main-content app-content">
                <div className="container-fluid">
                    <Alerts />

                    <PageHeader
                        breadcrumbs={[
                            { label: 'لوحة التحكم', url: route('admin.dashboard'), inertia: true },
                            { label: 'النسخ الاحتياطي' },
                            { label: 'النسخ' },
                        ]}
                        title="النسخ الاحتياطية"
                        subtitle="إدارة النسخ اليدوية والمجدولة"
                        actions={(
                            <div className="d-flex gap-3 flex-wrap">
                                <Link href={route('admin.backup-schedules.index')} className="btn btn-link text-muted fw-bold text-decoration-none p-0">
                                    <i className="ri-calendar-schedule-line me-1 fs-18"></i> الجدولة
                                </Link>
                                <Link href={route('admin.backups.create')} className="btn btn-link text-primary fw-bold text-decoration-none p-0">
                                    <i className="ri-add-circle-line me-1 fs-18"></i> نسخة جديدة
                                </Link>
                            </div>
                        )}
                    />

                    <div className="row g-3 mb-4">
                        <StatCardGradient variant="purple" icon="ri-database-2-line" label="إجمالي النسخ" value={(stats.total || 0).toLocaleString()} hint={`${(stats.filtered || 0).toLocaleString()} حسب الفلاتر`} />
                        <StatCardGradient variant="green" icon="ri-checkbox-circle-line" label="مكتملة" value={(stats.completed || 0).toLocaleString()} hint="نجحت" />
                        <StatCardGradient variant="orange" icon="ri-close-circle-line" label="فاشلة" value={(stats.failed || 0).toLocaleString()} hint="تحتاج مراجعة" />
                        <StatCardGradient variant="cyan" icon="ri-hard-drive-2-line" label="الحجم الإجمالي" value={`${((stats.total_size || 0) / 1024 / 1024).toFixed(2)} MB`} hint={`${(stats.running || 0).toLocaleString()} قيد التنفيذ`} />
                    </div>

                    <div className="filter-panel">
                        <div className="filter-panel__title">تصفية النسخ</div>
                        <div className="filter-panel__subtitle">فلتر حسب الحالة أو النوع أو مكان التخزين</div>
                        <div className="row g-2 g-md-3 align-items-end">
                            <div className="col-lg-3">
                                <label className="form-label fs-12 text-muted mb-1">الحالة</label>
                                <select className="form-select" value={status} onChange={(e) => handleFilterChange(setStatus, 'status', e.target.value)}>
                                    <option value="">الكل</option>
                                    {Object.entries(BACKUP_STATUS_LABEL).map(([key, label]) => <option value={key} key={key}>{label}</option>)}
                                </select>
                            </div>
                            <div className="col-lg-3">
                                <label className="form-label fs-12 text-muted mb-1">نوع النسخ</label>
                                <select className="form-select" value={backupType} onChange={(e) => handleFilterChange(setBackupType, 'backup_type', e.target.value)}>
                                    <option value="">الكل</option>
                                    {Object.entries(BACKUP_TYPE_LABEL).map(([key, label]) => <option value={key} key={key}>{label}</option>)}
                                </select>
                            </div>
                            <div className="col-lg-4">
                                <label className="form-label fs-12 text-muted mb-1">مكان التخزين</label>
                                <select className="form-select" value={storageConfigId} onChange={(e) => handleFilterChange(setStorageConfigId, 'storage_config_id', e.target.value)}>
                                    <option value="">الكل</option>
                                    {storageConfigs.map((c) => <option value={c.id} key={c.id}>{c.name}</option>)}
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
                        <div className="card-header d-flex align-items-center gap-2">
                            <span className="fw-bold fs-16">قائمة النسخ</span>
                            <span className="table-count-badge">{(stats.filtered || 0).toLocaleString()}</span>
                        </div>
                        <div className="card-body p-0">
                            <div className="table-responsive">
                                <table className="table data-table mb-0">
                                    <thead>
                                        <tr>
                                            <th style={{ width: 50 }}>#</th>
                                            <th style={{ minWidth: 160 }}>الاسم</th>
                                            <th style={{ minWidth: 100 }}>النوع</th>
                                            <th style={{ minWidth: 140 }}>التخزين</th>
                                            <th style={{ minWidth: 100 }}>الحالة</th>
                                            <th style={{ minWidth: 90 }}>الحجم</th>
                                            <th style={{ minWidth: 130 }}>التاريخ</th>
                                            <th style={{ minWidth: 120 }}>إجراءات</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {backups.data.length === 0 && (
                                            <tr>
                                                <td colSpan={8}>
                                                    <div className="empty-state">
                                                        <div className="empty-state-icon"><i className="ri-database-2-line"></i></div>
                                                        {hasActiveFilters ? (
                                                            <>
                                                                <h5 className="fw-bold mb-2">لا توجد نتائج</h5>
                                                                <p className="text-muted mb-3">لا توجد نسخ مطابقة للفلاتر الحالية.</p>
                                                                <button type="button" className="btn btn-light border btn-sm" onClick={resetFilters}>
                                                                    <i className="ri-refresh-line me-1"></i> إعادة تعيين
                                                                </button>
                                                            </>
                                                        ) : (
                                                            <>
                                                                <h5 className="fw-bold mb-2">لا توجد نسخ احتياطية</h5>
                                                                <p className="text-muted mb-3">أنشئ أول نسخة احتياطية الآن.</p>
                                                                <Link href={route('admin.backups.create')} className="btn btn-primary btn-sm">
                                                                    <i className="ri-add-line me-1"></i> نسخة جديدة
                                                                </Link>
                                                            </>
                                                        )}
                                                    </div>
                                                </td>
                                            </tr>
                                        )}
                                        {backups.data.map((backup) => (
                                            <tr key={backup.id}>
                                                <td className="text-muted fw-medium">{backup.id}</td>
                                                <td>
                                                    <Link href={route('admin.backups.show', backup.id)} className="fw-bold row-title-link text-decoration-none">
                                                        {backup.name}
                                                    </Link>
                                                </td>
                                                <td><span className="badge-soft badge-soft-info">{BACKUP_TYPE_LABEL[backup.backup_type]}</span></td>
                                                <td>
                                                    {backup.storage_config ? (
                                                        <>
                                                            <span className="badge-soft badge-soft-primary">{backup.storage_config.name}</span>
                                                            <small className="d-block text-muted mt-1">{backup.storage_driver}</small>
                                                        </>
                                                    ) : <span className="text-muted">—</span>}
                                                </td>
                                                <td><span className={`badge-soft ${BACKUP_STATUS_BADGE[backup.status]}`}>{BACKUP_STATUS_LABEL[backup.status]}</span></td>
                                                <td><span className="meta-text">{backup.file_size_formatted}</span></td>
                                                <td><span className="meta-text"><i className="ri-calendar-line"></i> {backup.created_at.slice(0, 16).replace('T', ' ')}</span></td>
                                                <td>
                                                    <div className="action-btn-group">
                                                        <Link href={route('admin.backups.show', backup.id)} className="action-btn action-btn--view" title="عرض">
                                                            <i className="ri-eye-line"></i>
                                                        </Link>
                                                        {backup.status === 'completed' && (
                                                            <a href={route('admin.backups.download', backup.id)} className="action-btn action-btn--edit" title="تحميل">
                                                                <i className="ri-download-2-line"></i>
                                                            </a>
                                                        )}
                                                        <button type="button" className="action-btn action-btn--delete" title="حذف" onClick={() => confirmDelete(backup)}>
                                                            <i className="ri-delete-bin-line"></i>
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                            {backups.last_page > 1 && (
                                <div className="card-footer border-top bg-transparent py-3">
                                    <Pagination meta={backups} only={['backups', 'stats', 'filters']} />
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
}
