import { useState } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/Admin/AdminLayout';
import PageHeader from '../../../Components/Admin/PageHeader';
import Alerts from '../../../Components/Admin/Alerts';
import StorageConfigFields from '../../../Components/Admin/StorageConfigFields';
import { buildInitialConfig, collectTestableConfig } from '../../../lib/storageDrivers';

function csrfToken() {
    return document.querySelector('meta[name="csrf-token"]')?.content;
}

export default function Edit({ storageConfig, decryptedConfig, drivers }) {
    const form = useForm({
        name: storageConfig.name,
        driver: storageConfig.driver,
        config: buildInitialConfig(storageConfig.driver, decryptedConfig),
        priority: storageConfig.priority,
        cdn_url: storageConfig.cdn_url || '',
        file_types: storageConfig.file_types || [],
        is_active: !!storageConfig.is_active,
        redundancy: !!storageConfig.redundancy,
        pricing_config: {
            storage_cost_per_gb: storageConfig.pricing_config?.storage_cost_per_gb ?? '',
            upload_cost_per_gb: storageConfig.pricing_config?.upload_cost_per_gb ?? '',
            download_cost_per_gb: storageConfig.pricing_config?.download_cost_per_gb ?? '',
        },
        monthly_budget: storageConfig.monthly_budget ?? '',
        cost_alert_threshold: storageConfig.cost_alert_threshold ?? '',
    });
    const { data, setData, errors, processing } = form;

    const [testResult, setTestResult] = useState(null);
    const [testing, setTesting] = useState(false);

    function handleDriverChange(driver) {
        setData((prev) => ({ ...prev, driver, config: buildInitialConfig(driver, driver === storageConfig.driver ? decryptedConfig : {}) }));
        setTestResult(null);
    }

    function setConfigField(key, value) {
        setData('config', { ...data.config, [key]: value });
    }

    function toggleFileType(type, checked) {
        setData('file_types', checked ? [...data.file_types, type] : data.file_types.filter((t) => t !== type));
    }

    function testConnection() {
        if (!data.driver) {
            setTestResult({ success: false, message: 'يرجى اختيار نوع التخزين أولاً' });
            return;
        }
        setTesting(true);
        setTestResult(null);
        fetch(route('admin.storage.test-connection'), {
            method: 'POST',
            headers: { 'X-CSRF-TOKEN': csrfToken(), 'Content-Type': 'application/json', Accept: 'application/json' },
            body: JSON.stringify({ driver: data.driver, config: collectTestableConfig(data.driver, data.config) }),
        })
            .then((r) => r.json())
            .then((result) => setTestResult(result))
            .catch((error) => setTestResult({ success: false, message: `حدث خطأ: ${error.message}` }))
            .finally(() => setTesting(false));
    }

    function submit(e) {
        e.preventDefault();
        form.put(route('admin.storage.update', storageConfig.id));
    }

    return (
        <AdminLayout>
            <Head title={`تعديل: ${storageConfig.name}`} />
            <div className="main-content app-content">
                <div className="container-fluid">
                    <Alerts />
                    <PageHeader
                        breadcrumbs={[
                            { label: 'لوحة التحكم', url: route('admin.dashboard'), inertia: true },
                            { label: 'التخزين السحابي', url: route('admin.storage.index'), inertia: true },
                            { label: 'تعديل' },
                        ]}
                        title={`تعديل: ${storageConfig.name}`}
                        subtitle="تحديث إعدادات مكان التخزين"
                        actions={(
                            <Link href={route('admin.storage.index')} className="btn btn-light border btn-wave">
                                <i className="ri-arrow-right-line me-1"></i> رجوع
                            </Link>
                        )}
                    />

                    <div className="row g-4">
                        <div className="col-lg-8">
                            <div className="card custom-card form-card">
                                <div className="card-header">
                                    <h6 className="mb-0 fw-semibold fs-15"><i className="ri-cloud-line me-1 text-primary"></i> بيانات مكان التخزين</h6>
                                </div>
                                <div className="card-body">
                                    <form onSubmit={submit}>
                                        <div className="mb-3">
                                            <label className="form-label">اسم الإعداد <span className="text-danger">*</span></label>
                                            <input type="text" className={`form-control ${errors.name ? 'is-invalid' : ''}`} value={data.name} onChange={(e) => setData('name', e.target.value)} required />
                                            {errors.name && <div className="invalid-feedback">{errors.name}</div>}
                                        </div>

                                        <div className="mb-3">
                                            <label className="form-label">نوع التخزين <span className="text-danger">*</span></label>
                                            <select className={`form-select ${errors.driver ? 'is-invalid' : ''}`} value={data.driver} onChange={(e) => handleDriverChange(e.target.value)} required>
                                                {Object.entries(drivers).map(([key, label]) => <option value={key} key={key}>{label}</option>)}
                                            </select>
                                            {errors.driver && <div className="invalid-feedback">{errors.driver}</div>}
                                        </div>

                                        <StorageConfigFields driver={data.driver} config={data.config} onChange={setConfigField} mode="edit" />
                                        {errors.config && <div className="alert alert-danger mt-2"><i className="ri-error-warning-line me-2"></i>{errors.config}</div>}

                                        <div className="row">
                                            <div className="col-md-6 mb-3">
                                                <label className="form-label">الأولوية</label>
                                                <input type="number" className="form-control" value={data.priority} onChange={(e) => setData('priority', e.target.value)} min={0} />
                                            </div>
                                            <div className="col-md-6 mb-3">
                                                <label className="form-label">رابط CDN (اختياري)</label>
                                                <input type="url" className={`form-control ${errors.cdn_url ? 'is-invalid' : ''}`} value={data.cdn_url} onChange={(e) => setData('cdn_url', e.target.value)} placeholder="https://cdn.example.com" />
                                                {errors.cdn_url && <div className="invalid-feedback">{errors.cdn_url}</div>}
                                            </div>
                                        </div>

                                        <div className="mb-3">
                                            <label className="form-label">أنواع الملفات المدعومة (اختياري)</label>
                                            <div className="row">
                                                {[{ value: 'image', label: 'صور' }, { value: 'document', label: 'وثائق' }, { value: 'video', label: 'فيديو' }].map((ft) => (
                                                    <div className="col-md-4" key={ft.value}>
                                                        <div className="form-check">
                                                            <input className="form-check-input" type="checkbox" id={`file_type_${ft.value}`} checked={data.file_types.includes(ft.value)} onChange={(e) => toggleFileType(ft.value, e.target.checked)} />
                                                            <label className="form-check-label" htmlFor={`file_type_${ft.value}`}>{ft.label}</label>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>

                                        <div className="mb-3">
                                            <div className="form-check">
                                                <input className="form-check-input" type="checkbox" id="is_active" checked={data.is_active} onChange={(e) => setData('is_active', e.target.checked)} />
                                                <label className="form-check-label" htmlFor="is_active">نشط</label>
                                            </div>
                                            <div className="form-check mt-2">
                                                <input className="form-check-input" type="checkbox" id="redundancy" checked={data.redundancy} onChange={(e) => setData('redundancy', e.target.checked)} />
                                                <label className="form-check-label" htmlFor="redundancy">تفعيل التخزين المتعدد (Redundancy)</label>
                                            </div>
                                        </div>

                                        <div className="card mt-3">
                                            <div className="card-header"><h6 className="mb-0">إعدادات التسعير (اختياري)</h6></div>
                                            <div className="card-body">
                                                <div className="row">
                                                    <div className="col-md-4 mb-3">
                                                        <label className="form-label">تكلفة التخزين لكل GB</label>
                                                        <input type="number" step="0.01" className="form-control" value={data.pricing_config.storage_cost_per_gb} onChange={(e) => setData('pricing_config', { ...data.pricing_config, storage_cost_per_gb: e.target.value })} />
                                                    </div>
                                                    <div className="col-md-4 mb-3">
                                                        <label className="form-label">تكلفة الرفع لكل GB</label>
                                                        <input type="number" step="0.01" className="form-control" value={data.pricing_config.upload_cost_per_gb} onChange={(e) => setData('pricing_config', { ...data.pricing_config, upload_cost_per_gb: e.target.value })} />
                                                    </div>
                                                    <div className="col-md-4 mb-3">
                                                        <label className="form-label">تكلفة التحميل لكل GB</label>
                                                        <input type="number" step="0.01" className="form-control" value={data.pricing_config.download_cost_per_gb} onChange={(e) => setData('pricing_config', { ...data.pricing_config, download_cost_per_gb: e.target.value })} />
                                                    </div>
                                                </div>
                                                <div className="row">
                                                    <div className="col-md-6 mb-3">
                                                        <label className="form-label">الميزانية الشهرية</label>
                                                        <input type="number" step="0.01" className="form-control" value={data.monthly_budget} onChange={(e) => setData('monthly_budget', e.target.value)} />
                                                    </div>
                                                    <div className="col-md-6 mb-3">
                                                        <label className="form-label">حد تنبيه التكلفة</label>
                                                        <input type="number" step="0.01" className="form-control" value={data.cost_alert_threshold} onChange={(e) => setData('cost_alert_threshold', e.target.value)} />
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="mb-3 mt-3">
                                            <button type="button" className="btn btn-warning" onClick={testConnection} disabled={testing}>
                                                <i className="ri-flask-line me-1"></i> {testing ? 'جاري الاختبار...' : 'اختبار الاتصال'}
                                            </button>
                                            {testResult && (
                                                <div className={`alert alert-dismissible fade show mt-2 ${testResult.success ? 'alert-success' : 'alert-danger'}`} role="alert">
                                                    <i className={`me-2 ${testResult.success ? 'ri-checkbox-circle-line' : 'ri-close-circle-line'}`}></i>
                                                    {testResult.message || (testResult.success ? 'الاتصال ناجح' : 'فشل الاتصال')}
                                                    <button type="button" className="btn-close" onClick={() => setTestResult(null)}></button>
                                                </div>
                                            )}
                                            <div className="text-muted fs-12 mt-1">
                                                <i className="ri-information-line me-1"></i>
                                                لاختبار الاتصال دون إعادة كتابة كلمة المرور المحفوظة، استخدم زر "اختبار الاتصال" من قائمة أماكن التخزين بدلاً من هذه الصفحة.
                                            </div>
                                        </div>

                                        <div className="d-flex gap-2 flex-wrap">
                                            <button type="submit" className="btn btn-primary btn-lg px-4" disabled={processing}>
                                                <i className="ri-save-line me-1"></i> {processing ? 'جارٍ التحديث...' : 'تحديث'}
                                            </button>
                                            <Link href={route('admin.storage.index')} className="btn btn-light border btn-lg px-4">إلغاء</Link>
                                        </div>
                                    </form>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
}
