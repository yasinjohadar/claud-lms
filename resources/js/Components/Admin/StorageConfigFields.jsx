import { DRIVER_FIELDS } from '../../lib/storageDrivers';

// Renders the driver-specific config[...] fields — mirrors the old Blade
// configTemplates objects. `mode: 'edit'` shows the "leave blank to keep
// current value" placeholder on password fields instead of a required marker.
export default function StorageConfigFields({ driver, config, onChange, mode = 'create' }) {
    const fields = DRIVER_FIELDS[driver];

    if (!driver) {
        return <div className="alert alert-info mb-3"><i className="ri-information-line me-2"></i>يرجى اختيار نوع التخزين لعرض الحقول المطلوبة</div>;
    }
    if (!fields) {
        return <div className="alert alert-warning mb-3"><i className="ri-error-warning-line me-2"></i>نوع التخزين المحدد غير مدعوم</div>;
    }

    return (
        <div>
            {fields.map((field) => {
                if (field.type === 'checkbox') {
                    return (
                        <div className="mb-3" key={field.key}>
                            <div className="form-check">
                                <input
                                    className="form-check-input" type="checkbox" id={`config_${field.key}`}
                                    checked={!!config[field.key]} onChange={(e) => onChange(field.key, e.target.checked)}
                                />
                                <label className="form-check-label" htmlFor={`config_${field.key}`}>{field.label}</label>
                            </div>
                        </div>
                    );
                }
                if (field.type === 'select') {
                    return (
                        <div className="mb-3" key={field.key}>
                            <label className="form-label">{field.label}</label>
                            <select className="form-select" value={config[field.key] ?? field.default ?? ''} onChange={(e) => onChange(field.key, e.target.value)}>
                                {field.options.map((opt) => <option value={opt.value} key={opt.value}>{opt.label}</option>)}
                            </select>
                        </div>
                    );
                }
                const isMaskedPassword = field.type === 'password' && mode === 'edit';
                return (
                    <div className="mb-3" key={field.key}>
                        <label className="form-label">
                            {field.label} {field.required && !isMaskedPassword && <span className="text-danger">*</span>}
                        </label>
                        <input
                            type={field.type} className="form-control"
                            value={config[field.key] ?? ''}
                            onChange={(e) => onChange(field.key, e.target.value)}
                            placeholder={isMaskedPassword ? 'اتركه فارغاً للحفاظ على القيمة الحالية' : field.placeholder}
                            required={field.required && !isMaskedPassword}
                        />
                    </div>
                );
            })}
        </div>
    );
}
