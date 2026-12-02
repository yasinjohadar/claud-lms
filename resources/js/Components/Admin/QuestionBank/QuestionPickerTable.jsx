import { useMemo, useState } from 'react';

const DIFFICULTY_LABEL = { easy: 'سهل', medium: 'متوسط', hard: 'صعب', expert: 'خبير' };

// Client-side filterable question picker used by Question Pools create/edit —
// mirrors admin/pages/question-pools/{create,edit}.blade.php's question table.
export default function QuestionPickerTable({ questions, questionTypes, selected, onToggle, onSelectAllVisible }) {
    const [search, setSearch] = useState('');
    const [typeId, setTypeId] = useState('');
    const [difficulty, setDifficulty] = useState('');

    const visible = useMemo(() => questions.filter((q) => {
        const text = q.question_text.replace(/<[^>]*>/g, '').toLowerCase();
        if (search && !text.includes(search.toLowerCase())) return false;
        if (typeId && String(q.question_type_id) !== String(typeId)) return false;
        if (difficulty && q.difficulty_level !== difficulty) return false;
        return true;
    }), [questions, search, typeId, difficulty]);

    const allVisibleSelected = visible.length > 0 && visible.every((q) => selected.includes(q.id));

    return (
        <div>
            <div className="row g-2 mb-3">
                <div className="col-lg-4">
                    <input type="text" className="form-control" placeholder="ابحث في نص السؤال..." value={search} onChange={(e) => setSearch(e.target.value)} />
                </div>
                {questionTypes && (
                    <div className="col-lg-4">
                        <select className="form-select" value={typeId} onChange={(e) => setTypeId(e.target.value)}>
                            <option value="">جميع الأنواع</option>
                            {questionTypes.map((t) => <option value={t.id} key={t.id}>{t.display_name}</option>)}
                        </select>
                    </div>
                )}
                <div className="col-lg-4">
                    <select className="form-select" value={difficulty} onChange={(e) => setDifficulty(e.target.value)}>
                        <option value="">جميع مستويات الصعوبة</option>
                        <option value="easy">سهل</option>
                        <option value="medium">متوسط</option>
                        <option value="hard">صعب</option>
                        <option value="expert">خبير</option>
                    </select>
                </div>
            </div>
            <div className="text-muted fs-13 mb-2">محدّد: {selected.length}</div>
            <div className="table-responsive" style={{ maxHeight: 420, overflowY: 'auto' }}>
                <table className="table table-hover mb-0">
                    <thead className="sticky-top bg-light">
                        <tr>
                            <th style={{ width: 40 }}>
                                <input type="checkbox" checked={allVisibleSelected} onChange={(e) => onSelectAllVisible(visible.map((q) => q.id), e.target.checked)} />
                            </th>
                            <th>السؤال</th>
                            <th style={{ minWidth: 140 }}>النوع</th>
                            <th style={{ width: 90 }}>الصعوبة</th>
                            <th style={{ width: 80 }}>الدرجة</th>
                        </tr>
                    </thead>
                    <tbody>
                        {visible.length === 0 && (
                            <tr><td colSpan={5} className="text-center text-muted py-4">لا توجد أسئلة مطابقة</td></tr>
                        )}
                        {visible.map((q) => (
                            <tr key={q.id}>
                                <td><input type="checkbox" checked={selected.includes(q.id)} onChange={(e) => onToggle(q.id, e.target.checked)} /></td>
                                <td className="text-truncate" style={{ maxWidth: 340 }}><span dangerouslySetInnerHTML={{ __html: q.question_text }} /></td>
                                <td><span className="badge-soft badge-soft-info">{q.question_type?.display_name}</span></td>
                                <td><span className="badge-soft badge-soft-secondary">{DIFFICULTY_LABEL[q.difficulty_level] || q.difficulty_level}</span></td>
                                <td>{q.default_grade}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
