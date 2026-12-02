import { useRef, useState } from 'react';

// Shared field set for Users/Create.jsx and Users/Edit.jsx — mirrors
// admin/pages/users/{create,edit}.blade.php exactly.
export default function UserForm({ form, isEdit, roles, currentPhotoUrl, submitLabel }) {
    const { data, setData, errors } = form;
    const [preview, setPreview] = useState(currentPhotoUrl || null);
    const photoInputRef = useRef(null);
    const initial = (data.name || 'U').trim().charAt(0).toUpperCase() || 'U';

    function handlePhotoChange(e) {
        const file = e.target.files?.[0];
        if (!file) return;
        setData('photo', file);
        const reader = new FileReader();
        reader.onload = (ev) => setPreview(ev.target.result);
        reader.readAsDataURL(file);
    }

    function toggleRole(name, checked) {
        const current = data.roles || [];
        setData('roles', checked ? [...current, name] : current.filter((r) => r !== name));
    }

    return (
        <div className="row g-4">
            <div className="col-lg-4 order-lg-2">
                <div className="card custom-card form-card mb-4">
                    <div className="card-header">
                        <h6 className="mb-0 fw-semibold fs-15"><i className="ri-image-line me-1 text-primary"></i> صورة المستخدم</h6>
                    </div>
                    <div className="card-body">
                        <div className="user-avatar-upload-wrap">
                            <div className="user-avatar-preview-wrap">
                                {preview ? (
                                    <img className="user-avatar-preview" src={preview} alt="" />
                                ) : (
                                    <span className="user-avatar-initial">{initial}</span>
                                )}
                            </div>
                            <label className="user-avatar-upload-btn" onClick={() => photoInputRef.current?.click()}>
                                <i className="ri-camera-line"></i> {isEdit ? 'تغيير الصورة' : 'اختر صورة'}
                            </label>
                            <input ref={photoInputRef} type="file" accept="image/*" className="d-none" onChange={handlePhotoChange} />
                        </div>
                        {errors.photo && <div className="text-danger small mt-2 text-center">{errors.photo}</div>}
                    </div>
                </div>

                <div className="card custom-card form-card mb-4">
                    <div className="card-header">
                        <h6 className="mb-0 fw-semibold fs-15"><i className="ri-shield-check-line me-1 text-primary"></i> حالة الحساب</h6>
                    </div>
                    <div className="card-body">
                        <div className="mb-3">
                            <label className="form-label fw-semibold">حالة المستخدم</label>
                            <select
                                className={`form-select form-input-enhanced ${errors.status ? 'is-invalid' : ''}`}
                                value={data.status}
                                onChange={(e) => setData('status', e.target.value)}
                            >
                                <option value="active">نشط</option>
                                <option value="inactive">غير نشط</option>
                                <option value="banned">محظور</option>
                            </select>
                            {errors.status && <div className="invalid-feedback">{errors.status}</div>}
                        </div>
                        <div className="account-switch-panel">
                            <div className="form-check form-switch mb-0">
                                <input
                                    className="form-check-input" type="checkbox" id="is_active"
                                    checked={!!data.is_active}
                                    onChange={(e) => setData('is_active', e.target.checked)}
                                />
                                <label className="form-check-label fw-semibold" htmlFor="is_active">تفعيل الحساب</label>
                            </div>
                            <p className="text-muted fs-12 mb-0 mt-2">عند التفعيل يمكن للمستخدم تسجيل الدخول {isEdit ? '' : 'فوراً'}.</p>
                        </div>
                    </div>
                </div>
            </div>

            <div className="col-lg-8 order-lg-1">
                <div className="card custom-card form-card mb-4">
                    <div className="card-header">
                        <h6 className="mb-0 fw-semibold fs-15"><i className="ri-user-line me-1 text-primary"></i> المعلومات الأساسية</h6>
                    </div>
                    <div className="card-body">
                        <div className="row g-3">
                            <div className="col-md-6">
                                <label className="form-label fw-semibold">الاسم الكامل <span className="text-danger">*</span></label>
                                <input
                                    type="text" className={`form-control form-input-enhanced ${errors.name ? 'is-invalid' : ''}`}
                                    value={data.name} onChange={(e) => setData('name', e.target.value)} placeholder="الاسم الكامل"
                                />
                                {errors.name && <div className="invalid-feedback">{errors.name}</div>}
                            </div>
                            <div className="col-md-6">
                                <label className="form-label fw-semibold">اسم المستخدم</label>
                                <input
                                    type="text" className={`form-control form-input-enhanced ${errors.username ? 'is-invalid' : ''}`}
                                    value={data.username || ''} onChange={(e) => setData('username', e.target.value)} placeholder="username"
                                />
                                {errors.username && <div className="invalid-feedback">{errors.username}</div>}
                            </div>
                            <div className="col-md-6">
                                <label className="form-label fw-semibold">البريد الإلكتروني <span className="text-danger">*</span></label>
                                <input
                                    type="email" dir="ltr" className={`form-control form-input-enhanced ${errors.email ? 'is-invalid' : ''}`}
                                    value={data.email} onChange={(e) => setData('email', e.target.value)} placeholder="email@example.com"
                                />
                                {errors.email && <div className="invalid-feedback">{errors.email}</div>}
                            </div>
                            <div className="col-md-6">
                                <label className="form-label fw-semibold">رقم الهاتف</label>
                                <input
                                    type="tel" dir="ltr" className={`form-control form-input-enhanced ${errors.phone ? 'is-invalid' : ''}`}
                                    value={data.phone || ''} onChange={(e) => setData('phone', e.target.value)} placeholder="+963..."
                                />
                                {errors.phone && <div className="invalid-feedback">{errors.phone}</div>}
                            </div>
                        </div>
                    </div>
                </div>

                <div className="card custom-card form-card mb-4">
                    <div className="card-header">
                        <h6 className="mb-0 fw-semibold fs-15"><i className="ri-lock-password-line me-1 text-primary"></i> كلمة المرور</h6>
                    </div>
                    <div className="card-body">
                        {isEdit && <p className="text-muted fs-13 mb-3">اترك الحقول فارغة إذا لم ترد تغيير كلمة المرور.</p>}
                        <div className="row g-3">
                            <div className="col-md-6">
                                <label className="form-label fw-semibold">{isEdit ? 'كلمة المرور الجديدة' : 'كلمة المرور'} {!isEdit && <span className="text-danger">*</span>}</label>
                                <input
                                    type="password" className={`form-control form-input-enhanced ${errors.password ? 'is-invalid' : ''}`}
                                    value={data.password || ''} onChange={(e) => setData('password', e.target.value)} placeholder="••••••••"
                                />
                                {errors.password && <div className="invalid-feedback">{errors.password}</div>}
                            </div>
                            <div className="col-md-6">
                                <label className="form-label fw-semibold">تأكيد كلمة المرور {!isEdit && <span className="text-danger">*</span>}</label>
                                <input
                                    type="password" className="form-control form-input-enhanced"
                                    value={data.password_confirmation || ''} onChange={(e) => setData('password_confirmation', e.target.value)} placeholder="••••••••"
                                />
                            </div>
                        </div>
                    </div>
                </div>

                <div className="card custom-card form-card mb-4">
                    <div className="card-header">
                        <h6 className="mb-0 fw-semibold fs-15"><i className="ri-shield-user-line me-1 text-primary"></i> الأدوار</h6>
                    </div>
                    <div className="card-body">
                        <div className={`role-check-grid ${errors.roles ? 'is-invalid' : ''}`}>
                            {roles.map((role) => (
                                <label className="role-check-chip" key={role}>
                                    <input
                                        type="checkbox"
                                        checked={(data.roles || []).includes(role)}
                                        onChange={(e) => toggleRole(role, e.target.checked)}
                                    />
                                    <span><i className="ri-user-settings-line"></i> {role}</span>
                                </label>
                            ))}
                        </div>
                        {errors.roles && <div className="invalid-feedback d-block">{errors.roles}</div>}
                        <p className="text-muted fs-12 mb-0 mt-2">يمكن اختيار أكثر من دور للمستخدم.</p>
                    </div>
                </div>
            </div>

            <div className="col-12">
                <div className="card custom-card form-card">
                    <div className="card-body py-3">
                        <div className="form-actions border-0 pt-0 mt-0">
                            <a href={route('admin.users.index')} className="btn btn-light border px-4">
                                <i className="ri-close-line me-1"></i> إلغاء
                            </a>
                            <button type="submit" className="btn btn-primary px-4 btn-wave">
                                <i className="ri-save-line me-1"></i> {submitLabel}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
