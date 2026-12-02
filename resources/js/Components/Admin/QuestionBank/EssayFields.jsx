export default function EssayFields({ data, setData }) {
    return (
        <div className="card custom-card form-card mb-4">
            <div className="card-header">
                <h6 className="mb-0 fw-semibold fs-15"><i className="ri-file-text-line me-1 text-primary"></i> إعدادات المقال</h6>
            </div>
            <div className="card-body">
                <div className="row g-3 mb-3">
                    <div className="col-md-6">
                        <label className="form-label fw-semibold">الحد الأدنى للكلمات</label>
                        <input type="number" min={0} className="form-control form-input-enhanced" value={data.min_words} onChange={(e) => setData('min_words', e.target.value)} />
                    </div>
                    <div className="col-md-6">
                        <label className="form-label fw-semibold">الحد الأقصى للكلمات</label>
                        <input type="number" min={0} className="form-control form-input-enhanced" value={data.max_words} onChange={(e) => setData('max_words', e.target.value)} />
                    </div>
                </div>
                <div className="form-check mb-3">
                    <input className="form-check-input" type="checkbox" id="allow_attachments" checked={!!data.allow_attachments} onChange={(e) => setData('allow_attachments', e.target.checked)} />
                    <label className="form-check-label" htmlFor="allow_attachments">السماح بإرفاق ملفات</label>
                </div>
                <div className="mb-3">
                    <label className="form-label fw-semibold">إجابة نموذجية (للمعلم فقط)</label>
                    <textarea rows={4} className="form-control form-input-enhanced" value={data.model_answer || ''} onChange={(e) => setData('model_answer', e.target.value)} />
                </div>
                <div className="mb-0">
                    <label className="form-label fw-semibold">معايير التقييم</label>
                    <textarea rows={3} className="form-control form-input-enhanced" value={data.grading_criteria || ''} onChange={(e) => setData('grading_criteria', e.target.value)} />
                </div>
                <div className="alert alert-warning fs-13 mt-3 mb-0">
                    <i className="ri-user-settings-line me-1"></i> هذا النوع يتطلب تصحيحاً يدوياً من قِبل المعلم.
                </div>
            </div>
        </div>
    );
}
