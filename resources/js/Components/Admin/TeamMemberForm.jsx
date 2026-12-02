import { useEffect, useRef, useState } from 'react';

const TEAM_GROUP_LABEL = { instructor: 'مدربون', admin: 'فريق إداري', management: 'إدارة' };

export default function TeamMemberForm({ form, member, roleFilters, socialPlatforms, teamGroups, submitLabel }) {
    const { data, setData, errors } = form;

    const [users, setUsers] = useState(member?.user ? [{
        id: member.user.id, name: member.user.name, email: member.user.email,
        photo_url: member.user.photo ? `/storage/${member.user.photo}` : null,
        courses_count: member.courses_count ?? 0,
    }] : []);
    const [userRoleFilter, setUserRoleFilter] = useState('staff');
    const [userSearch, setUserSearch] = useState('');
    const searchTimer = useRef(null);
    const [avatarPreviewUrl, setAvatarPreviewUrl] = useState(null);

    function loadUsers(role, search) {
        const params = new URLSearchParams();
        if (role) params.set('role', role);
        if (search) params.set('search', search);
        fetch(`${route('admin.team-members.users-picker')}?${params.toString()}`, {
            headers: { Accept: 'application/json', 'X-Requested-With': 'XMLHttpRequest' },
        })
            .then((r) => r.json())
            .then((result) => setUsers(result.users || []));
    }

    useEffect(() => {
        if (data.source_type === 'user') loadUsers(userRoleFilter, userSearch);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [data.source_type]);

    function handleRoleFilterChange(value) {
        setUserRoleFilter(value);
        loadUsers(value, userSearch);
    }

    function handleUserSearchChange(value) {
        setUserSearch(value);
        clearTimeout(searchTimer.current);
        searchTimer.current = setTimeout(() => loadUsers(userRoleFilter, value), 300);
    }

    function handleSourceTypeChange(value) {
        setData((prev) => ({
            ...prev,
            source_type: value,
            avatar_type: value !== 'user' && prev.avatar_type === 'user' ? 'icon' : prev.avatar_type,
        }));
    }

    function handleUserSelect(userId) {
        const user = users.find((u) => String(u.id) === String(userId));
        setData((prev) => ({
            ...prev,
            user_id: userId,
            courses_count: prev.courses_count === '' || prev.courses_count === null ? (user?.courses_count ?? '') : prev.courses_count,
        }));
    }

    function handleAvatarFile(file) {
        setData('avatar_file', file);
    }

    function toggleSocialLink(index, key, value) {
        const links = [...data.social_links];
        links[index] = { ...links[index], [key]: value };
        setData('social_links', links);
    }

    function addSocialLink() {
        setData('social_links', [...data.social_links, { platform: '', url: '' }]);
    }

    function removeSocialLink(index) {
        if (data.social_links.length <= 1) {
            setData('social_links', [{ platform: '', url: '' }]);
            return;
        }
        setData('social_links', data.social_links.filter((_, i) => i !== index));
    }

    // Live avatar preview: file > selected user's photo > icon glyph.
    useEffect(() => {
        if (data.avatar_type === 'upload' && data.avatar_file instanceof File) {
            const url = URL.createObjectURL(data.avatar_file);
            setAvatarPreviewUrl(url);
            return () => URL.revokeObjectURL(url);
        }
        if (data.avatar_type === 'user') {
            const user = users.find((u) => String(u.id) === String(data.user_id));
            setAvatarPreviewUrl(user?.photo_url || null);
            return;
        }
        if (data.avatar_type === 'upload' && member?.avatar_url) {
            setAvatarPreviewUrl(member.avatar_url);
            return;
        }
        setAvatarPreviewUrl(null);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [data.avatar_type, data.avatar_file, data.user_id, users]);

    const selectedUser = users.find((u) => String(u.id) === String(data.user_id));

    return (
        <div className="row g-4">
            <div className="col-lg-4 order-lg-2">
                <div className="card custom-card form-card mb-4">
                    <div className="card-header">
                        <h6 className="mb-0 fw-semibold fs-15"><i className="ri-settings-3-line me-1 text-primary"></i> الإعدادات</h6>
                    </div>
                    <div className="card-body">
                        <div className="mb-3">
                            <label className="form-label fw-semibold">مجموعة العضو</label>
                            <select className={`form-select form-input-enhanced ${errors.team_group ? 'is-invalid' : ''}`} value={data.team_group} onChange={(e) => setData('team_group', e.target.value)} required>
                                {teamGroups.map((g) => <option value={g} key={g}>{TEAM_GROUP_LABEL[g] || g}</option>)}
                            </select>
                            {errors.team_group && <div className="invalid-feedback">{errors.team_group}</div>}
                        </div>
                        <div className="mb-3">
                            <label className="form-label fw-semibold">الترتيب</label>
                            <input type="number" className="form-control form-input-enhanced" min={0} value={data.sort_order} onChange={(e) => setData('sort_order', e.target.value)} />
                        </div>
                        <div className="mb-3">
                            <label className="form-label fw-semibold">لون البطاقة</label>
                            <input type="color" className={`form-control form-control-color form-input-enhanced w-100 ${errors.accent_color ? 'is-invalid' : ''}`} value={data.accent_color} onChange={(e) => setData('accent_color', e.target.value)} />
                            {errors.accent_color && <div className="invalid-feedback">{errors.accent_color}</div>}
                        </div>
                        <div className="account-switch-panel mb-3">
                            <div className="form-check form-switch mb-2">
                                <input className="form-check-input" type="checkbox" id="showOnHome" checked={data.show_on_home} onChange={(e) => setData('show_on_home', e.target.checked)} />
                                <label className="form-check-label fw-semibold" htmlFor="showOnHome">عرض في الصفحة الرئيسية</label>
                            </div>
                            <div className="form-check form-switch mb-2">
                                <input className="form-check-input" type="checkbox" id="showOnPage" checked={data.show_on_page} onChange={(e) => setData('show_on_page', e.target.checked)} />
                                <label className="form-check-label fw-semibold" htmlFor="showOnPage">عرض في صفحة من نحن</label>
                            </div>
                            <div className="form-check form-switch mb-0">
                                <input className="form-check-input" type="checkbox" id="memberPublished" checked={data.is_published} onChange={(e) => setData('is_published', e.target.checked)} />
                                <label className="form-check-label fw-semibold" htmlFor="memberPublished">عضو منشور</label>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="card custom-card form-card mb-4">
                    <div className="card-header">
                        <h6 className="mb-0 fw-semibold fs-15"><i className="ri-image-line me-1 text-primary"></i> معاينة الصورة</h6>
                    </div>
                    <div className="card-body text-center">
                        <div className="team-admin-avatar-preview mb-2">
                            {avatarPreviewUrl ? (
                                <img src={avatarPreviewUrl} alt="" />
                            ) : data.avatar_type === 'icon' ? (
                                <span className="team-admin-avatar-icon"><i className={data.avatar_icon || 'fas fa-user'}></i></span>
                            ) : (
                                <span className="team-admin-avatar-icon"><i className="fas fa-image"></i></span>
                            )}
                        </div>
                        <p className="text-muted fs-12 mb-0">تتغير المعاينة حسب نوع الصورة المختار</p>
                    </div>
                </div>
            </div>

            <div className="col-lg-8 order-lg-1">
                <div className="card custom-card form-card mb-4">
                    <div className="card-header">
                        <h6 className="mb-0 fw-semibold fs-15"><i className="ri-user-search-line me-1 text-primary"></i> مصدر العضو</h6>
                    </div>
                    <div className="card-body">
                        <div className="role-check-grid mb-3">
                            <label className="role-check-chip">
                                <input type="radio" name="source_type" checked={data.source_type === 'manual'} onChange={() => handleSourceTypeChange('manual')} />
                                <span><i className="ri-edit-line"></i> إدخال يدوي</span>
                            </label>
                            <label className="role-check-chip">
                                <input type="radio" name="source_type" checked={data.source_type === 'user'} onChange={() => handleSourceTypeChange('user')} />
                                <span><i className="ri-link"></i> مستخدم من النظام</span>
                            </label>
                        </div>

                        {data.source_type === 'manual' ? (
                            <div>
                                <label className="form-label fw-semibold">الاسم <span className="text-danger">*</span></label>
                                <input type="text" className={`form-control form-input-enhanced ${errors.name ? 'is-invalid' : ''}`} value={data.name || ''} onChange={(e) => setData('name', e.target.value)} placeholder="اسم العضو" />
                                {errors.name && <div className="invalid-feedback">{errors.name}</div>}
                            </div>
                        ) : (
                            <div>
                                <div className="row g-3 mb-3">
                                    <div className="col-md-4">
                                        <label className="form-label fw-semibold">فلتر المستخدمين</label>
                                        <select className="form-select form-input-enhanced" value={userRoleFilter} onChange={(e) => handleRoleFilterChange(e.target.value)}>
                                            {roleFilters.map((f) => <option value={f.value} key={f.value}>{f.label}</option>)}
                                        </select>
                                    </div>
                                    <div className="col-md-8">
                                        <label className="form-label fw-semibold">بحث مستخدم</label>
                                        <input type="text" className="form-control form-input-enhanced" placeholder="ابحث بالاسم أو البريد..." value={userSearch} onChange={(e) => handleUserSearchChange(e.target.value)} />
                                    </div>
                                </div>
                                <div className="mb-3">
                                    <label className="form-label fw-semibold">اختر المستخدم <span className="text-danger">*</span></label>
                                    <select className={`form-select form-input-enhanced ${errors.user_id ? 'is-invalid' : ''}`} value={data.user_id || ''} onChange={(e) => handleUserSelect(e.target.value)}>
                                        <option value="">— اختر مستخدماً —</option>
                                        {users.map((u) => <option value={u.id} key={u.id}>{u.name} ({u.email})</option>)}
                                    </select>
                                    {errors.user_id && <div className="invalid-feedback">{errors.user_id}</div>}
                                </div>
                                <div>
                                    <label className="form-label fw-semibold">تخصيص الاسم (اختياري)</label>
                                    <input type="text" className="form-control form-input-enhanced" value={data.name || ''} onChange={(e) => setData('name', e.target.value)} placeholder="اتركه فارغاً لاستخدام اسم المستخدم" />
                                    <p className="text-muted fs-12 mb-0 mt-1">مثال: إضافة لقب مثل «م.» قبل الاسم</p>
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                <div className="card custom-card form-card mb-4">
                    <div className="card-header">
                        <h6 className="mb-0 fw-semibold fs-15"><i className="ri-profile-line me-1 text-primary"></i> البيانات الظاهرة</h6>
                    </div>
                    <div className="card-body">
                        <div className="row g-3">
                            <div className="col-md-6">
                                <label className="form-label fw-semibold">المسمى الوظيفي <span className="text-danger">*</span></label>
                                <input type="text" className={`form-control form-input-enhanced ${errors.role_title ? 'is-invalid' : ''}`} value={data.role_title} onChange={(e) => setData('role_title', e.target.value)} placeholder="مثال: Senior Front-end Engineer" required />
                                {errors.role_title && <div className="invalid-feedback">{errors.role_title}</div>}
                            </div>
                            <div className="col-md-3">
                                <label className="form-label fw-semibold">التقييم</label>
                                <input type="number" step="0.1" min={0} max={5} className={`form-control form-input-enhanced ${errors.rating ? 'is-invalid' : ''}`} value={data.rating} onChange={(e) => setData('rating', e.target.value)} placeholder="4.9" />
                                {errors.rating && <div className="invalid-feedback">{errors.rating}</div>}
                            </div>
                            <div className="col-md-3">
                                <label className="form-label fw-semibold">عدد الكورسات</label>
                                <input type="number" min={0} className={`form-control form-input-enhanced ${errors.courses_count ? 'is-invalid' : ''}`} value={data.courses_count} onChange={(e) => setData('courses_count', e.target.value)} placeholder="تلقائي للمدرب" />
                                {errors.courses_count && <div className="invalid-feedback">{errors.courses_count}</div>}
                            </div>
                            <div className="col-12">
                                <label className="form-label fw-semibold">نبذة مختصرة</label>
                                <textarea rows={4} className={`form-control form-input-enhanced ${errors.bio ? 'is-invalid' : ''}`} value={data.bio} onChange={(e) => setData('bio', e.target.value)} placeholder="وصف قصير يظهر في بطاقة العضو" />
                                {errors.bio && <div className="invalid-feedback">{errors.bio}</div>}
                            </div>
                        </div>
                    </div>
                </div>

                <div className="card custom-card form-card mb-4">
                    <div className="card-header">
                        <h6 className="mb-0 fw-semibold fs-15"><i className="ri-image-add-line me-1 text-primary"></i> صورة العضو</h6>
                    </div>
                    <div className="card-body">
                        <div className="mb-3">
                            <label className="form-label fw-semibold">نوع الصورة</label>
                            <select className={`form-select form-input-enhanced ${errors.avatar_type ? 'is-invalid' : ''}`} value={data.avatar_type} onChange={(e) => setData('avatar_type', e.target.value)} required>
                                <option value="icon">أيقونة</option>
                                <option value="upload">رفع صورة</option>
                                <option value="user" disabled={data.source_type !== 'user'}>صورة المستخدم</option>
                            </select>
                            {errors.avatar_type && <div className="invalid-feedback">{errors.avatar_type}</div>}
                        </div>
                        {data.avatar_type === 'icon' && (
                            <div className="mb-3">
                                <label className="form-label fw-semibold">أيقونة Font Awesome</label>
                                <input type="text" dir="ltr" className={`form-control form-input-enhanced ${errors.avatar_icon ? 'is-invalid' : ''}`} value={data.avatar_icon} onChange={(e) => setData('avatar_icon', e.target.value)} placeholder="fas fa-user-tie" />
                                {errors.avatar_icon && <div className="invalid-feedback">{errors.avatar_icon}</div>}
                            </div>
                        )}
                        {data.avatar_type === 'upload' && (
                            <div>
                                <label className="form-label fw-semibold">ملف الصورة</label>
                                <input type="file" accept="image/*" className={`form-control form-input-enhanced ${errors.avatar_file ? 'is-invalid' : ''}`} onChange={(e) => handleAvatarFile(e.target.files?.[0] || null)} />
                                {errors.avatar_file && <div className="invalid-feedback">{errors.avatar_file}</div>}
                            </div>
                        )}
                    </div>
                </div>

                <div className="card custom-card form-card mb-4">
                    <div className="card-header d-flex align-items-center justify-content-between">
                        <h6 className="mb-0 fw-semibold fs-15"><i className="ri-share-line me-1 text-primary"></i> روابط التواصل</h6>
                        <button type="button" className="btn btn-light border btn-sm" onClick={addSocialLink}>
                            <i className="ri-add-line"></i> إضافة رابط
                        </button>
                    </div>
                    <div className="card-body">
                        {data.social_links.map((link, index) => (
                            <div className="row g-2 align-items-end mb-2" key={index}>
                                <div className="col-md-4">
                                    <label className="form-label fs-12 text-muted mb-1">المنصة</label>
                                    <select className="form-select form-input-enhanced" value={link.platform || ''} onChange={(e) => toggleSocialLink(index, 'platform', e.target.value)}>
                                        <option value="">—</option>
                                        {Object.entries(socialPlatforms).map(([key, p]) => <option value={key} key={key}>{p.label}</option>)}
                                    </select>
                                </div>
                                <div className="col-md-7">
                                    <label className="form-label fs-12 text-muted mb-1">الرابط</label>
                                    <input type="url" dir="ltr" className="form-control form-input-enhanced" value={link.url || ''} onChange={(e) => toggleSocialLink(index, 'url', e.target.value)} placeholder="https://" />
                                </div>
                                <div className="col-md-1">
                                    <button type="button" className="btn btn-light border w-100" title="حذف" onClick={() => removeSocialLink(index)}>
                                        <i className="ri-delete-bin-line text-danger"></i>
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            <div className="col-12">
                <div className="card custom-card form-card">
                    <div className="card-body py-3">
                        <div className="form-actions border-0 pt-0 mt-0">
                            <a href={route('admin.team-members.index')} className="btn btn-light border px-4">
                                <i className="ri-close-line me-1"></i> إلغاء
                            </a>
                            <button type="submit" className="btn btn-primary px-4 btn-wave">
                                <i className="ri-save-line me-1"></i> {submitLabel}
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            <style>{`
                .team-admin-avatar-preview { width: 96px; height: 96px; margin: 0 auto; border-radius: 50%; overflow: hidden; background: rgba(var(--primary-rgb, 13, 110, 253), 0.08); display: flex; align-items: center; justify-content: center; }
                .team-admin-avatar-preview img { width: 100%; height: 100%; object-fit: cover; }
                .team-admin-avatar-icon { font-size: 2rem; color: var(--primary, #0d6efd); }
            `}</style>
        </div>
    );
}
