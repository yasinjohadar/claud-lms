// Shared editor for short_answer and fill_blanks — both submit a flat
// `correct_answers[]` list plus a `case_sensitive` toggle.
export default function AnswerListFields({ isFillBlanks, data, setData }) {
    const answers = data.correct_answers || [''];

    function updateAnswer(index, value) {
        setData('correct_answers', answers.map((a, i) => (i === index ? value : a)));
    }

    function addAnswer() {
        setData('correct_answers', [...answers, '']);
    }

    function removeAnswer(index) {
        if (answers.length <= 1) return;
        setData('correct_answers', answers.filter((_, i) => i !== index));
    }

    return (
        <div className="card custom-card form-card mb-4">
            <div className="card-header">
                <h6 className="mb-0 fw-semibold fs-15"><i className="ri-text me-1 text-primary"></i> الإجابات المقبولة</h6>
            </div>
            <div className="card-body">
                {isFillBlanks && (
                    <div className="alert alert-info fs-13 mb-3">
                        <i className="ri-information-line me-1"></i>
                        استخدم <code>[[blank]]</code> أو <code>___</code> داخل نص السؤال لتحديد مكان كل فراغ، ثم أدخل الإجابات هنا بنفس ترتيب الفراغات.
                    </div>
                )}
                {answers.map((answer, index) => (
                    <div className="input-group mb-2" key={index}>
                        <span className="input-group-text">{index + 1}</span>
                        <input
                            type="text" className="form-control form-input-enhanced"
                            placeholder={isFillBlanks ? `إجابة الفراغ ${index + 1}` : 'إجابة مقبولة'}
                            value={answer} onChange={(e) => updateAnswer(index, e.target.value)}
                        />
                        <button type="button" className="btn btn-danger-light" disabled={answers.length <= 1} onClick={() => removeAnswer(index)}>
                            <i className="ri-delete-bin-line"></i>
                        </button>
                    </div>
                ))}
                <button type="button" className="btn btn-light border btn-sm mb-3" onClick={addAnswer}>
                    <i className="ri-add-line me-1"></i> إضافة إجابة
                </button>
                <div className="form-check">
                    <input className="form-check-input" type="checkbox" id="case_sensitive" checked={!!data.case_sensitive} onChange={(e) => setData('case_sensitive', e.target.checked)} />
                    <label className="form-check-label" htmlFor="case_sensitive">حساس لحالة الأحرف (Case Sensitive)</label>
                </div>
            </div>
        </div>
    );
}
