// Shared field set for Courses/Tags/Create.jsx and Edit.jsx.
export default function CourseTagForm({ form, submitLabel }) {
    const { data, setData, errors } = form;

    return (
        <div className="row g-4">
            <div className="col-lg-8">
                <div className="card custom-card form-card">
                    <div className="card-header">
                        <h6 className="mb-0 fw-semibold fs-15"><i className="ri-price-tag-3-line me-1 text-primary"></i> بيانات التاغ</h6>
                    </div>
                    <div className="card-body">
                        <div className="mb-3">
                            <label className="form-label">الاسم *</label>
                            <input
                                type="text" className={`form-control ${errors.name ? 'is-invalid' : ''}`}
                                value={data.name} onChange={(e) => setData('name', e.target.value)}
                            />
                            {errors.name && <div className="invalid-feedback">{errors.name}</div>}
                        </div>
                        <div className="mb-3">
                            <label className="form-label">الوصف</label>
                            <textarea
                                rows={2} className="form-control"
                                value={data.description || ''} onChange={(e) => setData('description', e.target.value)}
                            />
                        </div>
                        <div className="row g-3 mb-3">
                            <div className="col-md-6">
                                <label className="form-label">اللون</label>
                                <input
                                    type="color" className="form-control form-control-color"
                                    value={data.color || '#059669'} onChange={(e) => setData('color', e.target.value)}
                                />
                            </div>
                            <div className="col-md-6">
                                <label className="form-label">الترتيب</label>
                                <input
                                    type="number" className="form-control"
                                    value={data.order} onChange={(e) => setData('order', e.target.value)}
                                />
                            </div>
                        </div>
                        <div className="form-check mb-3">
                            <input
                                className="form-check-input" type="checkbox" id="is_active"
                                checked={!!data.is_active} onChange={(e) => setData('is_active', e.target.checked)}
                            />
                            <label className="form-check-label" htmlFor="is_active">نشط</label>
                        </div>
                        <button type="submit" className="btn btn-primary">{submitLabel}</button>{' '}
                        <a href={route('admin.courses.tags.index')} className="btn btn-light border">إلغاء</a>
                    </div>
                </div>
            </div>
        </div>
    );
}
