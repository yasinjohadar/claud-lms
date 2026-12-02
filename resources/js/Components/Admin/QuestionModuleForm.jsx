// Shared field set for QuestionModules/Create.jsx and Edit.jsx — mirrors
// admin/pages/question-modules/{create,edit}.blade.php.
export default function QuestionModuleForm({ form, courses, submitLabel, cancelUrl }) {
    const { data, setData, errors } = form;

    return (
        <div className="row">
            <div className="col-xl-8">
                <div className="card custom-card form-card mb-4">
                    <div className="card-header">
                        <h6 className="mb-0 fw-semibold fs-15"><i className="ri-file-list-3-line me-1 text-primary"></i> معلومات وحدة الأسئلة</h6>
                    </div>
                    <div className="card-body">
                        <div className="mb-3">
                            <label className="form-label fw-semibold">العنوان <span className="text-danger">*</span></label>
                            <input type="text" className={`form-control form-input-enhanced ${errors.title ? 'is-invalid' : ''}`} value={data.title} onChange={(e) => setData('title', e.target.value)} />
                            {errors.title && <div className="invalid-feedback">{errors.title}</div>}
                        </div>
                        <div className="mb-3">
                            <label className="form-label fw-semibold">الوصف</label>
                            <textarea rows={3} className="form-control form-input-enhanced" value={data.description || ''} onChange={(e) => setData('description', e.target.value)} />
                            <small className="text-muted fs-12">وصف مختصر لوحدة الأسئلة</small>
                        </div>
                        <div className="mb-0">
                            <label className="form-label fw-semibold">التعليمات</label>
                            <textarea rows={4} className="form-control form-input-enhanced" value={data.instructions || ''} onChange={(e) => setData('instructions', e.target.value)} />
                            <small className="text-muted fs-12">تعليمات للطلاب قبل البدء في الإجابة على الأسئلة</small>
                        </div>
                        {courses && (
                            <div className="mt-3">
                                <label className="form-label fw-semibold">القسم <span className="text-danger">*</span></label>
                                <select className={`form-select form-input-enhanced ${errors.section_id ? 'is-invalid' : ''}`} value={data.section_id} onChange={(e) => setData('section_id', e.target.value)}>
                                    <option value="">اختر القسم</option>
                                    {courses.map((course) => (
                                        <optgroup label={course.title} key={course.id}>
                                            {course.sections.map((sec) => <option value={sec.id} key={sec.id}>{sec.title}</option>)}
                                        </optgroup>
                                    ))}
                                </select>
                                {errors.section_id && <div className="invalid-feedback">{errors.section_id}</div>}
                            </div>
                        )}
                    </div>
                </div>

                <div className="card custom-card form-card mb-4">
                    <div className="card-header">
                        <h6 className="mb-0 fw-semibold fs-15"><i className="ri-settings-3-line me-1 text-primary"></i> إعدادات الوحدة</h6>
                    </div>
                    <div className="card-body">
                        <div className="row g-3">
                            <div className="col-md-6">
                                <label className="form-label fw-semibold">الوقت المحدد (بالدقائق)</label>
                                <input type="number" min={0} className="form-control form-input-enhanced" value={data.time_limit} onChange={(e) => setData('time_limit', e.target.value)} />
                                <small className="text-muted fs-12">اترك 0 لعدم تحديد وقت</small>
                            </div>
                            <div className="col-md-6">
                                <label className="form-label fw-semibold">عدد المحاولات المسموح بها</label>
                                <input type="number" min={1} className="form-control form-input-enhanced" value={data.attempts_allowed} onChange={(e) => setData('attempts_allowed', e.target.value)} />
                            </div>
                            <div className="col-md-6">
                                <label className="form-label fw-semibold">نسبة النجاح (%)</label>
                                <input type="number" min={0} max={100} step="0.01" className="form-control form-input-enhanced" value={data.pass_percentage} onChange={(e) => setData('pass_percentage', e.target.value)} />
                            </div>
                            <div className="col-md-6">
                                <label className="form-label fw-semibold">ترتيب العرض</label>
                                <input type="number" min={0} className="form-control form-input-enhanced" value={data.sort_order} onChange={(e) => setData('sort_order', e.target.value)} />
                            </div>
                        </div>
                        <div className="row g-3 mt-1">
                            <div className="col-md-6">
                                <div className="form-check">
                                    <input className="form-check-input" type="checkbox" id="shuffle_questions" checked={!!data.shuffle_questions} onChange={(e) => setData('shuffle_questions', e.target.checked)} />
                                    <label className="form-check-label" htmlFor="shuffle_questions">خلط ترتيب الأسئلة</label>
                                </div>
                            </div>
                            <div className="col-md-6">
                                <div className="form-check">
                                    <input className="form-check-input" type="checkbox" id="show_results" checked={!!data.show_results} onChange={(e) => setData('show_results', e.target.checked)} />
                                    <label className="form-check-label" htmlFor="show_results">عرض النتائج للطلاب</label>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="col-xl-4">
                <div className="card custom-card form-card mb-4">
                    <div className="card-header">
                        <h6 className="mb-0 fw-semibold fs-15"><i className="ri-eye-line me-1 text-primary"></i> الحالة والنشر</h6>
                    </div>
                    <div className="card-body">
                        <div className="form-check form-switch mb-3">
                            <input className="form-check-input" type="checkbox" id="is_published" checked={!!data.is_published} onChange={(e) => setData('is_published', e.target.checked)} />
                            <label className="form-check-label" htmlFor="is_published">نشر الوحدة</label>
                        </div>
                        <div className="form-check form-switch">
                            <input className="form-check-input" type="checkbox" id="is_visible" checked={!!data.is_visible} onChange={(e) => setData('is_visible', e.target.checked)} />
                            <label className="form-check-label" htmlFor="is_visible">إظهار للطلاب</label>
                        </div>
                    </div>
                </div>

                <div className="card custom-card form-card mb-4">
                    <div className="card-header">
                        <h6 className="mb-0 fw-semibold fs-15"><i className="ri-calendar-line me-1 text-primary"></i> التوفر</h6>
                    </div>
                    <div className="card-body">
                        <div className="mb-3">
                            <label className="form-label fw-semibold">متاح من</label>
                            <input type="datetime-local" className="form-control form-input-enhanced" value={data.available_from || ''} onChange={(e) => setData('available_from', e.target.value)} />
                        </div>
                        <div className="mb-0">
                            <label className="form-label fw-semibold">متاح حتى</label>
                            <input type="datetime-local" className={`form-control form-input-enhanced ${errors.available_until ? 'is-invalid' : ''}`} value={data.available_until || ''} onChange={(e) => setData('available_until', e.target.value)} />
                            {errors.available_until && <div className="invalid-feedback">{errors.available_until}</div>}
                        </div>
                    </div>
                </div>

                <div className="card custom-card form-card">
                    <div className="card-body">
                        <button type="submit" className="btn btn-primary w-100 mb-2">
                            <i className="ri-save-line me-1"></i> {submitLabel}
                        </button>
                        <a href={cancelUrl} className="btn btn-light border w-100">إلغاء</a>
                    </div>
                </div>
            </div>
        </div>
    );
}
