import { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/Admin/AdminLayout';
import PageHeader from '../../../Components/Admin/PageHeader';
import Alerts from '../../../Components/Admin/Alerts';
import StatCardGradient from '../../../Components/Admin/StatCardGradient';
import { showToast } from '../../../lib/toast';
import { confirmAction } from '../../../lib/confirm';
import { STORAGE_DRIVER_LABEL } from '../../../lib/labels';

function csrfToken() {
    return document.querySelector('meta[name="csrf-token"]')?.content;
}

export default function AppStorageIndex({ configs, stats }) {
    const [testingId, setTestingId] = useState(null);

    function confirmDelete(config) {
        confirmAction({
            title: 'تأكيد حذف مكان التخزين',
            message: 'لا يمكن التراجع عن هذا الإجراء.',
            subject: config.name,
            variant: 'danger',
            confirmText: 'نعم، احذف',
            onConfirm: () => new Promise((resolve) => {
                router.delete(route('admin.storage.destroy', config.id), {
                    preserveScroll: true,
                    onSuccess: () => showToast('تم حذف إعدادات التخزين بنجاح', 'success'),
                    onFinish: resolve,
                });
            }),
        });
    }

    function testConnection(config) {
        setTestingId(config.id);
        fetch(route('admin.storage.test', config.id), {
            method: 'POST',
            headers: { 'X-CSRF-TOKEN': csrfToken(), Accept: 'application/json' },
        })
            .then((r) => r.json())
            .then((data) => showToast(data.message || (data.success ? 'الاتصال ناجح' : 'فشل الاتصال'), data.success ? 'success' : 'error'))
            .catch((error) => showToast(`حدث خطأ: ${error.message}`, 'error'))
            .finally(() => setTestingId(null));
    }

    return (
        <AdminLayout>
            <Head title="أماكن التخزين" />
            <div className="main-content app-content">
                <div className="container-fluid">
                    <Alerts />

                    <PageHeader
                        breadcrumbs={[
                            { label: 'لوحة التحكم', url: route('admin.dashboard'), inertia: true },
                            { label: 'التخزين السحابي' },
                            { label: 'أماكن التخزين' },
                        ]}
                        title="أماكن التخزين"
                        subtitle="إدارة وجهات التخزين السحابي والمحلي"
                        actions={(
                            <Link href={route('admin.storage.create')} className="btn btn-link text-primary fw-bold text-decoration-none p-0">
                                <i className="ri-add-circle-line me-1 fs-18"></i> إضافة مكان تخزين
                            </Link>
                        )}
                    />

                    <div className="row g-3 mb-4">
                        <StatCardGradient variant="purple" icon="ri-hard-drive-3-line" label="إجمالي الأماكن" value={stats.total.toLocaleString()} hint={`${stats.drivers.toLocaleString()} أنواع مزود`} />
                        <StatCardGradient variant="green" icon="ri-checkbox-circle-line" label="نشط" value={stats.active.toLocaleString()} hint="جاهز للاستخدام" />
                        <StatCardGradient variant="orange" icon="ri-pause-circle-line" label="غير نشط" value={stats.inactive.toLocaleString()} hint="معطّل مؤقتاً" />
                        <StatCardGradient variant="cyan" icon="ri-cloud-line" label="أنواع المزود" value={stats.drivers.toLocaleString()} hint="S3، R2، محلي…" />
                    </div>

                    <div className="card custom-card data-table-card">
                        <div className="card-header d-flex align-items-center justify-content-between flex-wrap gap-2">
                            <div className="d-flex align-items-center gap-2">
                                <span className="fw-bold fs-16">قائمة أماكن التخزين</span>
                                <span className="table-count-badge">{stats.total.toLocaleString()}</span>
                            </div>
                            <a href={route('admin.storage.analytics')} className="btn btn-sm btn-light border">
                                <i className="ri-bar-chart-box-line me-1"></i> الإحصائيات
                            </a>
                        </div>
                        <div className="card-body p-0">
                            <div className="table-responsive">
                                <table className="table data-table mb-0">
                                    <thead>
                                        <tr>
                                            <th style={{ width: 50 }}>#</th>
                                            <th style={{ minWidth: 180 }}>الاسم</th>
                                            <th style={{ minWidth: 140 }}>النوع</th>
                                            <th style={{ minWidth: 100 }}>الحالة</th>
                                            <th style={{ minWidth: 90 }}>الأولوية</th>
                                            <th style={{ minWidth: 130 }}>إجراءات</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {configs.length === 0 && (
                                            <tr>
                                                <td colSpan={6}>
                                                    <div className="empty-state">
                                                        <div className="empty-state-icon"><i className="ri-hard-drive-3-line"></i></div>
                                                        <h5 className="fw-bold mb-2">لا توجد إعدادات تخزين</h5>
                                                        <p className="text-muted mb-3">أضف أول مكان تخزين سحابي أو محلي.</p>
                                                        <Link href={route('admin.storage.create')} className="btn btn-primary btn-sm">
                                                            <i className="ri-add-line me-1"></i> إضافة مكان تخزين
                                                        </Link>
                                                    </div>
                                                </td>
                                            </tr>
                                        )}
                                        {configs.map((config, index) => (
                                            <tr key={config.id}>
                                                <td className="text-muted fw-medium">{config.id}</td>
                                                <td>
                                                    <div className="d-flex align-items-center gap-2">
                                                        <span className={`row-avatar ${index % 2 === 1 ? 'row-avatar--alt' : ''}`}>
                                                            <i className="ri-cloud-line"></i>
                                                        </span>
                                                        <Link href={route('admin.storage.edit', config.id)} className="fw-bold row-title-link text-decoration-none">
                                                            {config.name}
                                                        </Link>
                                                    </div>
                                                </td>
                                                <td><span className="badge-soft badge-soft-info">{STORAGE_DRIVER_LABEL[config.driver] || config.driver}</span></td>
                                                <td>
                                                    {config.is_active ? (
                                                        <span className="badge-soft badge-soft-success">نشط</span>
                                                    ) : (
                                                        <span className="badge-soft badge-soft-secondary">غير نشط</span>
                                                    )}
                                                </td>
                                                <td><span className="meta-text"><i className="ri-sort-desc"></i> {config.priority}</span></td>
                                                <td>
                                                    <div className="action-btn-group">
                                                        <Link href={route('admin.storage.edit', config.id)} className="action-btn action-btn--edit" title="تعديل">
                                                            <i className="ri-edit-line"></i>
                                                        </Link>
                                                        <button type="button" className="action-btn action-btn--view" title="اختبار الاتصال" onClick={() => testConnection(config)} disabled={testingId === config.id}>
                                                            {testingId === config.id ? <span className="spinner-border spinner-border-sm"></span> : <i className="ri-wifi-line"></i>}
                                                        </button>
                                                        <button type="button" className="action-btn action-btn--delete" title="حذف" onClick={() => confirmDelete(config)}>
                                                            <i className="ri-delete-bin-line"></i>
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
}
