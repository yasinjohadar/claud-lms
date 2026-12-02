import { useEffect, useRef, useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/Admin/AdminLayout';
import PageHeader from '../../../Components/Admin/PageHeader';
import Alerts from '../../../Components/Admin/Alerts';
import { showToast } from '../../../lib/toast';
import {
    BACKUP_STATUS_LABEL, BACKUP_TYPE_LABEL, BACKUP_LOG_LEVEL_LABEL,
    STORAGE_DRIVER_LABEL, isRestoreLogMessage,
} from '../../../lib/labels';

function csrfToken() {
    return document.querySelector('meta[name="csrf-token"]')?.content;
}

function formatDateTime(value) {
    if (!value) return null;
    return value.slice(0, 19).replace('T', ' ');
}

// The status/restore-status endpoints format log timestamps as "H:i:s", but the
// backup prop's logs relation serializes full ISO datetimes — normalize on load
// so the logs table looks the same before and after the first poll.
function normalizeInitialLogs(rawLogs) {
    return (rawLogs || []).map((log) => ({
        ...log,
        created_at: log.created_at.includes('T') ? log.created_at.slice(11, 19) : log.created_at,
    }));
}

function fetchJson(url, options = {}) {
    return fetch(url, {
        ...options,
        headers: { Accept: 'application/json', 'X-Requested-With': 'XMLHttpRequest', ...options.headers },
    }).then(async (res) => {
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.message || `HTTP error! status: ${res.status}`);
        return data;
    });
}

const RESTORE_STEPS = [
    'بدء عملية الاستعادة', 'إنشاء نسخة احتياطية', 'تحميل النسخة',
    'فك الضغط', 'استعادة قاعدة البيانات', 'اكتملت عملية الاستعادة',
];

function computeRestoreProgress(logs, status) {
    const last = logs.length > 0 ? logs[logs.length - 1].message : '';
    let completedSteps = 0;
    if (last.includes('بدء عملية الاستعادة')) completedSteps = 1;
    if (last.includes('نسخة احتياطية') && last.includes('نجاح')) completedSteps = 2;
    if (last.includes('تحميل') || last.includes('تم الحصول') || last.includes('تم تحميل')) completedSteps = 2.5;
    if (last.includes('حفظ') && last.includes('مؤقت')) completedSteps = 3;
    if (last.includes('ضغط') || last.includes('استخراج') || last.includes('فك ضغط')) completedSteps = 4;
    if (last.includes('SQL') || last.includes('ملف')) completedSteps = 4.5;
    if (last.includes('استعادة') && (last.includes('قاعدة البيانات') || last.includes('Database'))) completedSteps = 5;
    if (last.includes('اكتملت') || status === 'completed') completedSteps = 6;
    return { percent: Math.min((completedSteps / RESTORE_STEPS.length) * 100, 100), lastMessage: last };
}

