export default function MatchingFields({ data, setData }) {
    const pairs = data.matching_pairs || [];

    function updatePair(index, patch) {
        setData('matching_pairs', pairs.map((p, i) => (i === index ? { ...p, ...patch } : p)));
    }

    function addPair() {
        setData('matching_pairs', [...pairs, { question: '', answer: '' }]);
    }

    function removePair(index) {
        if (pairs.length <= 2) return;
        setData('matching_pairs', pairs.filter((_, i) => i !== index));
    }

    return (
        <div className="card custom-card form-card mb-4">
            <div className="card-header d-flex align-items-center justify-content-between">
                <h6 className="mb-0 fw-semibold fs-15"><i className="ri-links-line me-1 text-primary"></i> أزواج المطابقة</h6>
                <div className="form-check">
                    <input className="form-check-input" type="checkbox" id="shuffle_options" checked={!!data.shuffle_options} onChange={(e) => setData('shuffle_options', e.target.checked)} />
                    <label className="form-check-label fs-13" htmlFor="shuffle_options">ترتيب عشوائي</label>
                </div>
            </div>
            <div className="card-body">
                {pairs.map((pair, index) => (
                    <div className="row g-2 mb-2" key={index}>
                        <div className="col-5">
                            <input type="text" className="form-control form-input-enhanced" placeholder={`العنصر ${index + 1}`} value={pair.question} onChange={(e) => updatePair(index, { question: e.target.value })} />
                        </div>
                        <div className="col-1 d-flex align-items-center justify-content-center">
                            <i className="ri-arrow-left-line text-muted"></i>
                        </div>
                        <div className="col-5">
                            <input type="text" className="form-control form-input-enhanced" placeholder={`المطابق ${index + 1}`} value={pair.answer} onChange={(e) => updatePair(index, { answer: e.target.value })} />
                        </div>
                        <div className="col-1">
                            <button type="button" className="btn btn-sm btn-danger-light w-100" disabled={pairs.length <= 2} onClick={() => removePair(index)}>
                                <i className="ri-delete-bin-line"></i>
                            </button>
                        </div>
                    </div>
                ))}
                <button type="button" className="btn btn-light border btn-sm mt-2" onClick={addPair}>
                    <i className="ri-add-line me-1"></i> إضافة زوج
                </button>
            </div>
        </div>
    );
}
