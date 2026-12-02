// Shared field set for Courses/Categories/Create.jsx and Edit.jsx — mirrors
// admin/courses/categories/_form.blade.php.
export default function CourseCategoryForm({ form, parentCategories, currentId, submitLabel }) {
    const { data, setData, errors } = form;

    return (
        <div className="row g-4">
            <div className="col-lg-8">
                <div className="card custom-card form-card">
                    <div className="card-header">
                        <h6 className="mb-0 fw-semibold fs-15"><i className="ri-folder-line me-1 text-primary"></i> بيانات التصنيف</h6>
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
                                rows={3} className="form-control"
                                value={data.description || ''} onChange={(e) => setData('description', e.target.value)}
                            />
                        </div>
                        <div className="row g-3">
                            <div className="col-md-4">
                                <label className="form-label">الأيقونة</label>
                                <input
                                    type="text" className="form-control" placeholder="fas fa-code"
                                    value={data.icon || ''} onChange={(e) => setData('icon', e.target.value)}
                                />
                            </div>
                            <div className="col-md-4">
                                <label className="form-label">اللون</label>
                                <input
                                    type="color" className="form-control form-control-color"
                                    value={data.color || '#059669'} onChange={(e) => setData('color', e.target.value)}
                                />
                            </div>
                            <div className="col-md-4">
                                <label className="form-label">الترتيب</label>
                                <input
                                    type="number" min={0} className="form-control"
                                    value={data.order} onChange={(e) => setData('order', e.target.value)}
                                />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <div className="col-lg-4">
                <div className="sidebar-sticky">
                    <div className="card custom-card form-card">
                        <div className="card-header">
                            <h6 className="mb-0 fw-semibold fs-15"><i className="ri-settings-3-line me-1 text-primary"></i> الإعدادات</h6>
                        </div>
                        <div className="card-body">
                            <div className="mb-3">
                                <label className="form-label">التصنيف الأب</label>
                                <select className="form-select" value={data.parent_id || ''} onChange={(e) => setData('parent_id', e.target.value)}>
                                    <option value="">— رئيسي —</option>
                                    {parentCategories.filter((p) => p.id !== currentId).map((p) => (
                                        <option value={p.id} key={p.id}>{p.name}</option>
                                    ))}
                                </select>
                            </div>
                            <div className="form-check mb-2">
                                <input
                                    className="form-check-input" type="checkbox" id="is_active"
                                    checked={!!data.is_active} onChange={(e) => setData('is_active', e.target.checked)}
                                />
                                <label className="form-check-label" htmlFor="is_active">نشط</label>
                            </div>
                            <div className="form-check mb-3">
                                <input
                                    className="form-check-input" type="checkbox" id="is_featured"
                                    checked={!!data.is_featured} onChange={(e) => setData('is_featured', e.target.checked)}
                                />
                                <label className="form-check-label" htmlFor="is_featured">مميز في الرئيسية</label>
                            </div>
                            <button type="submit" className="btn btn-primary w-100">{submitLabel}</button>
                            <a href={route('admin.courses.categories.index')} className="btn btn-light border w-100 mt-2">إلغاء</a>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