export default function Show({ backup }) {
    const [status, setStatus] = useState(backup.status);
    const [fileSize, setFileSize] = useState(backup.file_size_formatted);
    const [completedAt, setCompletedAt] = useState(formatDateTime(backup.completed_at));
    const [errorMessage, setErrorMessage] = useState(backup.error_message);
    const [logs, setLogs] = useState(() => normalizeInitialLogs(backup.logs));
    const [refreshing, setRefreshing] = useState(false);
    const [running, setRunning] = useState(false);

    const [restoreMode, setRestoreMode] = useState('full');
    const [restoring, setRestoring] = useState(false);
    const [restoreProgress, setRestoreProgress] = useState(null); // { percent, message, failed }

    const statusPollRef = useRef(null);
    const restorePollRef = useRef(null);

    function checkStatus() {
        return fetchJson(route('admin.backups.status', backup.id)).then((data) => {
            setStatus(data.status);
            if (data.file_size_formatted) setFileSize(data.file_size_formatted);
            if (data.completed_at) setCompletedAt(formatDateTime(data.completed_at));
            if (data.error_message) setErrorMessage(data.error_message);
            if (Array.isArray(data.logs)) setLogs(data.logs);
            return data;
        });
    }

    useEffect(() => {
        if (status !== 'pending' && status !== 'running') return;
        checkStatus().then((data) => {
            if (data.status === 'completed') {
                setTimeout(() => router.reload(), 2000);
            }
        });
        statusPollRef.current = setInterval(() => {
            checkStatus().then((data) => {
                if (data.status === 'completed' || data.status === 'failed') {
                    clearInterval(statusPollRef.current);
                    if (data.status === 'completed') setTimeout(() => router.reload(), 2000);
                }
            });
        }, 3000);
        return () => clearInterval(statusPollRef.current);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [backup.id]);

    function manualRefresh() {
        setRefreshing(true);
        checkStatus().finally(() => setRefreshing(false));
    }

    function runNow() {
        setRunning(true);
        router.post(route('admin.backups.run', backup.id), {}, {
            onFinish: () => setRunning(false),
        });
    }

    function startRestore(e) {
        e.preventDefault();
        const typed = window.prompt(`للتأكيد، اكتب اسم النسخة بالضبط:\n${backup.name}`);
        if (typed !== backup.name) {
            showToast('لم يتم التأكيد. ألغيت العملية.', 'error');
            return;
        }

        setRestoring(true);
        setRestoreProgress({ percent: 0, message: '', failed: false });

        fetchJson(route('admin.backups.restore', backup.id), {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'X-CSRF-TOKEN': csrfToken() },
            body: JSON.stringify({ confirm: true, restore_mode: restoreMode, restore_confirm_name: backup.name }),
        }).then((data) => {
            if (data.async) {
                startRestorePolling();
            } else {
                showToast(data.message || 'تم استعادة النسخة الاحتياطية بنجاح', 'success');
                setTimeout(() => router.reload(), 1500);
            }
        }).catch((error) => {
            showToast(`حدث خطأ أثناء بدء عملية الاستعادة: ${error.message}`, 'error');
            setRestoring(false);
            setRestoreProgress(null);
        });
    }

    function startRestorePolling() {
        clearInterval(restorePollRef.current);
        restorePollRef.current = setInterval(() => {
            fetchJson(route('admin.backups.restore-status', backup.id)).then((data) => {
                const restoreStatus = data.restore_status || 'running';
                const restoreLogs = data.logs || [];
                setLogs(restoreLogs.length > 0 ? restoreLogs : logs);
                const progress = computeRestoreProgress(restoreLogs, restoreStatus);

                if (restoreStatus === 'completed' || restoreStatus === 'failed') {
                    clearInterval(restorePollRef.current);
                    if (restoreStatus === 'completed') {
                        setRestoreProgress({ percent: 100, message: 'اكتملت عملية الاستعادة بنجاح', failed: false });
                        setTimeout(() => router.reload(), 2000);
                    } else {
                        setRestoreProgress({ percent: progress.percent, message: data.restore_error_message || progress.lastMessage, failed: true });
                        setRestoring(false);
                    }
                } else {
                    setRestoreProgress({ percent: progress.percent, message: progress.lastMessage, failed: false });
                }
            }).catch(() => {});
        }, 2000);
    }

    useEffect(() => () => clearInterval(restorePollRef.current), []);

    const backupLogs = logs.filter((l) => !isRestoreLogMessage(l.message));
    const restoreLogs = logs.filter((l) => isRestoreLogMessage(l.message));

    return (
        <AdminLayout>
            <Head title={`تفاصيل النسخة — ${backup.name}`} />
            <div className="main-content app-content">
                <div className="container-fluid">
                    <Alerts />
                    <PageHeader
                        breadcrumbs={[
                            { label: 'لوحة التحكم', url: route('admin.dashboard'), inertia: true },
                            { label: 'النسخ الاحتياطي', url: route('admin.backups.index'), inertia: true },
                            { label: backup.name },
                        ]}
                        title="تفاصيل النسخة"
                        subtitle={BACKUP_TYPE_LABEL[backup.backup_type] || backup.backup_type}
                        actions={(
                            <Link href={route('admin.backups.index')} className="btn btn-light border btn-wave">
                                <i className="ri-arrow-right-line me-1"></i> رجوع
                            </Link>
                        )}
                    />

                    <div className="row g-4">
                        <div className="col-lg-8">
                            <div className="card custom-card form-card mb-4">
                                <div className="card-header">
                                    <h6 className="mb-0 fw-semibold fs-15"><i className="ri-information-line me-1 text-primary"></i> معلومات النسخة</h6>
                                </div>
                                <div className="card-body">
                                    <p><strong>الاسم:</strong> {backup.name}</p>
                                    <p><strong>النوع:</strong> {BACKUP_TYPE_LABEL[backup.backup_type]}</p>
                                    <p>
                                        <strong>مكان التخزين:</strong>{' '}
                                        {backup.storage_config
                                            ? `${backup.storage_config.name} (${STORAGE_DRIVER_LABEL[backup.storage_driver] || backup.storage_driver})`
                                            : (STORAGE_DRIVER_LABEL[backup.storage_driver] || backup.storage_driver)}
                                    </p>
                                    <p className="d-flex align-items-center gap-2 flex-wrap">
                                        <strong>الحالة:</strong>
                                        {status === 'completed' && <span className="badge bg-success">مكتمل</span>}
                                        {status === 'failed' && <span className="badge bg-danger">فشل</span>}
                                        {status === 'running' && <span className="badge bg-warning"><i className="ri-loader-4-line me-1"></i>قيد التنفيذ</span>}
                                        {status === 'pending' && <span className="badge bg-secondary">معلق</span>}
                                        {(status === 'pending' || status === 'running') && (
                                            <button type="button" className="btn btn-sm btn-outline-primary" onClick={manualRefresh} disabled={refreshing}>
                                                <i className="ri-refresh-line"></i> {refreshing ? 'جارٍ التحديث...' : 'تحديث'}
                                            </button>
                                        )}
                                        {(status === 'pending' || status === 'failed') && (
                                            <button type="button" className="btn btn-sm btn-success" onClick={runNow} disabled={running}>
                                                <i className="ri-play-line me-1"></i> {running ? 'جارٍ التشغيل...' : 'تشغيل الآن'}
                                            </button>
                                        )}
                                    </p>
                                    {(status === 'pending' || status === 'running') && (
                                        <div className="alert alert-info d-flex align-items-center gap-2">
                                            <div className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></div>
                                            <span>{logs.length > 0 ? logs[logs.length - 1].message : 'جاري معالجة النسخة الاحتياطية...'}</span>
                                        </div>
                                    )}
                                    <p><strong>الحجم:</strong> {fileSize}</p>
                                    <p><strong>تاريخ الإنشاء:</strong> {formatDateTime(backup.created_at)}</p>
                                    {completedAt && <p><strong>تاريخ الاكتمال:</strong> {completedAt}</p>}
                                    {backup.duration && <p><strong>المدة:</strong> {backup.duration} ثانية</p>}
                                    {errorMessage && (
                                        <div className="alert alert-danger"><strong>خطأ:</strong> {errorMessage}</div>
                                    )}
                                </div>
                            </div>

                            {status === 'completed' && (
                                <div className="card custom-card form-card mb-4">
                                    <div className="card-header">
                                        <h6 className="mb-0 fw-semibold fs-15"><i className="ri-tools-line me-1 text-primary"></i> الإجراءات</h6>
                                    </div>
                                    <div className="card-body">
                                        <div className="d-flex gap-2 flex-wrap align-items-center">
                                            <a href={route('admin.backups.download', backup.id)} className="btn btn-primary">
                                                <i className="ri-download-2-line me-1"></i> تحميل
                                            </a>
                                            <form className="d-inline-flex flex-wrap gap-2 align-items-center" onSubmit={startRestore}>
                                                <select className="form-select form-select-sm" style={{ width: 'auto' }} value={restoreMode} onChange={(e) => setRestoreMode(e.target.value)}>
                                                    <option value="full">استعادة كاملة</option>
                                                    <option value="database">قاعدة البيانات فقط</option>
                                                    <option value="files">الملفات فقط</option>
                                                    <option value="config">الإعدادات فقط</option>
                                                </select>
                                                <button type="submit" className="btn btn-warning btn-sm" disabled={restoring}>
                                                    <i className="ri-arrow-go-back-line me-1"></i> {restoring ? 'جارٍ الاستعادة...' : 'استعادة'}
                                                </button>
                                            </form>
                                        </div>
                                        {restoreProgress && (
                                            <div className="mt-3">
                                                <div className="progress" style={{ height: 25 }}>
                                                    <div
                                                        className={`progress-bar progress-bar-striped ${restoreProgress.percent < 100 && !restoreProgress.failed ? 'progress-bar-animated' : ''} ${restoreProgress.failed ? 'bg-danger' : restoreProgress.percent >= 100 ? 'bg-success' : 'bg-warning'}`}
                                                        style={{ width: `${restoreProgress.percent}%` }}
                                                    >
                                                        {Math.round(restoreProgress.percent)}%
                                                    </div>
                                                </div>
                                                <div className={`mt-2 small ${restoreProgress.failed ? 'text-danger' : 'text-muted'}`}>{restoreProgress.message}</div>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}

                            <div className="card custom-card data-table-card mb-4">
                                <div className="card-header d-flex justify-content-between align-items-center">
                                    <h6 className="mb-0 fw-semibold fs-15">
                                        <i className="ri-list-check-2 me-1 text-primary"></i> سجل العمليات
                                        {backupLogs.length > 0 && <span className="badge bg-secondary ms-2">{backupLogs.length}</span>}
                                    </h6>
                                </div>
                                <div className="card-body">
                                    <div className="table-responsive">
                                        {backupLogs.length > 0 ? (
                                            <table className="table table-sm">
                                                <thead><tr><th>الوقت</th><th>المستوى</th><th>الرسالة</th></tr></thead>
                                                <tbody>
                                                    {backupLogs.map((log) => (
                                                        <tr key={log.id}>
                                                            <td>{log.created_at}</td>
                                                            <td><span className={`badge bg-${log.level === 'error' ? 'danger' : log.level === 'warning' ? 'warning' : 'info'}`}>{BACKUP_LOG_LEVEL_LABEL[log.level] || log.level}</span></td>
                                                            <td>{log.message}</td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        ) : <p className="text-muted text-center mb-0">لا توجد سجلات بعد</p>}
                                    </div>
                                </div>
                            </div>

                            {restoreLogs.length > 0 && (
                                <div className="card custom-card data-table-card mb-4 border-warning">
                                    <div className="card-header d-flex justify-content-between align-items-center bg-warning bg-opacity-10">
                                        <h6 className="mb-0 fw-semibold fs-15">
                                            <i className="ri-history-line me-1 text-warning"></i> تقرير الاستعادة
                                            <span className="badge bg-warning ms-2">{restoreLogs.length}</span>
                                        </h6>
                                    </div>
                                    <div className="card-body">
                                        <div className="table-responsive">
                                            <table className="table table-sm">
                                                <thead><tr><th>الوقت</th><th>المستوى</th><th>الرسالة</th></tr></thead>
                                                <tbody>
                                                    {restoreLogs.map((log) => (
                                                        <tr key={log.id}>
                                                            <td>{log.created_at}</td>
                                                            <td><span className={`badge bg-${log.level === 'error' ? 'danger' : log.level === 'warning' ? 'warning' : 'info'}`}>{BACKUP_LOG_LEVEL_LABEL[log.level] || log.level}</span></td>
                                                            <td>{log.message}</td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
}
