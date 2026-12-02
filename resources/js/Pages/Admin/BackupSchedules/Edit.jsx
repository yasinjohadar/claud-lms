import { Head, Link, useForm } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/Admin/AdminLayout';
import PageHeader from '../../../Components/Admin/PageHeader';
import Alerts from '../../../Components/Admin/Alerts';
import BackupScopeForm, { scopeFormDataFromSchedule } from '../../../Components/Admin/BackupScopeForm';

const WEEKDAYS = [
    { value: 0, label: 'الأحد' }, { value: 1, label: 'الإثنين' }, { value: 2, label: 'الثلاثاء' },
    { value: 3, label: 'الأربعاء' }, { value: 4, label: 'الخميس' }, { value: 5, label: 'الجمعة' }, { value: 6, label: 'السبت' },
];

export default function Edit({ schedule, backupTypes, frequencies, storageConfigs, compressionTypes, scopePresets, diskMappings, defaultConfigFiles }) {
    const form = useForm({
        name: schedule.name,
        backup_type: schedule.backup_type,
        frequency: schedule.frequency,
        time: schedule.time.slice(0, 5),
        day_of_month: schedule.day_of_month ?? 1,
        days_of_week: schedule.days_of_week ?? [],
        storage_config_id: schedule.storage_config_id ?? '',
        compression_types: schedule.compression_types ?? ['zip'],
        retention_days: schedule.retention_days,
        ...scopeFormDataFromSchedule(schedule),
    });
    const { data, setData, errors, processing } = form;

    function submit(e) {
        e.preventDefault();
        form.put(route('admin.backup-schedules.update', schedule.id));
    }

    function toggleDayOfWeek(day, checked) {
        setData('days_of_week', checked ? [...data.days_of_week, day] : data.days_of_week.filter((d) => d !== day));
    }

    function toggleCompressionType(type, checked) {
        setData('compression_types', checked ? [...data.compression_types, type] : data.compression_types.filter((t) => t !== type));
    }

    return (
        <AdminLayout>
            <Head title={`تعديل: ${schedule.name}`} />
            <div className="main-content app-content">
                <div className="container-fluid">
                    <Alerts />
                    <PageHeader
                        breadcrumbs={[
                            { label: 'لوحة التحكم', url: route('admin.dashboard'), inertia: true },
                            { label: 'الجدولة', url: route('admin.backup-schedules.index'), inertia: true },
                            { label: 'تعديل' },
                        ]}
                        title={`تعديل: ${schedule.name}`}
                        subtitle="تحديث إعدادات الجدولة"
                        actions={(
                            <Link href={route('admin.backup-schedules.index')} className="btn btn-light border btn-wave">
                                <i className="ri-arrow-right-line me-1"></i> رجوع
                            </Link>
                        )}
                    />

                    <div className="row g-4">
                        <div className="col-lg-8">
                            <div className="card custom-card form-card">
                                <div className="card-header">
                                    <h6 className="mb-0 fw-semibold fs-15"><i className="ri-calendar-schedule-line me-1 text-primary"></i> بيانات الجدولة</h6>
                                </div>
                                <div className="card-body">
                                    <form onSubmit={submit}>
                                        <div className="mb-3">
                                            <label className="form-label">اسم الجدولة <span className="text-danger">*</span></label>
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
                                                <label className="form-label">التكرار <span className="text-danger">*</span></label>
                                                <select className={`form-select ${errors.frequency ? 'is-invalid' : ''}`} value={data.frequency} onChange={(e) => setData('frequency', e.target.value)} required>
                                                    {Object.entries(frequencies).map(([key, label]) => <option value={key} key={key}>{label}</option>)}
                                                </select>
                                                {errors.frequency && <div className="invalid-feedback">{errors.frequency}</div>}
                                            </div>
                                        </div>

                                        <div className="row">
                                            <div className="col-md-6 mb-3">
                                                <label className="form-label">الوقت <span className="text-danger">*</span></label>
                                                <input type="time" className={`form-control ${errors.time ? 'is-invalid' : ''}`} value={data.time} onChange={(e) => setData('time', e.target.value)} required />
                                                {errors.time && <div className="invalid-feedback">{errors.time}</div>}
                                            </div>
                                            {data.frequency === 'monthly' && (
                                                <div className="col-md-6 mb-3">
                                                    <label className="form-label">يوم الشهر</label>
                                                    <input type="number" className="form-control" value={data.day_of_month} onChange={(e) => setData('day_of_month', e.target.value)} min={1} max={31} />
                                                </div>
                                            )}
                                        </div>

                                        {data.frequency === 'weekly' && (
                                            <div className="mb-3">
                                                <label className="form-label">أيام الأسبوع</label>
                                                <div className="d-flex gap-2 flex-wrap">
                                                    {WEEKDAYS.map((day) => (
                                                        <div className="form-check" key={day.value}>
                                                            <input className="form-check-input" type="checkbox" id={`day_${day.value}`} checked={data.days_of_week.includes(day.value)} onChange={(e) => toggleDayOfWeek(day.value, e.target.checked)} />
                                                            <label className="form-check-label" htmlFor={`day_${day.value}`}>{day.label}</label>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        )}

                                        <div className="mb-3">
                                            <label className="form-label">مكان التخزين <span className="text-danger">*</span></label>
                                            <select className={`form-select ${errors.storage_config_id ? 'is-invalid' : ''}`} value={data.storage_config_id} onChange={(e) => setData('storage_config_id', e.target.value)} required>
                                                <option value="">-- اختر مكان التخزين --</option>
                                                {storageConfigs.map((c) => <option value={c.id} key={c.id}>{c.name} ({c.driver})</option>)}
                                            </select>
                                            {errors.storage_config_id && <div className="invalid-feedback">{errors.storage_config_id}</div>}
                                        </div>

                                        <div className="mb-3">
                                            <label className="form-label">أنواع الضغط <span className="text-danger">*</span></label>
                                            <div className="d-flex gap-2 flex-wrap">
                                                {Object.entries(compressionTypes).map(([key, label]) => (
                                                    <div className="form-check" key={key}>
                                                        <input className={`form-check-input ${errors.compression_types ? 'is-invalid' : ''}`} type="checkbox" id={`comp_${key}`} checked={data.compression_types.includes(key)} onChange={(e) => toggleCompressionType(key, e.target.checked)} />
                                                        <label className="form-check-label" htmlFor={`comp_${key}`}>{label}</label>
                                                    </div>
                                                ))}
                                            </div>
                                            {errors.compression_types && <div className="text-danger small">{errors.compression_types}</div>}
                                        </div>

                                        <div className="mb-3">
                                            <label className="form-label">أيام الاحتفاظ <span className="text-danger">*</span></label>
                                            <input type="number" className={`form-control ${errors.retention_days ? 'is-invalid' : ''}`} value={data.retention_days} onChange={(e) => setData('retention_days', e.target.value)} min={1} max={365} required />
                                            {errors.retention_days && <div className="invalid-feedback">{errors.retention_days}</div>}
                                        </div>

                                        <BackupScopeForm data={data} setData={setData} presets={scopePresets} diskMappings={diskMappings} defaultConfigFiles={defaultConfigFiles} />

                                        <div className="d-flex gap-2 flex-wrap mt-3">
                                            <button type="submit" className="btn btn-primary btn-lg px-4" disabled={processing}>
                                                <i className="ri-save-line me-1"></i> {processing ? 'جارٍ التحديث...' : 'تحديث'}
                                            </button>
                                            <Link href={route('admin.backup-schedules.index')} className="btn btn-light border btn-lg px-4">إلغاء</Link>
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
