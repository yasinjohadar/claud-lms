// Shared field set for Blog/Categories/Create.jsx and Edit.jsx — mirrors
// admin/blog/categories/{create,edit}.blade.php exactly.
export default function BlogCategoryForm({ form, parentCategories, currentId, submitLabel }) {
    const { data, setData, errors } = form;

    return (
        <div className="row g-4">
            <div className="col-lg-8">
                <div className="card custom-card form-card mb-4">
                    <div className="card-header">
                        <h6 className="mb-0 fw-semibold fs-15"><i className="ri-folder-line me-1 text-primary"></i> معلومات التصنيف</h6>
                    </div>
                    <div className="card-body">
                        <div className="mb-3">
                            <label className="form-label fw-semibold">الاسم <span className="text-danger">*</span></label>
                            <input
                                type="text" className={`form-control form-input-enhanced ${errors.name ? 'is-invalid' : ''}`}
                                value={data.name} onChange={(e) => setData('name', e.target.value)} placeholder="مثال: تطوير الويب"
                            />
                            {errors.name && <div className="invalid-feedback">{errors.name}</div>}
                        </div>

                        <div className="mb-3">
                            <label className="form-label fw-semibold">الوصف</label>
                            <textarea
                                rows={3} className="form-control form-input-enhanced" placeholder="وصف مختصر للتصنيف"
                                value={data.description || ''} onChange={(e) => setData('description', e.target.value)}
                            />
                        </div>

                        <div className="row g-3 mb-3">
                            <div className="col-md-6">
                                <label className="form-label fw-semibold">الأيقونة</label>
                                <div className="d-flex align-items-center gap-2">
                                    <span className="icon-preview-box" style={{ background: data.color || '#6366f1' }}>
                                        <i className={data.icon?.trim() || 'ri-folder-line'}></i>
                                    </span>
                                    <input
                                        type="text" className="form-control form-input-enhanced" dir="ltr" placeholder="ri-folder-line"
                                        value={data.icon || ''} onChange={(e) => setData('icon', e.target.value)}
                                    />
                                </div>
                                <small className="text-muted fs-12">Remix Icon أو Font Awesome</small>
                            </div>
                            <div className="col-md-6">
                                <label className="form-label fw-semibold">اللون</label>
                                <div className="color-input-wrap">
                                    <input type="color" value={data.color || '#6366f1'} onChange={(e) => setData('color', e.target.value)} />
                                    <input type="text" className="form-control form-input-enhanced" value={data.color || '#6366f1'} readOnly />
                                </div>
                            </div>
                        </div>

                        <div className="row g-3">
                            <div className="col-md-8">
                                <label className="form-label fw-semibold">التصنيف الأب</label>
                                <select className="form-select form-input-enhanced" value={data.parent_id || ''} onChange={(e) => setData('parent_id', e.target.value)}>
                                    <option value="">بدون (تصنيف رئيسي)</option>
                                    {parentCategories.filter((p) => p.id !== currentId).map((p) => (
                                        <option value={p.id} key={p.id}>{p.name}</option>
                                    ))}
                                </select>
                            </div>
                            <div className="col-md-4">
                                <label className="form-label fw-semibold">الترتيب</label>
                                <input
                                    type="number" min={0} className="form-control form-input-enhanced"
                                    value={data.order} onChange={(e) => setData('order', e.target.value)}
                                />
                            </div>
                        </div>
                    </div>
                </div>

                <div className="card custom-card form-card">
                    <div className="card-header">
                        <h6 className="mb-0 fw-semibold fs-15"><i className="ri-search-line me-1 text-primary"></i> إعدادات SEO</h6>
                    </div>
                    <div className="card-body">
                        <div className="mb-3">
                            <label className="form-label fw-semibold">عنوان SEO</label>
                            <input type="text" className="form-control form-input-enhanced" value={data.meta_title || ''} onChange={(e) => setData('meta_title', e.target.value)} />
                        </div>
                        <div className="mb-3">
                            <label className="form-label fw-semibold">وصف SEO</label>
                            <textarea rows={2} className="form-control form-input-enhanced" value={data.meta_description || ''} onChange={(e) => setData('meta_description', e.target.value)} />
                        </div>
                        <div className="mb-0">
                            <label className="form-label fw-semibold">الكلمات المفتاحية</label>
                            <input
                                type="text" className="form-control form-input-enhanced" placeholder="افصل الكلمات بفاصلة"
                                value={data.meta_keywords || ''} onChange={(e) => setData('meta_keywords', e.target.value)}
                            />
                        </div>
                    </div>
                </div>
            </div>

            <div className="col-lg-4">
                <div className="sidebar-sticky">
                    <div className="card custom-card form-card mb-4">
                        <div className="card-header">
                            <h6 className="mb-0 fw-semibold fs-15"><i className="ri-settings-3-line me-1 text-primary"></i> الإعدادات</h6>
                        </div>
                        <div className="card-body">
                            <div className="form-check">
                                <input
                                    className="form-check-input" type="checkbox" id="is_active"
                                    checked={!!data.is_active} onChange={(e) => setData('is_active', e.target.checked)}
                                />
                                <label className="form-check-label fw-medium" htmlFor="is_active">تصنيف نشط</label>
                            </div>
                        </div>
                    </div>

                    <div className="card custom-card form-card sidebar-submit-card">
                        <div className="card-body">
                            <button type="submit" className="btn btn-primary w-100 mb-2">
                                <i className="ri-save-line me-2"></i> {submitLabel}
                            </button>
                            <a href={route('admin.blog.categories.index')} className="btn btn-light border w-100">
                                <i className="ri-close-line me-2"></i> إلغاء
                            </a>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
