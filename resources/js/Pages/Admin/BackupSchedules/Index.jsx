import { Head, Link, router } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/Admin/AdminLayout';
import PageHeader from '../../../Components/Admin/PageHeader';
import Alerts from '../../../Components/Admin/Alerts';
import StatCardGradient from '../../../Components/Admin/StatCardGradient';
import Pagination from '../../../Components/Admin/Pagination';
import { showToast } from '../../../lib/toast';
import { confirmAction } from '../../../lib/confirm';
import { BACKUP_TYPE_LABEL, BACKUP_FREQUENCY_LABEL } from '../../../lib/labels';

export default function BackupSchedulesIndex({ schedules, stats }) {
    function confirmDelete(schedule) {
        confirmAction({
            title: 'تأكيد حذف الجدولة',
            message: 'لا يمكن التراجع عن هذا الإجراء.',
            subject: schedule.name,
            variant: 'danger',
            confirmText: 'نعم، احذف',
            onConfirm: () => new Promise((resolve) => {
                router.delete(route('admin.backup-schedules.destroy', schedule.id), {
                    preserveScroll: true,
                    onSuccess: () => showToast('تم حذف الجدولة بنجاح', 'success'),
                    onFinish: resolve,
                });
            }),
        });
    }

    function executeNow(schedule) {
        router.post(route('admin.backup-schedules.execute', schedule.id));
    }

    function toggleActive(schedule) {
        router.post(route('admin.backup-schedules.toggle-active', schedule.id), {}, {
            preserveScroll: true,
            onSuccess: () => showToast('تم تحديث حالة الجدولة بنجاح', 'success'),
        });
    }

    return (
        <AdminLayout>
            <Head title="جدولة النسخ" />
            <div className="main-content app-content">
                <div className="container-fluid">
                    <Alerts />

                    <PageHeader
                        breadcrumbs={[
                            { label: 'لوحة التحكم', url: route('admin.dashboard'), inertia: true },
                            { label: 'النسخ الاحتياطي' },
                            { label: 'الجدولة' },
                        ]}
                        title="جدولة النسخ الاحتياطية"
                        subtitle="جدولة نسخ تلقائية دورية"
                        actions={(
                            <div className="d-flex gap-3 flex-wrap">
                                <Link href={route('admin.backups.index')} className="btn btn-link text-muted fw-bold text-decoration-none p-0">
                                    <i className="ri-database-2-line me-1 fs-18"></i> النسخ
                                </Link>
                                <Link href={route('admin.backup-schedules.create')} className="btn btn-link text-primary fw-bold text-decoration-none p-0">
                                    <i className="ri-add-circle-line me-1 fs-18"></i> جدولة جديدة
                                </Link>
                            </div>
                        )}
                    />

                    <div className="row g-3 mb-4">
                        <StatCardGradient variant="purple" icon="ri-calendar-schedule-line" label="إجمالي الجدولات" value={stats.total.toLocaleString()} hint="مجدولة" />
                        <StatCardGradient variant="green" icon="ri-checkbox-circle-line" label="نشطة" value={stats.active.toLocaleString()} hint="تعمل تلقائياً" />
                        <StatCardGradient variant="orange" icon="ri-pause-circle-line" label="معطّلة" value={stats.inactive.toLocaleString()} hint="متوقفة" />
                        <StatCardGradient variant="cyan" icon="ri-time-line" label="الجدولات" value={stats.total.toLocaleString()} hint="في النظام" />
                    </div>

                    <div className="card custom-card data-table-card">
                        <div className="card-header d-flex align-items-center gap-2">
                            <span className="fw-bold fs-16">قائمة الجدولات</span>
                            <span className="table-count-badge">{stats.total.toLocaleString()}</span>
                        </div>
                        <div className="card-body p-0">
                            <div className="table-responsive">
                                <table className="table data-table mb-0">
                                    <thead>
                                        <tr>
                                            <th style={{ width: 50 }}>#</th>
                                            <th style={{ minWidth: 140 }}>الاسم</th>
                                            <th style={{ minWidth: 100 }}>النوع</th>
                                            <th style={{ minWidth: 100 }}>التكرار</th>
                                            <th style={{ minWidth: 80 }}>الوقت</th>
                                            <th style={{ minWidth: 90 }}>الحالة</th>
                                            <th style={{ minWidth: 130 }}>التشغيل التالي</th>
                                            <th style={{ minWidth: 150 }}>إجراءات</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {schedules.data.length === 0 && (
                                            <tr>
                                                <td colSpan={8}>
                                                    <div className="empty-state">
                                                        <div className="empty-state-icon"><i className="ri-calendar-schedule-line"></i></div>
                                                        <h5 className="fw-bold mb-2">لا توجد جدولات</h5>
                                                        <p className="text-muted mb-3">أنشئ جدولة نسخ تلقائية.</p>
                                                        <Link href={route('admin.backup-schedules.create')} className="btn btn-primary btn-sm">
                                                            <i className="ri-add-line me-1"></i> جدولة جديدة
                                                        </Link>
                                                    </div>
                                                </td>
                                            </tr>
                                        )}
                                        {schedules.data.map((schedule) => (
                                            <tr key={schedule.id}>
                                                <td className="text-muted fw-medium">{schedule.id}</td>
                                                <td>
                                                    <Link href={route('admin.backup-schedules.edit', schedule.id)} className="fw-bold row-title-link text-decoration-none">
                                                        {schedule.name}
                                                    </Link>
                                                </td>
                                                <td><span className="badge-soft badge-soft-info">{BACKUP_TYPE_LABEL[schedule.backup_type]}</span></td>
                                                <td>{BACKUP_FREQUENCY_LABEL[schedule.frequency]}</td>
                                                <td><span className="meta-text"><i className="ri-time-line"></i> {schedule.time}</span></td>
                                                <td>
                                                    {schedule.is_active ? (
                                                        <span className="badge-soft badge-soft-success">نشط</span>
                                                    ) : (
                                                        <span className="badge-soft badge-soft-secondary">معطّل</span>
                                                    )}
                                                </td>
                                                <td><span className="meta-text">{schedule.next_run_at ? schedule.next_run_at.slice(0, 16).replace('T', ' ') : '—'}</span></td>
                                                <td>
                                                    <div className="action-btn-group">
                                                        <Link href={route('admin.backup-schedules.edit', schedule.id)} className="action-btn action-btn--edit" title="تعديل">
                                                            <i className="ri-edit-line"></i>
                                                        </Link>
                                                        <button type="button" className="action-btn action-btn--view" title="تشغيل الآن" onClick={() => executeNow(schedule)}>
                                                            <i className="ri-play-line"></i>
                                                        </button>
                                                        <button
                                                            type="button"
                                                            className={`action-btn ${schedule.is_active ? 'action-btn--delete' : 'action-btn--edit'}`}
                                                            title={schedule.is_active ? 'تعطيل' : 'تفعيل'}
                                                            onClick={() => toggleActive(schedule)}
                                                        >
                                                            <i className={`ri-${schedule.is_active ? 'pause' : 'play'}-circle-line`}></i>
                                                        </button>
                                                        <button type="button" className="action-btn action-btn--delete" title="حذف" onClick={() => confirmDelete(schedule)}>
                                                            <i className="ri-delete-bin-line"></i>
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                            {schedules.last_page > 1 && (
                                <div className="card-footer border-top bg-transparent py-3">
                                    <Pagination meta={schedules} only={['schedules', 'stats']} />
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
}
