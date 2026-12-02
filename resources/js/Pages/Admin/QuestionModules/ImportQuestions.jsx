import { useRef, useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/Admin/AdminLayout';
import PageHeader from '../../../Components/Admin/PageHeader';
import Alerts from '../../../Components/Admin/Alerts';
import Pagination from '../../../Components/Admin/Pagination';
import { showToast } from '../../../lib/toast';

const DIFFICULTY_LABEL = { easy: 'سهل', medium: 'متوسط', hard: 'صعب', expert: 'خبير' };

function csrfToken() {
    return document.querySelector('meta[name="csrf-token"]')?.content;
}

function addQuestionRequest(moduleId, questionId, grade) {
    return fetch(route('question-modules.add-question', moduleId), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json', 'X-CSRF-TOKEN': csrfToken() },
        body: JSON.stringify({ question_id: questionId, question_grade: grade }),
    }).then((r) => r.json());
}

export default function ImportQuestions({ questionModule, availableQuestions, courses, questionTypes, programmingLanguages, course, filters }) {
    const [search, setSearch] = useState(filters.search || '');
    const [courseId, setCourseId] = useState(filters.course_id || '');
    const [typeId, setTypeId] = useState(filters.question_type_id || '');
    const [difficulty, setDifficulty] = useState(filters.difficulty || '');
    const [languageId, setLanguageId] = useState(filters.language_id || '');
    const [added, setAdded] = useState([]);
    const [adding, setAdding] = useState(null);
    const [selected, setSelected] = useState([]);
    const [bulkImporting, setBulkImporting] = useState(false);
    const debounce = useRef(null);

    function applyFilters(next) {
        router.get(route('question-modules.import-questions', questionModule.id), next, {
            preserveState: true,
            preserveScroll: true,
            replace: true,
            only: ['availableQuestions', 'filters'],
        });
    }

    function handleSearchChange(value) {
        setSearch(value);
        clearTimeout(debounce.current);
        debounce.current = setTimeout(() => applyFilters({ search: value, course_id: courseId, question_type_id: typeId, difficulty, language_id: languageId }), 400);
    }

    function handleFilterChange(setter, key, value) {
        setter(value);
        applyFilters({ search, course_id: courseId, question_type_id: typeId, difficulty, language_id: languageId, [key]: value });
    }

    function resetFilters() {
        setSearch(''); setCourseId(''); setTypeId(''); setDifficulty(''); setLanguageId('');
        router.get(route('question-modules.import-questions', questionModule.id), {}, { preserveScroll: true });
    }

    const hasActiveFilters = !!(filters.search || filters.course_id || filters.question_type_id || filters.difficulty || filters.language_id);

    function importOne(question) {
        setAdding(question.id);
        addQuestionRequest(questionModule.id, question.id, question.default_grade)
            .then((data) => {
                showToast(data.message, data.success ? 'success' : 'error');
                if (data.success) {
                    setAdded((prev) => [...prev, question.id]);
                    setSelected((prev) => prev.filter((id) => id !== question.id));
                }
            })
            .catch(() => showToast('حدث خطأ أثناء الاستيراد', 'error'))
            .finally(() => setAdding(null));
    }

    function toggleSelect(question, checked) {
        setSelected((prev) => (checked ? [...prev, question.id] : prev.filter((id) => id !== question.id)));
    }

    const selectableRows = availableQuestions.data.filter((q) => !added.includes(q.id));
    const allVisibleSelected = selectableRows.length > 0 && selectableRows.every((q) => selected.includes(q.id));

    async function importSelected() {
        const toImport = availableQuestions.data.filter((q) => selected.includes(q.id) && !added.includes(q.id));
        if (toImport.length === 0) return;
        setBulkImporting(true);
        let count = 0;
        for (const q of toImport) {
            const data = await addQuestionRequest(questionModule.id, q.id, q.default_grade);
            if (data.success) { count++; setAdded((prev) => [...prev, q.id]); }
        }
        setSelected([]);
        setBulkImporting(false);
        showToast(count > 0 ? `تم استيراد ${count} سؤال بنجاح` : 'فشل الاستيراد', count > 0 ? 'success' : 'error');
    }

    return (
        <AdminLayout>
            <Head title={`استيراد أسئلة — ${questionModule.title}`} />
            <div className="main-content app-content">
                <div className="container-fluid">
                    <Alerts />
                    <PageHeader
                        breadcrumbs={[
                            { label: 'لوحة التحكم', url: route('admin.dashboard'), inertia: true },
                            { label: 'الاختبارات والأسئلة' },
                            { label: 'وحدات الأسئلة', url: route('question-modules.index'), inertia: true },
                            { label: questionModule.title, url: route('question-modules.show', questionModule.id), inertia: true },
                            { label: 'استيراد أسئلة' },
                        ]}
                        title={`استيراد أسئلة إلى: ${questionModule.title}`}
                        subtitle={course ? `الكورس: ${course.title}` : 'اختر أسئلة من بنك الأسئلة لإضافتها إلى هذه الوحدة'}
                        actions={(
                            <Link href={route('question-modules.manage-questions', questionModule.id)} className="btn btn-light border btn-wave">
                                <i className="ri-list-check-2 me-1"></i> إدارة الأسئلة
                            </Link>
                        )}
                    />

                    <div className="filter-panel">
                        <div className="filter-panel__title">تصفية بنك الأسئلة</div>
                        <div className="filter-panel__subtitle">ابحث بنص السؤال أو فلتر حسب الكورس والنوع والصعوبة واللغة</div>
                        <div className="row g-2 g-md-3 align-items-end">
                            <div className="col-lg-4">
                                <label className="form-label fs-12 text-muted mb-1">بحث</label>
                                <div className="search-input-wrap">
                                    <i className="ri-search-line"></i>
                                    <input type="text" className="form-control" placeholder="ابحث في نص السؤال..." value={search} onChange={(e) => handleSearchChange(e.target.value)} autoComplete="off" />
                                </div>
                            </div>
                            <div className="col-lg-2">
                                <label className="form-label fs-12 text-muted mb-1">الكورس</label>
                                <select className="form-select" value={courseId} onChange={(e) => handleFilterChange(setCourseId, 'course_id', e.target.value)}>
                                    <option value="">الكل</option>
                                    {courses.map((c) => <option value={c.id} key={c.id}>{c.title}</option>)}
                                </select>
                            </div>
                            <div className="col-lg-2">
                                <label className="form-label fs-12 text-muted mb-1">النوع</label>
                                <select className="form-select" value={typeId} onChange={(e) => handleFilterChange(setTypeId, 'question_type_id', e.target.value)}>
                                    <option value="">الكل</option>
                                    {questionTypes.map((t) => <option value={t.id} key={t.id}>{t.display_name}</option>)}
                                </select>
                            </div>
                            <div className="col-lg-2">
                                <label className="form-label fs-12 text-muted mb-1">الصعوبة</label>
                                <select className="form-select" value={difficulty} onChange={(e) => handleFilterChange(setDifficulty, 'difficulty', e.target.value)}>
                                    <option value="">الكل</option>
                                    <option value="easy">سهل</option>
                                    <option value="medium">متوسط</option>
                                    <option value="hard">صعب</option>
                                    <option value="expert">خبير</option>
                                </select>
                            </div>
                            <div className="col-lg-2">
                                <label className="form-label fs-12 text-muted mb-1">لغة البرمجة</label>
                                <select className="form-select" value={languageId} onChange={(e) => handleFilterChange(setLanguageId, 'language_id', e.target.value)}>
                                    <option value="">الكل</option>
                                    {programmingLanguages.map((l) => <option value={l.id} key={l.id}>{l.name}</option>)}
                                </select>
                            </div>
                        </div>
                        {hasActiveFilters && (
                            <div className="mt-2">
                                <button type="button" className="btn btn-light border btn-sm" onClick={resetFilters}>
                                    <i className="ri-refresh-line me-1"></i> إعادة تعيين الفلاتر
                                </button>
                            </div>
                        )}
                    </div>

                    <div className="card custom-card data-table-card">
                        <div className="card-header d-flex align-items-center justify-content-between flex-wrap gap-2">
                            <div className="d-flex align-items-center gap-2">
                                <span className="fw-bold fs-16">أسئلة متاحة</span>
                                <span className="table-count-badge">{availableQuestions.total}</span>
                            </div>
                            <button type="button" className="btn btn-primary btn-sm" disabled={selected.length === 0 || bulkImporting} onClick={importSelected}>
                                <i className="ri-download-2-line me-1"></i> {bulkImporting ? 'جارٍ الاستيراد...' : `استيراد المحدد (${selected.length})`}
                            </button>
                        </div>
                        <div className="card-body p-0">
                            {availableQuestions.data.length === 0 ? (
                                <div className="empty-state py-5">
                                    <div className="empty-state-icon"><i className="ri-questionnaire-line"></i></div>
                                    <h5 className="fw-bold mb-2">لا توجد أسئلة متاحة</h5>
                                    <p className="text-muted mb-0">{hasActiveFilters ? 'لا توجد نتائج مطابقة للفلاتر الحالية.' : 'لا توجد أسئلة إضافية يمكن استيرادها.'}</p>
                                </div>
                            ) : (
                                <div className="table-responsive">
                                    <table className="table data-table mb-0">
                                        <thead>
                                            <tr>
                                                <th style={{ width: 40 }}>
                                                    <input type="checkbox" checked={allVisibleSelected} onChange={(e) => setSelected(e.target.checked ? selectableRows.map((q) => q.id) : [])} />
                                                </th>
                                                <th>السؤال</th>
                                                <th style={{ minWidth: 140 }}>النوع</th>
                                                <th style={{ width: 100 }}>الصعوبة</th>
                                                <th style={{ width: 80 }}>الدرجة</th>
                                                <th style={{ minWidth: 140 }}>الكورس</th>
                                                <th style={{ width: 110 }}>الإجراءات</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {availableQuestions.data.map((q) => {
                                                const isAdded = added.includes(q.id);
                                                return (
                                                    <tr key={q.id} className={isAdded ? 'opacity-50' : ''}>
                                                        <td>
                                                            <input type="checkbox" disabled={isAdded} checked={selected.includes(q.id)} onChange={(e) => toggleSelect(q, e.target.checked)} />
                                                        </td>
                                                        <td className="text-truncate" style={{ maxWidth: 340 }}>
                                                            <span dangerouslySetInnerHTML={{ __html: q.question_text }} />
                                                        </td>
                                                        <td><span className="badge-soft badge-soft-info">{q.question_type?.display_name}</span></td>
                                                        <td><span className="badge-soft badge-soft-secondary">{DIFFICULTY_LABEL[q.difficulty_level] || q.difficulty_level}</span></td>
                                                        <td>{q.default_grade}</td>
                                                        <td>{q.course?.title ? <span className="fs-12 text-muted">{q.course.title}</span> : <span className="fs-12 text-muted">عام</span>}</td>
                                                        <td>
                                                            {isAdded ? (
                                                                <span className="badge-soft badge-soft-success"><i className="ri-check-line me-1"></i>تمت الإضافة</span>
                                                            ) : (
                                                                <button type="button" className="btn btn-success-light btn-sm" disabled={adding === q.id} onClick={() => importOne(q)}>
                                                                    {adding === q.id ? '...' : <><i className="ri-add-line me-1"></i>إضافة</>}
                                                                </button>
                                                            )}
                                                        </td>
                                                    </tr>
                                                );
                                            })}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                            {availableQuestions.last_page > 1 && (
                                <div className="card-footer border-top bg-transparent py-3">
                                    <Pagination meta={availableQuestions} only={['availableQuestions', 'filters']} />
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
}
