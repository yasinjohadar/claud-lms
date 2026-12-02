import { useState } from 'react';

function Field({ label, error, required, children }) {
    return (
        <div className="col-md-6">
            <label className="form-label">{label} {required && <span className="text-danger">*</span>}</label>
            {children}
            {error && <div className="invalid-feedback d-block">{error}</div>}
        </div>
    );
}

// Shared field set for Students/Create.jsx and Students/Edit.jsx — mirrors
// admin/pages/students/_form.blade.php exactly, driven by an Inertia useForm() object.
export default function StudentForm({ form, isEdit, availableUsers = [], statusOptions, studentCode }) {
    const { data, setData, errors } = form;
    const [sourceType, setSourceType] = useState(data.source_type || 'new_user');

    function updateSourceType(value) {
        setSourceType(value);
        setData('source_type', value);
    }

    return (
        <div className="row g-4">
            <div className="col-xl-8">
                <div className="card custom-card">
                    <div className="card-header"><span className="fw-bold">بيانات الحساب</span></div>
                    <div className="card-body">
                        {!isEdit && (
                            <div className="mb-4">
                                <label className="form-label fw-semibold">نوع الإضافة</label>
                                <div className="d-flex flex-wrap gap-3">
                                    <div className="form-check">
                                        <input
                                            className="form-check-input" type="radio" id="source_new"
                                            checked={sourceType === 'new_user'}
                                            onChange={() => updateSourceType('new_user')}
                                        />
                                        <label className="form-check-label" htmlFor="source_new">مستخدم جديد</label>
                                    </div>
                                    <div className="form-check">
                                        <input
                                            className="form-check-input" type="radio" id="source_existing"
                                            checked={sourceType === 'existing_user'}
                                            onChange={() => updateSourceType('existing_user')}
                                        />
                                        <label className="form-check-label" htmlFor="source_existing">ربط مستخدم موجود</label>
                                    </div>
                                </div>
                            </div>
                        )}

                        {(!isEdit && sourceType === 'existing_user') ? (
                            <div>
                                <label className="form-label">اختر المستخدم</label>
                                <select
                                    className={`form-select ${errors.user_id ? 'is-invalid' : ''}`}
                                    value={data.user_id || ''}
                                    onChange={(e) => setData('user_id', e.target.value)}
                                >
                                    <option value="">— اختر —</option>
                                    {availableUsers.map((u) => (
                                        <option key={u.id} value={u.id}>{u.name} ({u.email})</option>
                                    ))}
                                </select>
                                {errors.user_id && <div className="invalid-feedback d-block">{errors.user_id}</div>}
                            </div>
                        ) : (
                            <div className="row g-3">
                                <Field label="الاسم" required error={errors.name}>
                                    <input
                                        type="text" className={`form-control ${errors.name ? 'is-invalid' : ''}`}
                                        value={data.name || ''} onChange={(e) => setData('name', e.target.value)}
                                    />
                                </Field>
                                <Field label="البريد" required error={errors.email}>
                                    <input
                                        type="email" dir="ltr" className={`form-control ${errors.email ? 'is-invalid' : ''}`}
                                        value={data.email || ''} onChange={(e) => setData('email', e.target.value)}
                                    />
                                </Field>
                                <Field label="الهاتف" error={errors.phone}>
                                    <input
                                        type="text" dir="ltr" className={`form-control ${errors.phone ? 'is-invalid' : ''}`}
                                        value={data.phone || ''} onChange={(e) => setData('phone', e.target.value)}
                                    />
                                </Field>
                                {isEdit && (
                                    <Field label="رمز الطالب">
                                        <input type="text" className="form-control" value={studentCode || ''} disabled />
                                    </Field>
                                )}
                                {!isEdit && (
                                    <>
                                        <Field label="كلمة المرور" required error={errors.password}>
                                            <input
                                                type="password" className={`form-control ${errors.password ? 'is-invalid' : ''}`}
                                                value={data.password || ''} onChange={(e) => setData('password', e.target.value)}
                                            />
                                        </Field>
                                        <Field label="تأكيد كلمة المرور">
                                            <input
                                                type="password" className="form-control"
                                                value={data.password_confirmation || ''}
                                                onChange={(e) => setData('password_confirmation', e.target.value)}
                                            />
                                        </Field>
                                    </>
                                )}
                            </div>
                        )}
                    </div>
                </div>

                <div className="card custom-card">
                    <div className="card-header"><span className="fw-bold">الملف الشخصي</span></div>
                    <div className="card-body">
                        <div className="row g-3">
                            <div className="col-md-4">
                                <label className="form-label">الجنس</label>
                                <select className="form-select" value={data.gender || ''} onChange={(e) => setData('gender', e.target.value)}>
                                    <option value="">—</option>
                                    <option value="male">ذكر</option>
                                    <option value="female">أنثى</option>
                                </select>
                            </div>
                            <div className="col-md-4">
                                <label className="form-label">تاريخ الميلاد</label>
                                <input type="date" className="form-control" value={data.date_of_birth || ''} onChange={(e) => setData('date_of_birth', e.target.value)} />
                            </div>
                            <div className="col-md-4">
                                <label className="form-label">الجنسية</label>
                                <input type="text" className="form-control" value={data.nationality || ''} onChange={(e) => setData('nationality', e.target.value)} />
                            </div>
                            <div className="col-md-4">
                                <label className="form-label">الدولة</label>
                                <input type="text" className="form-control" value={data.country || ''} onChange={(e) => setData('country', e.target.value)} />
                            </div>
                            <div className="col-md-4">
                                <label className="form-label">المدينة</label>
                                <input type="text" className="form-control" value={data.city || ''} onChange={(e) => setData('city', e.target.value)} />
                            </div>
                            <div className="col-md-4">
                                <label className="form-label">المستوى التعليمي</label>
                                <input type="text" className="form-control" value={data.education_level || ''} onChange={(e) => setData('education_level', e.target.value)} />
                            </div>
                            <div className="col-md-6">
                                <label className="form-label">الجامعة</label>
                                <input type="text" className="form-control" value={data.university || ''} onChange={(e) => setData('university', e.target.value)} />
                            </div>
                            <div className="col-md-6">
                                <label className="form-label">التخصص</label>
                                <input type="text" className="form-control" value={data.major || ''} onChange={(e) => setData('major', e.target.value)} />
                            </div>
                            <div className="col-12">
                                <label className="form-label">العنوان</label>
                                <textarea className="form-control" rows={2} value={data.address || ''} onChange={(e) => setData('address', e.target.value)}></textarea>
                            </div>
                            <div className="col-12">
                                <label className="form-label">أهداف التعلم</label>
                                <textarea className="form-control" rows={3} value={data.learning_goals || ''} onChange={(e) => setData('learning_goals', e.target.value)}></textarea>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="col-xl-4">
                <div className="card custom-card">
                    <div className="card-header"><span className="fw-bold">الحالة والإعدادات</span></div>
                    <div className="card-body">
                        <div className="mb-3">
                            <label className="form-label">حالة الطالب</label>
                            <select
                                className={`form-select ${errors.status ? 'is-invalid' : ''}`}
                                value={data.status || 'active'}
                                onChange={(e) => setData('status', e.target.value)}
                            >
                                {Object.entries(statusOptions).map(([value, label]) => (
                                    <option key={value} value={value}>{label}</option>
                                ))}
                            </select>
                            {errors.status && <div className="invalid-feedback">{errors.status}</div>}
                        </div>
                        <div className="mb-3">
                            <label className="form-label">ملاحظات الأدمن</label>
                            <textarea className="form-control" rows={4} value={data.admin_notes || ''} onChange={(e) => setData('admin_notes', e.target.value)}></textarea>
                        </div>
                        <button type="submit" className="btn btn-primary w-100">
                            <i className="ri-save-line me-1"></i> {isEdit ? 'حفظ التعديلات' : 'إنشاء الطالب'}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
