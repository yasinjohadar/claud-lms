// Shared field set for Blog/Tags/Create.jsx and Edit.jsx.
export default function BlogTagForm({ form, submitLabel }) {
    const { data, setData, errors } = form;

    return (
        <div className="row g-4">
            <div className="col-lg-8">
                <div className="card custom-card form-card mb-4">
                    <div className="card-header">
                        <h6 className="mb-0 fw-semibold fs-15"><i className="ri-price-tag-3-line me-1 text-primary"></i> معلومات الوسم</h6>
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
                                rows={2} className="form-control form-input-enhanced"
                                value={data.description || ''} onChange={(e) => setData('description', e.target.value)}
                            />
                        </div>
                        <div className="mb-0">
                            <label className="form-label fw-semibold">اللون</label>
                            <div className="color-input-wrap">
                                <input type="color" value={data.color || '#6366f1'} onChange={(e) => setData('color', e.target.value)} />
                                <input type="text" className="form-control form-input-enhanced" value={data.color || '#6366f1'} readOnly />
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
                        <div className="mb-0">
                            <label className="form-label fw-semibold">وصف SEO</label>
                            <textarea rows={2} className="form-control form-input-enhanced" value={data.meta_description || ''} onChange={(e) => setData('meta_description', e.target.value)} />
                        </div>
                    </div>
                </div>
            </div>

            <div className="col-lg-4">
                <div className="card custom-card form-card sidebar-submit-card">
                    <div className="card-body">
                        <button type="submit" className="btn btn-primary w-100 mb-2">
                            <i className="ri-save-line me-2"></i> {submitLabel}
                        </button>
                        <a href={route('admin.blog.tags.index')} className="btn btn-light border w-100">
                            <i className="ri-close-line me-2"></i> إلغاء
                        </a>
                    </div>
                </div>
            </div>
        </div>
    );
}
