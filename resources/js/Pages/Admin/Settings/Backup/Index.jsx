import { Head, Link, router, useForm } from '@inertiajs/react';
import AdminLayout from '../../../../Layouts/Admin/AdminLayout';
import PageHeader from '../../../../Components/Admin/PageHeader';
import Alerts from '../../../../Components/Admin/Alerts';
import { showToast } from '../../../../lib/toast';

export default function BackupSettingsIndex({ settings }) {
    const form = useForm({
        use_queue: !!settings.use_queue,
        sync_in_local: !!settings.sync_in_local,
        job_timeout: settings.job_timeout,
        default_retention_days: settings.default_retention_days,
        prefer_mysqldump: !!settings.prefer_mysqldump,
        notifications_enabled: !!settings.notifications_enabled,
        notify_email: settings.notify_email || '',
        webhook_url: settings.webhook_url || '',
    });
    const { data, setData, errors, processing } = form;

    function submit(e) {
        e.preventDefault();
        form.put(route('admin.settings.backup.update'));
    }

    function testWebhook() {
        router.post(route('admin.settings.backup.test-webhook'), {}, {
            onSuccess: (page) => {
                const flash = page.props.flash || {};
                if (flash.success) showToast(flash.success, 'success');
                else if (flash.error) showToast(flash.error, 'error');
            },
        });
    }

    return (
        <AdminLayout>
            <Head title="إعدادات النسخ الاحتياطي" />
            <div className="main-content app-content">
                <div className="container-fluid">
                    <Alerts />
                    <PageHeader
                        breadcrumbs={[
                            { label: 'لوحة التحكم', url: route('admin.dashboard'), inertia: true },
                            { label: 'النسخ الاحتياطي' },
                            { label: 'الإعدادات' },
                        ]}
                        title="إعدادات النسخ الاحتياطي"
                        subtitle="التنفيذ، الإشعارات، والاحتفاظ — تُدار من لوحة التحكم"
                        actions={(
                            <Link href={route('admin.backups.index')} className="btn btn-light border btn-wave">
                                <i className="ri-database-2-line me-1"></i> النسخ
                            </Link>
                        )}
                    />

                    <form onSubmit={submit}>
                        <div className="row g-4">
                            <div className="col-lg-8">
                                <div className="card custom-card form-card mb-4">
                                    <div className="card-header">
                                        <h6 className="mb-0 fw-semibold fs-15"><i className="ri-play-circle-line me-1 text-primary"></i> التنفيذ</h6>
                                    </div>
                                    <div className="card-body">
                                        <div className="form-check form-switch mb-3">
                                            <input className="form-check-input" type="checkbox" id="use_queue" checked={data.use_queue} onChange={(e) => setData('use_queue', e.target.checked)} />
                                            <label className="form-check-label" htmlFor="use_queue">
                                                <strong>تشغيل النسخ عبر Queue</strong>
                                                <br /><small className="text-muted">يُفضّل على السيرفر الحقيقي. يتطلب: <code>php artisan queue:work</code></small>
                                            </label>
                                        </div>
                                        <div className="form-check form-switch mb-3">
                                            <input className="form-check-input" type="checkbox" id="sync_in_local" checked={data.sync_in_local} onChange={(e) => setData('sync_in_local', e.target.checked)} />
                                            <label className="form-check-label" htmlFor="sync_in_local">
                                                <strong>تنفيذ متزامن على بيئة local</strong>
                                                <br /><small className="text-muted">عند التطوير المحلي، نفّذ النسخ فوراً بدون Queue</small>
                                            </label>
                                        </div>
                                        <div className="row g-3">
                                            <div className="col-md-6">
                                                <label className="form-label fw-semibold">مهلة المهمة (ثانية)</label>
                                                <input type="number" className={`form-control form-input-enhanced ${errors.job_timeout ? 'is-invalid' : ''}`} min={60} max={3600} value={data.job_timeout} onChange={(e) => setData('job_timeout', e.target.value)} />
                                                {errors.job_timeout && <div className="invalid-feedback">{errors.job_timeout}</div>}
                                            </div>
                                            <div className="col-md-6">
                                                <label className="form-label fw-semibold">أيام الاحتفاظ الافتراضية</label>
                                                <input type="number" className={`form-control form-input-enhanced ${errors.default_retention_days ? 'is-invalid' : ''}`} min={1} max={365} value={data.default_retention_days} onChange={(e) => setData('default_retention_days', e.target.value)} />
                                                {errors.default_retention_days && <div className="invalid-feedback">{errors.default_retention_days}</div>}
                                            </div>
                                        </div>
                                        <div className="form-check form-switch mt-3">
                                            <input className="form-check-input" type="checkbox" id="prefer_mysqldump" checked={data.prefer_mysqldump} onChange={(e) => setData('prefer_mysqldump', e.target.checked)} />
                                            <label className="form-check-label" htmlFor="prefer_mysqldump">استخدام mysqldump لنسخ MySQL عند توفره</label>
                                        </div>
                                    </div>
                                </div>

                                <div className="card custom-card form-card mb-4">
                                    <div className="card-header">
                                        <h6 className="mb-0 fw-semibold fs-15"><i className="ri-notification-3-line me-1 text-primary"></i> الإشعارات</h6>
                                    </div>
                                    <div className="card-body">
                                        <div className="form-check form-switch mb-3">
                                            <input className="form-check-input" type="checkbox" id="notifications_enabled" checked={data.notifications_enabled} onChange={(e) => setData('notifications_enabled', e.target.checked)} />
                                            <label className="form-check-label" htmlFor="notifications_enabled">تفعيل إشعارات النجاح والفشل</label>
                                        </div>
                                        <div className="mb-3">
                                            <label className="form-label fw-semibold">بريد التنبيهات</label>
                                            <input type="email" className={`form-control form-input-enhanced ${errors.notify_email ? 'is-invalid' : ''}`} value={data.notify_email} onChange={(e) => setData('notify_email', e.target.value)} placeholder="admin@example.com" />
                                            <small className="text-muted fs-12 d-block mt-1">إن تُرك فارغاً يُستخدم بريد منشئ النسخة.</small>
                                            {errors.notify_email && <div className="invalid-feedback">{errors.notify_email}</div>}
                                        </div>
                                        <div className="mb-0">
                                            <label className="form-label fw-semibold">رابط Webhook</label>
                                            <input type="url" className={`form-control form-input-enhanced ${errors.webhook_url ? 'is-invalid' : ''}`} value={data.webhook_url} onChange={(e) => setData('webhook_url', e.target.value)} placeholder="https://hooks.slack.com/..." />
                                            <small className="text-muted fs-12 d-block mt-1">يُرسل POST عند اكتمال أو فشل النسخ.</small>
                                            {errors.webhook_url && <div className="invalid-feedback">{errors.webhook_url}</div>}
                                        </div>
                                    </div>
                                </div>

                                <button type="submit" className="btn btn-primary btn-lg px-4" disabled={processing}>
                                    <i className="ri-save-line me-1"></i> {processing ? 'جارٍ الحفظ...' : 'حفظ الإعدادات'}
                                </button>
                            </div>

                            <div className="col-lg-4">
                                <div className="card custom-card form-card border-info mb-4">
                                    <div className="card-body">
                                        <h6 className="mb-3 fw-bold"><i className="ri-information-line me-1 text-info"></i> روابط سريعة</h6>
                                        <ul className="list-unstyled mb-0 fs-13">
                                            <li className="mb-2"><Link href={route('admin.backups.index')} className="text-decoration-none"><i className="ri-database-2-line me-1"></i> النسخ الاحتياطية</Link></li>
                                            <li className="mb-2"><Link href={route('admin.backups.create')} className="text-decoration-none"><i className="ri-add-circle-line me-1"></i> نسخة جديدة</Link></li>
                                            <li className="mb-2"><Link href={route('admin.backup-schedules.index')} className="text-decoration-none"><i className="ri-calendar-schedule-line me-1"></i> الجدولة</Link></li>
                                            <li><a href={route('admin.storage.index')} className="text-decoration-none"><i className="ri-hard-drive-3-line me-1"></i> أماكن التخزين</a></li>
                                        </ul>
                                    </div>
                                </div>

                                <button type="button" className="btn btn-light border w-100" onClick={testWebhook}>
                                    <i className="ri-link me-1"></i> اختبار Webhook
                                </button>
                            </div>
                        </div>
                    </form>
                </div>
            </div>
        </AdminLayout>
    );
}
