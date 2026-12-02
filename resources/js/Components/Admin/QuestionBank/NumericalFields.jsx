export default function NumericalFields({ isCalculated, data, setData }) {
    return (
        <div className="card custom-card form-card mb-4">
            <div className="card-header">
                <h6 className="mb-0 fw-semibold fs-15"><i className="ri-calculator-line me-1 text-primary"></i> الإجابة الرقمية</h6>
            </div>
            <div className="card-body">
                <div className="row g-3">
                    <div className="col-md-6">
                        <label className="form-label fw-semibold">الإجابة الصحيحة <span className="text-danger">*</span></label>
                        <input type="number" step="any" className="form-control form-input-enhanced" value={data.numerical_correct_answer} onChange={(e) => setData('numerical_correct_answer', e.target.value)} />
                    </div>
                    <div className="col-md-6">
                        <label className="form-label fw-semibold">هامش الخطأ المسموح</label>
                        <input type="number" step="any" min={0} className="form-control form-input-enhanced" value={data.tolerance} onChange={(e) => setData('tolerance', e.target.value)} />
                        <small className="text-muted fs-12">اترك 0 للمطابقة التامة</small>
                    </div>
                    <div className="col-md-6">
                        <label className="form-label fw-semibold">الوحدة (اختياري)</label>
                        <input type="text" className="form-control form-input-enhanced" placeholder="مثال: كغ، م، $" value={data.unit || ''} onChange={(e) => setData('unit', e.target.value)} />
                    </div>
                    <div className="col-md-6 d-flex align-items-end">
                        <div className="form-check">
                            <input className="form-check-input" type="checkbox" id="unit_required" checked={!!data.unit_required} onChange={(e) => setData('unit_required', e.target.checked)} />
                            <label className="form-check-label" htmlFor="unit_required">الوحدة مطلوبة في إجابة الطالب</label>
                        </div>
                    </div>
                    {isCalculated && (
                        <div className="col-12">
                            <label className="form-label fw-semibold">المعادلة (اختياري)</label>
                            <input type="text" dir="ltr" className="form-control form-input-enhanced" placeholder="مثال: 2 * 50" value={data.formula || ''} onChange={(e) => setData('formula', e.target.value)} />
                            <small className="text-muted fs-12">توثيقية فقط — تُستخدم للمرجعية عند مراجعة السؤال.</small>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
