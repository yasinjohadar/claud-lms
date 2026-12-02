export default function TrueFalseFields({ data, setData }) {
    return (
        <div className="card custom-card form-card mb-4">
            <div className="card-header">
                <h6 className="mb-0 fw-semibold fs-15"><i className="ri-toggle-line me-1 text-primary"></i> الإجابة الصحيحة</h6>
            </div>
            <div className="card-body">
                <div className="row g-3">
                    <div className="col-md-6">
                        <label
                            className={`w-100 p-4 rounded border text-center ${'true' === data.correct_answer ? 'border-success bg-success-transparent' : ''}`}
                            style={{ cursor: 'pointer' }} onClick={() => setData('correct_answer', 'true')}
                        >
                            <i className="ri-checkbox-circle-line fs-24 text-success d-block mb-2"></i>
                            <span className="fw-bold">صح</span>
                        </label>
                    </div>
                    <div className="col-md-6">
                        <label
                            className={`w-100 p-4 rounded border text-center ${'false' === data.correct_answer ? 'border-danger bg-danger-transparent' : ''}`}
                            style={{ cursor: 'pointer' }} onClick={() => setData('correct_answer', 'false')}
                        >
                            <i className="ri-close-circle-line fs-24 text-danger d-block mb-2"></i>
                            <span className="fw-bold">خطأ</span>
                        </label>
                    </div>
                </div>
            </div>
        </div>
    );
}
