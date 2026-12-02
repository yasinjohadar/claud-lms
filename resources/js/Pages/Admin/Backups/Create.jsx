import { Head, Link, useForm } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/Admin/AdminLayout';
import PageHeader from '../../../Components/Admin/PageHeader';
import Alerts from '../../../Components/Admin/Alerts';
import BackupScopeForm, { defaultScopeFormData } from '../../../Components/Admin/BackupScopeForm';
import { STORAGE_DRIVER_LABEL } from '../../../lib/labels';

function defaultName() {
    const pad = (n) => String(n).padStart(2, '0');
    const d = new Date();
    return `backup_${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}_${pad(d.getHours())}-${pad(d.getMinutes())}-${pad(d.getSeconds())}`;
}

export default function Create({ backupTypes, compressionTypes, storageConfigs, scopePresets, diskMappings, defaultConfigFiles }) {
    const form = useForm({
        name: defaultName(),
        backup_type: 'database',
        compression_type: 'zip',
        storage_config_id: '',
        retention_days: 30,
        ...defaultScopeFormData(defaultConfigFiles),
    });
    const { data, setData, errors, processing } = form;

    function submit(e) {
        e.preventDefault();
        form.post(route('admin.backups.store'));
    }

    return (
        <AdminLayout>
            <Head title="إنشاء نسخة احتياطية" />
            <div className="main-content app-content">
                <div className="container-fluid">
                    <Alerts />
                    <PageHeader
                        breadcrumbs={[
                            { label: 'لوحة التحكم', url: route('admin.dashboard'), inertia: true },
                            { label: 'النسخ الاحتياطي', url: route('admin.backups.index'), inertia: true },
                            { label: 'إنشاء' },
                        ]}
                        title="إنشاء نسخة احتياطية"
                        subtitle="نسخ يدوي فوري لقاعدة البيانات أو الملفات"
                        actions={(
                            <Link href={route('admin.backups.index')} className="btn btn-light border btn-wave">
                                <i className="ri-arrow-right-line me-1"></i> رجوع
                            </Link>
                        )}
                    />

                    <div className="row g-4">
                        <div className="col-lg-8">
                            <div className="card custom-card form-card">
                                <div className="card-header">
                                    <h6 className="mb-0 fw-semibold fs-15"><i className="ri-database-2-line me-1 text-primary"></i> بيانات النسخة</h6>
                                </div>
                                <div className="card-body">
                                    <form onSubmit={submit}>
                                        <div className="mb-3">
                                            <label className="form-label">اسم النسخة <span className="text-danger">*</span></label>
                                            <input type="text" className={`form-control ${errors.name ? 'is-invalid' : ''}`} value={data.name} onChange={(e) => setData('name', e.target.value)} required />
                                            {errors.name && <div className="invalid-feedback">{errors.name}</div>}
                                        </div>

                                        <div className="row">
                                            <div className="col-md-6 mb-3">
                                                <label className="form-label">نوع النسخ <span className="text-danger">*</span></label>
                                                <select className={`form-select ${errors.backup_type ? 'is-invalid' : ''}`} value={data.backup_type} onChange={(e) => setData('backup_type', e.target.value)} required>
                                                    {Object.entries(backupTypes).map(([key, label]) => <option value={key} key={key}>{label}</option>)}
                                                </select>
                                                {errors.backup_type && <div className="invalid-feedback">{errors.backup_type}</div>}
                                            </div>
                                            <div className="col-md-6 mb-3">
                                                <label className="form-label">نوع الضغط <span className="text-danger">*</span></label>
                                                <select className={`form-select ${errors.compression_type ? 'is-invalid' : ''}`} value={data.compression_type} onChange={(e) => setData('compression_type', e.target.value)} required>
                                                    {Object.entries(compressionTypes).map(([key, label]) => <option value={key} key={key}>{label}</option>)}
                                                </select>
                                                {errors.compression_type && <div className="invalid-feedback">{errors.compression_type}</div>}
                                            </div>
                                        </div>

                                        <div className="row">
                                            <div className="col-md-6 mb-3">
                                                <label className="form-label">مكان التخزين <span className="text-danger">*</span></label>
                                                <select className={`form-select ${errors.storage_config_id ? 'is-invalid' : ''}`} value={data.storage_config_id} onChange={(e) => setData('storage_config_id', e.target.value)} required>
                                                    <option value="">اختر مكان التخزين</option>
                                                    {storageConfigs.map((c) => (
                                                        <option value={c.id} key={c.id}>{c.name} ({STORAGE_DRIVER_LABEL[c.driver] || c.driver})</option>
                                                    ))}
                                                </select>
                                                {errors.storage_config_id && <div className="invalid-feedback">{errors.storage_config_id}</div>}
                                                {storageConfigs.length === 0 && (
                                                    <small className="text-danger">لا توجد أماكن تخزين نشطة. يرجى <a href={route('admin.storage.create')}>إضافة مكان تخزين</a> أولاً.</small>
                                                )}
                                            </div>
                                            <div className="col-md-6 mb-3">
                                                <label className="form-label">أيام الاحتفاظ <span className="text-danger">*</span></label>
                                                <input type="number" className={`form-control ${errors.retention_days ? 'is-invalid' : ''}`} value={data.retention_days} onChange={(e) => setData('retention_days', e.target.value)} min={1} max={365} required />
                                                {errors.retention_days && <div className="invalid-feedback">{errors.retention_days}</div>}
                                            </div>
                                        </div>

                                        <BackupScopeForm data={data} setData={setData} presets={scopePresets} diskMappings={diskMappings} defaultConfigFiles={defaultConfigFiles} />

                                        <div className="d-flex gap-2 flex-wrap">
                                            <button type="submit" className="btn btn-primary btn-lg px-4" disabled={processing}>
                                                <i className="ri-save-line me-1"></i> {processing ? 'جارٍ الإنشاء...' : 'إنشاء النسخة'}
                                            </button>
                                            <Link href={route('admin.backups.index')} className="btn btn-light border btn-lg px-4">إلغاء</Link>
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
