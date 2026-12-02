const ARABIC_LETTERS = ['أ', 'ب', 'ج', 'د', 'هـ', 'و', 'ز', 'ح', 'ط', 'ي'];

// Shared editor for multiple_choice_single and multiple_choice_multiple.
export default function MultipleChoiceFields({ multiple, data, setData }) {
    const options = data.options || [];

    function updateOption(index, patch) {
        const next = options.map((o, i) => (i === index ? { ...o, ...patch } : o));
        setData('options', next);
    }

    function addOption() {
        setData('options', [...options, { option_text: '', feedback: '', is_correct: false }]);
    }

    function removeOption(index) {
        if (options.length <= 2) return;
        const next = options.filter((_, i) => i !== index);
        setData('options', next);
        if (!multiple && Number(data.correct_option) === index) setData('correct_option', '');
        else if (!multiple && Number(data.correct_option) > index) setData('correct_option', String(Number(data.correct_option) - 1));
    }

    return (
        <div className="card custom-card form-card mb-4">
            <div className="card-header d-flex align-items-center justify-content-between">
                <h6 className="mb-0 fw-semibold fs-15">
                    <i className="ri-checkbox-multiple-line me-1 text-primary"></i> الخيارات
                </h6>
                <div className="form-check">
                    <input className="form-check-input" type="checkbox" id="shuffle_options" checked={!!data.shuffle_options} onChange={(e) => setData('shuffle_options', e.target.checked)} />
                    <label className="form-check-label fs-13" htmlFor="shuffle_options">ترتيب الخيارات عشوائياً</label>
                </div>
            </div>
            <div className="card-body">
                {options.map((option, index) => (
                    <div className="d-flex align-items-start gap-2 mb-3" key={index}>
                        <div className="pt-2">
                            {multiple ? (
                                <input
                                    type="checkbox" className="form-check-input" checked={!!option.is_correct}
                                    onChange={(e) => updateOption(index, { is_correct: e.target.checked })}
                                    title="إجابة صحيحة"
                                />
                            ) : (
                                <input
                                    type="radio" className="form-check-input" name="correct_option" checked={String(data.correct_option) === String(index)}
                                    onChange={() => setData('correct_option', String(index))}
                                    title="الإجابة الصحيحة"
                                />
                            )}
                        </div>
                        <span className="fw-bold text-muted pt-1" style={{ minWidth: 24 }}>{ARABIC_LETTERS[index] || index + 1}</span>
                        <div className="flex-fill">
                            <input
                                type="text" className="form-control form-input-enhanced mb-1" placeholder={`نص الخيار ${index + 1}`}
                                value={option.option_text} onChange={(e) => updateOption(index, { option_text: e.target.value })}
                            />
                            <input
                                type="text" className="form-control form-control-sm" placeholder="ملاحظة توضيحية عند اختيار هذا الخيار (اختياري)"
                                value={option.feedback || ''} onChange={(e) => updateOption(index, { feedback: e.target.value })}
                            />
                        </div>
                        <button type="button" className="btn btn-sm btn-danger-light" disabled={options.length <= 2} onClick={() => removeOption(index)}>
                            <i className="ri-delete-bin-line"></i>
                        </button>
                    </div>
                ))}
                <button type="button" className="btn btn-light border btn-sm" onClick={addOption}>
                    <i className="ri-add-line me-1"></i> إضافة خيار
                </button>
                <p className="text-muted fs-12 mt-2 mb-0">
                    {multiple ? 'حدد جميع الخيارات الصحيحة عبر مربعات الاختيار.' : 'حدد الخيار الصحيح عبر الزر الدائري.'}
                </p>
            </div>
        </div>
    );
}
