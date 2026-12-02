// Mirrors admin/pages/backups/partials/scope-form.blade.php — lets the user pick a
// quick preset or customize exactly what a backup includes (database/files/config).
export default function BackupScopeForm({ data, setData, presets, diskMappings, defaultConfigFiles }) {
    const isCustom = data.scope_preset === 'custom';

    function toggleArrayValue(key, value, checked) {
        setData(key, checked ? [...data[key], value] : data[key].filter((v) => v !== value));
    }

    return (
        <div className="card border mb-4">
            <div className="card-header bg-light py-2">
                <h6 className="mb-0 fw-bold">محتوى النسخة</h6>
            </div>
            <div className="card-body">
                <div className="mb-3">
                    <label className="form-label fw-semibold">قالب سريع</label>
                    <select className="form-select" value={data.scope_preset} onChange={(e) => setData('scope_preset', e.target.value)}>
                        {Object.entries(presets).map(([key, label]) => <option value={key} key={key}>{label}</option>)}
                        <option value="custom">مخصص</option>
                    </select>
                </div>

                {isCustom && (
                    <div>
                        <div className="form-check mb-2">
                            <input className="form-check-input" type="checkbox" id="scope_database" checked={data.scope_database} onChange={(e) => setData('scope_database', e.target.checked)} />
                            <label className="form-check-label" htmlFor="scope_database">قاعدة البيانات</label>
                        </div>

                        <div className="mb-3 ps-3 border-start">
                            <label className="form-label fw-semibold">الملفات</label>
                            {diskMappings.length > 0 && (
                                <>
                                    <p className="text-muted small mb-2">أقراص التخزين المربوطة:</p>
                                    {diskMappings.map((mapping) => (
                                        <div className="form-check" key={mapping.disk_name}>
                                            <input
                                                className="form-check-input" type="checkbox" id={`disk_${mapping.disk_name}`}
                                                checked={data.scope_disks.includes(mapping.disk_name)}
                                                onChange={(e) => toggleArrayValue('scope_disks', mapping.disk_name, e.target.checked)}
                                            />
                                            <label className="form-check-label" htmlFor={`disk_${mapping.disk_name}`}>
                                                {mapping.disk_name}
                                                {mapping.primary_storage && <small className="text-muted"> ({mapping.primary_storage.name})</small>}
                                            </label>
                                        </div>
                                    ))}
                                </>
                            )}
                            <label className="form-label mt-2 small">مسارات إضافية (سطر لكل مسار)</label>
                            <textarea
                                className="form-control form-control-sm" rows={2} placeholder="storage/app/public"
                                value={data.scope_file_paths_text} onChange={(e) => setData('scope_file_paths_text', e.target.value)}
                            />
                        </div>

                        <div className="mb-2 ps-3 border-start">
                            <div className="form-check mb-2">
                                <input className="form-check-input" type="checkbox" id="scope_config_enabled" checked={data.scope_config_enabled} onChange={(e) => setData('scope_config_enabled', e.target.checked)} />
                                <label className="form-check-label" htmlFor="scope_config_enabled">ملفات الإعدادات</label>
                            </div>
                            {defaultConfigFiles.map((file) => (
                                <div className="form-check" key={file}>
                                    <input
                                        className="form-check-input" type="checkbox" id={`cfg_${file}`}
                                        checked={data.scope_config_files.includes(file)}
                                        onChange={(e) => toggleArrayValue('scope_config_files', file, e.target.checked)}
                                    />
                                    <label className="form-check-label" htmlFor={`cfg_${file}`}>{file}</label>
                                </div>
                            ))}
                            <div className="form-check mt-2">
                                <input className="form-check-input" type="checkbox" id="scope_include_env" checked={data.scope_include_env} onChange={(e) => setData('scope_include_env', e.target.checked)} />
                                <label className="form-check-label text-warning" htmlFor="scope_include_env">تضمين ملف .env (حساس)</label>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

export function defaultScopeFormData(defaultConfigFiles) {
    return {
        scope_preset: 'standard',
        scope_database: true,
        scope_disks: ['public'],
        scope_file_paths_text: 'storage/app/public\n',
        scope_config_enabled: true,
        scope_config_files: defaultConfigFiles,
        scope_include_env: false,
    };
}

export function scopeFormDataFromSchedule(schedule) {
    const scope = schedule.scope || {};
    return {
        scope_preset: 'custom',
        scope_database: scope.database ?? true,
        scope_disks: scope.files?.include_storage_disks ?? [],
        scope_file_paths_text: (scope.files?.paths ?? []).join('\n'),
        scope_config_enabled: scope.config?.enabled ?? false,
        scope_config_files: scope.config?.files ?? [],
        scope_include_env: scope.config?.include_env ?? false,
    };
}
