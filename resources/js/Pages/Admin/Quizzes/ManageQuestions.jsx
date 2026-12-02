import { useMemo, useRef, useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/Admin/AdminLayout';
import PageHeader from '../../../Components/Admin/PageHeader';
import Alerts from '../../../Components/Admin/Alerts';
import { SortableList, SortableRow } from '../../../Components/Admin/Curriculum/SortableList';
import { showToast } from '../../../lib/toast';
import { confirmAction } from '../../../lib/confirm';

function csrfToken() {
    return document.querySelector('meta[name="csrf-token"]')?.content;
}

function postJson(url, body) {
    return fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json', 'X-CSRF-TOKEN': csrfToken() },
        body: JSON.stringify(body || {}),
    }).then((r) => r.json());
}

function deleteJson(url) {
    return fetch(url, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json', 'X-CSRF-TOKEN': csrfToken() },
    }).then((r) => r.json());
}

export default function ManageQuestions({ quiz, availableQuestions, questionTypes, courses, bankLessonNames }) {
    const initialLinked = useMemo(
        () => [...quiz.questions].sort((a, b) => a.pivot.question_order - b.pivot.question_order),
        [quiz.questions]
    );
    const [linked, setLinked] = useState(initialLinked);
    const [selectedIds, setSelectedIds] = useState([]);
    const [showImportModal, setShowImportModal] = useState(false);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [importSearch, setImportSearch] = useState('');
    const [importType, setImportType] = useState('');
    const [importCourse, setImportCourse] = useState('');
    const [importLesson, setImportLesson] = useState('');
    const [importSelected, setImportSelected] = useState([]);
    const [importing, setImporting] = useState(false);
    const busyRef = useRef(false);

    function reload() {
        router.reload({ only: ['quiz', 'availableQuestions'], preserveScroll: true });
    }

    function handleReorder(newOrder) {
        setLinked(newOrder);
        postJson(route('quizzes.reorder-questions', quiz.id), { question_ids: newOrder.map((q) => q.id) })
            .then((data) => { if (data.success) showToast(data.message, 'success'); })
            .catch(() => showToast('حدث خطأ أثناء إعادة الترتيب', 'error'));
    }

    function updateGrade(question, grade) {
        setLinked((prev) => prev.map((q) => (q.id === question.id ? { ...q, pivot: { ...q.pivot, question_grade: grade } } : q)));
        postJson(route('quizzes.add-question', quiz.id), { question_id: question.id, question_grade: grade, update_existing: true })
            .then((data) => showToast(data.message || 'تم تحديث الدرجة', data.success ? 'success' : 'error'))
            .catch(() => showToast('حدث خطأ أثناء تحديث الدرجة', 'error'));
    }

    function updateRequired(question, isRequired) {
        setLinked((prev) => prev.map((q) => (q.id === question.id ? { ...q, pivot: { ...q.pivot, is_required: isRequired } } : q)));
        postJson(route('quizzes.add-question', quiz.id), { question_id: question.id, is_required: isRequired ? 1 : 0, update_existing: true })
            .then((data) => showToast(data.message || 'تم تحديث الحالة', data.success ? 'success' : 'error'))
            .catch(() => showToast('حدث خطأ أثناء تحديث الحالة', 'error'));
    }

    function removeQuestion(question) {
        confirmAction({
            title: 'حذف السؤال',
            message: 'سيتم إزالة السؤال من هذا الاختبار فقط ولن يتم حذفه من بنك الأسئلة.',
            subject: question.question_text.replace(/<[^>]*>/g, '').slice(0, 60),
            variant: 'danger',
            confirmText: 'نعم، احذف',
            onConfirm: () => new Promise((resolve) => {
                deleteJson(route('quizzes.remove-question', [quiz.id, question.id]))
                    .then((data) => {
                        showToast(data.message, data.success ? 'success' : 'error');
                        if (data.success) { setLinked((prev) => prev.filter((q) => q.id !== question.id)); reload(); }
                    })
                    .catch(() => showToast('حدث خطأ أثناء الحذف', 'error'))
                    .finally(resolve);
            }),
        });
    }

    function removeSelected() {
        confirmAction({
            title: 'حذف الأسئلة المحددة',
            message: 'سيتم إزالة الأسئلة من هذا الاختبار فقط ولن يتم حذفها من بنك الأسئلة.',
            subject: `${selectedIds.length} سؤال محدد`,
            variant: 'danger',
            confirmText: 'نعم، احذف',
            onConfirm: () => new Promise((resolve) => {
                postJson(route('quizzes.remove-multiple-questions', quiz.id), { question_ids: selectedIds })
                    .then((data) => {
                        showToast(data.message, data.success ? 'success' : 'error');
                        if (data.success) { setLinked((prev) => prev.filter((q) => !selectedIds.includes(q.id))); setSelectedIds([]); reload(); }
                    })
                    .catch(() => showToast('حدث خطأ أثناء الحذف', 'error'))
                    .finally(resolve);
            }),
        });
    }

    function toggleSelect(id, checked) {
        setSelectedIds((prev) => (checked ? [...prev, id] : prev.filter((x) => x !== id)));
    }

    const filteredAvailable = availableQuestions.filter((q) => {
        const text = q.question_text.replace(/<[^>]*>/g, '').toLowerCase();
        const lessonLabel = (q.lesson_name || q.metadata?.lesson_name || '').toString();
        if (importSearch && !text.includes(importSearch.toLowerCase())) return false;
        if (importType && String(q.question_type_id) !== String(importType)) return false;
        if (importCourse && String(q.course_id || '') !== String(importCourse)) return false;
        if (importLesson && lessonLabel !== importLesson) return false;
        return true;
    });

    async function importSelectedQuestions() {
        if (importSelected.length === 0) {
            showToast('يرجى اختيار سؤال واحد على الأقل', 'error');
            return;
        }
        setImporting(true);
        let imported = 0, failed = 0;
        for (const q of importSelected) {
            try {
                const data = await postJson(route('quizzes.add-question', quiz.id), { question_id: q.id, question_grade: q.default_grade });
                if (data.success) imported++; else failed++;
            } catch {
                failed++;
            }
        }
        setImporting(false);
        setImportSelected([]);
        setShowImportModal(false);
        showToast(failed > 0 ? `تم استيراد ${imported} سؤال، فشل ${failed}` : `تم استيراد ${imported} سؤال بنجاح`, imported > 0 ? 'success' : 'error');
        if (imported > 0) reload();
    }

    function toggleImportSelected(question, checked) {
        setImportSelected((prev) => (checked ? [...prev, question] : prev.filter((q) => q.id !== question.id)));
    }

    return (
        <AdminLayout>
            <Head title={`إدارة الأسئلة — ${quiz.title}`} />
            <div className="main-content app-content">
                <div className="container-fluid">
                    <Alerts />
                    <PageHeader
                        breadcrumbs={[
                            { label: 'لوحة التحكم', url: route('admin.dashboard'), inertia: true },
                            { label: 'الاختبارات', url: route('quizzes.index'), inertia: true },
                            { label: quiz.title.length > 30 ? `${quiz.title.slice(0, 30)}…` : quiz.title, url: route('quizzes.show', quiz.id), inertia: true },
                            { label: 'إدارة الأسئلة' },
                        ]}
                        title={quiz.title}
                        subtitle={`${linked.length} سؤال مرتبط · الدرجة القصوى ${Number(quiz.max_score).toFixed(1)}`}
                        actions={(
                            <Link href={route('quizzes.show', quiz.id)} className="btn btn-light border btn-wave">
                                <i className="ri-eye-line me-1"></i> عرض الاختبار
                            </Link>
                        )}
                    />

                    <div className="card custom-card data-table-card">
                        <div className="card-header d-flex align-items-center justify-content-between flex-wrap gap-2">
                            <div className="d-flex align-items-center gap-2">
                                <span className="fw-bold fs-16">الأسئلة المرتبطة</span>
                                <span className="table-count-badge">{linked.length}</span>
                            </div>
                            <div className="d-flex flex-wrap gap-2">
                                {selectedIds.length > 0 && (
                                    <button type="button" className="btn btn-danger-light btn-sm" onClick={removeSelected}>
                                        <i className="ri-delete-bin-line me-1"></i> حذف المحدد ({selectedIds.length})
                                    </button>
                                )}
                                <a href={route('admin.ai.question-creation.create', { quiz_id: quiz.id })} className="btn btn-info-light btn-sm">
                                    <i className="ri-magic-line me-1"></i> إنشاء بالذكاء الاصطناعي
                                </a>
                                <button type="button" className="btn btn-success-light btn-sm" onClick={() => setShowCreateModal(true)}>
                                    <i className="ri-add-line me-1"></i> سؤال جديد
                                </button>
                                <button type="button" className="btn btn-primary btn-sm" onClick={() => setShowImportModal(true)}>
                                    <i className="ri-download-2-line me-1"></i> استيراد من بنك الأسئلة
                                </button>
                            </div>
                        </div>
                        <div className="card-body p-0">
                            {linked.length === 0 ? (
                                <div className="empty-state py-5">
                                    <div className="empty-state-icon"><i className="ri-questionnaire-line"></i></div>
                                    <p className="text-muted mb-3">لا توجد أسئلة مرتبطة بهذا الاختبار بعد</p>
                                    <button type="button" className="btn btn-primary btn-sm" onClick={() => setShowImportModal(true)}>
                                        <i className="ri-download-2-line me-1"></i> استيراد سؤال من بنك الأسئلة
                                    </button>
                                </div>
                            ) : (
                                <div className="table-responsive">
                                    <table className="table data-table mb-0">
                                        <thead>
                                            <tr>
                                                <th style={{ width: 40 }}><input type="checkbox" checked={selectedIds.length === linked.length} onChange={(e) => setSelectedIds(e.target.checked ? linked.map((q) => q.id) : [])} /></th>
                                                <th style={{ width: 40 }}></th>
                                                <th>السؤال</th>
                                                <th style={{ minWidth: 140 }}>النوع</th>
                                                <th style={{ width: 110 }}>الدرجة</th>
                                                <th style={{ width: 90 }}>مطلوب</th>
                                                <th style={{ width: 90 }}>الإجراءات</th>
                                            </tr>
                                        </thead>
                                        <SortableList items={linked} getId={(q) => q.id} onReorder={handleReorder} as="tbody">
                                            {linked.map((question) => (
                                                <SortableRow key={question.id} id={question.id} as="tr">
                                                    {({ handleProps }) => (
                                                        <>
                                                            <td><input type="checkbox" checked={selectedIds.includes(question.id)} onChange={(e) => toggleSelect(question.id, e.target.checked)} /></td>
                                                            <td><span className="curriculum-drag-handle text-muted" {...handleProps}><i className="ri-drag-move-2-line"></i></span></td>
                                                            <td>
                                                                <a href={route('question-bank.show', question.id)} target="_blank" rel="noopener" className="fw-semibold text-truncate d-block" style={{ maxWidth: 400 }}>
                                                                    <span dangerouslySetInnerHTML={{ __html: question.question_text }} />
                                                                </a>
                                                            </td>
                                                            <td><span className="badge-soft badge-soft-primary">{question.question_type?.display_name}</span></td>
                                                            <td>
                                                                <input
                                                                    type="number" step="0.5" min={0} className="form-control form-control-sm"
                                                                    defaultValue={question.pivot.question_grade ?? question.default_grade}
                                                                    onBlur={(e) => updateGrade(question, e.target.value)}
                                                                />
                                                            </td>
                                                            <td className="text-center">
                                                                <input type="checkbox" className="form-check-input" checked={!!question.pivot.is_required} onChange={(e) => updateRequired(question, e.target.checked)} />
                                                            </td>
                                                            <td>
                                                                <button type="button" className="action-btn action-btn--delete" onClick={() => removeQuestion(question)} title="حذف">
                                                                    <i className="ri-delete-bin-line"></i>
                                                                </button>
                                                            </td>
                                                        </>
                                                    )}
                                                </SortableRow>
                                            ))}
                                        </SortableList>
                                    </table>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {showImportModal && (
                <div className="modal fade show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
                    <div className="modal-dialog modal-xl">
                        <div className="modal-content">
                            <div className="modal-header">
                                <h6 className="modal-title">استيراد أسئلة من بنك الأسئلة</h6>
                                <button type="button" className="btn-close" onClick={() => setShowImportModal(false)}></button>
                            </div>
                            <div className="modal-body">
                                <div className="row g-2 mb-3">
                                    <div className="col-lg-3 col-md-6">
                                        <label className="form-label">البحث</label>
                                        <input type="text" className="form-control" value={importSearch} onChange={(e) => setImportSearch(e.target.value)} placeholder="ابحث في الأسئلة..." />
                                    </div>
                                    <div className="col-lg-3 col-md-6">
                                        <label className="form-label">نوع السؤال</label>
                                        <select className="form-select" value={importType} onChange={(e) => setImportType(e.target.value)}>
                                            <option value="">جميع الأنواع</option>
                                            {questionTypes.map((t) => <option value={t.id} key={t.id}>{t.display_name}</option>)}
                                        </select>
                                    </div>
                                    <div className="col-lg-3 col-md-6">
                                        <label className="form-label">الكورس</label>
                                        <select className="form-select" value={importCourse} onChange={(e) => setImportCourse(e.target.value)}>
                                            <option value="">جميع الكورسات</option>
                                            {courses.map((c) => <option value={c.id} key={c.id}>{c.title}</option>)}
                                        </select>
                                    </div>
                                    <div className="col-lg-3 col-md-6">
                                        <label className="form-label">الدرس</label>
                                        <select className="form-select" value={importLesson} onChange={(e) => setImportLesson(e.target.value)}>
                                            <option value="">جميع الدروس</option>
                                            {bankLessonNames.map((name) => <option value={name} key={name}>{name}</option>)}
                                        </select>
                                    </div>
                                </div>
                                <div className="table-responsive" style={{ maxHeight: 480, overflowY: 'auto' }}>
                                    <table className="table table-hover">
                                        <thead className="sticky-top bg-light">
                                            <tr>
                                                <th style={{ width: 40 }}>
                                                    <input type="checkbox" checked={importSelected.length === filteredAvailable.length && filteredAvailable.length > 0} onChange={(e) => setImportSelected(e.target.checked ? filteredAvailable : [])} />
                                                </th>
                                                <th>السؤال</th>
                                                <th>النوع</th>
                                                <th>الكورس</th>
                                                <th style={{ width: 100 }}>الدرجة</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {filteredAvailable.length === 0 && (
                                                <tr><td colSpan={5} className="text-center text-muted py-4">لا توجد أسئلة متاحة للاستيراد</td></tr>
                                            )}
                                            {filteredAvailable.map((q) => (
                                                <tr key={q.id}>
                                                    <td><input type="checkbox" checked={importSelected.some((s) => s.id === q.id)} onChange={(e) => toggleImportSelected(q, e.target.checked)} /></td>
                                                    <td className="text-truncate" style={{ maxWidth: 320 }}><span dangerouslySetInnerHTML={{ __html: q.question_text }} /></td>
                                                    <td><span className="badge-soft badge-soft-info">{q.question_type?.display_name}</span></td>
                                                    <td>{q.course?.title || 'عام'}</td>
                                                    <td>{q.default_grade}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                            <div className="modal-footer">
                                <button type="button" className="btn btn-light border" onClick={() => setShowImportModal(false)}>إلغاء</button>
                                <button type="button" className="btn btn-primary" disabled={importing} onClick={importSelectedQuestions}>
                                    <i className="ri-download-2-line me-1"></i> {importing ? 'جارٍ الاستيراد...' : `استيراد الأسئلة المحددة (${importSelected.length})`}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {showCreateModal && (
                <div className="modal fade show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
                    <div className="modal-dialog modal-xl">
                        <div className="modal-content">
                            <div className="modal-header">
                                <h6 className="modal-title">إنشاء سؤال جديد</h6>
                                <button type="button" className="btn-close" onClick={() => setShowCreateModal(false)}></button>
                            </div>
                            <div className="modal-body">
                                <p className="text-muted mb-3">اختر نوع السؤال الذي تريد إنشاءه. سيمكنك استيراده لهذا الاختبار بعد الحفظ.</p>
                                <div className="row g-3">
                                    {questionTypes.map((type) => (
                                        <div className="col-md-4" key={type.id}>
                                            <a href={route('question-bank.create.type', type.name) + `?quiz_id=${quiz.id}`} className="card custom-card text-center text-decoration-none">
                                                <div className="card-body">
                                                    <i className="ri-question-line fs-24 text-primary mb-2 d-block"></i>
                                                    <h6 className="card-title mb-0">{type.display_name}</h6>
                                                </div>
                                            </a>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </AdminLayout>
    );
}
