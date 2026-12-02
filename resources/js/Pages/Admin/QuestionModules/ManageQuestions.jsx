import { useState } from 'react';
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

function request(url, method, body) {
    return fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json', Accept: 'application/json', 'X-CSRF-TOKEN': csrfToken() },
        body: body ? JSON.stringify(body) : undefined,
    }).then((r) => r.json());
}

export default function ManageQuestions({ questionModule, availableQuestions, course, questionTypes }) {
    const [linked, setLinked] = useState([...questionModule.questions].sort((a, b) => a.pivot.question_order - b.pivot.question_order));
    const [showImportModal, setShowImportModal] = useState(false);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [search, setSearch] = useState('');
    const [importSelected, setImportSelected] = useState([]);
    const [importing, setImporting] = useState(false);

    function reload() {
        router.reload({ only: ['questionModule', 'availableQuestions'], preserveScroll: true });
    }

    function handleReorder(newOrder) {
        setLinked(newOrder);
        request(route('question-modules.reorder-questions', questionModule.id), 'POST', { question_ids: newOrder.map((q) => q.id) })
            .then((data) => showToast(data.message, data.success ? 'success' : 'error'))
            .catch(() => showToast('حدث خطأ أثناء إعادة الترتيب', 'error'));
    }

    function updateGrade(question, grade) {
        setLinked((prev) => prev.map((q) => (q.id === question.id ? { ...q, pivot: { ...q.pivot, question_grade: grade } } : q)));
        request(route('question-modules.update-question-settings', [questionModule.id, question.id]), 'PUT', { question_grade: grade })
            .then((data) => showToast(data.message, data.success ? 'success' : 'error'))
            .catch(() => showToast('حدث خطأ أثناء تحديث الدرجة', 'error'));
    }

    function removeQuestion(question) {
        confirmAction({
            title: 'حذف السؤال',
            message: 'سيتم إزالة السؤال من هذه الوحدة فقط ولن يتم حذفه من بنك الأسئلة.',
            subject: question.question_text.replace(/<[^>]*>/g, '').slice(0, 60),
            variant: 'danger',
            confirmText: 'نعم، احذف',
            onConfirm: () => new Promise((resolve) => {
                request(route('question-modules.remove-question', [questionModule.id, question.id]), 'DELETE')
                    .then((data) => {
                        showToast(data.message, data.success ? 'success' : 'error');
                        if (data.success) { setLinked((prev) => prev.filter((q) => q.id !== question.id)); reload(); }
                    })
                    .catch(() => showToast('حدث خطأ أثناء الحذف', 'error'))
                    .finally(resolve);
            }),
        });
    }

    const filteredAvailable = availableQuestions.filter((q) => {
        if (!search) return true;
        return q.question_text.replace(/<[^>]*>/g, '').toLowerCase().includes(search.toLowerCase());
    });

    function toggleImportSelected(q, checked) {
        setImportSelected((prev) => (checked ? [...prev, q] : prev.filter((x) => x.id !== q.id)));
    }

    async function importSelectedQuestions() {
        if (importSelected.length === 0) return;
        setImporting(true);
        let imported = 0;
        for (const q of importSelected) {
            const data = await request(route('question-modules.add-question', questionModule.id), 'POST', { question_id: q.id, question_grade: q.default_grade });
            if (data.success) imported++;
        }
        setImporting(false);
        setImportSelected([]);
        setShowImportModal(false);
        showToast(imported > 0 ? `تم استيراد ${imported} سؤال بنجاح` : 'فشل الاستيراد', imported > 0 ? 'success' : 'error');
        if (imported > 0) reload();
    }

    return (
        <AdminLayout>
            <Head title={`إدارة الأسئلة — ${questionModule.title}`} />
            <div className="main-content app-content">
                <div className="container-fluid">
                    <Alerts />
                    <PageHeader
                        breadcrumbs={[
                            { label: 'لوحة التحكم', url: route('admin.dashboard'), inertia: true },
                            { label: 'الاختبارات والأسئلة' },
                            { label: 'وحدات الأسئلة', url: route('question-modules.index'), inertia: true },
                            { label: questionModule.title, url: route('question-modules.show', questionModule.id), inertia: true },
                            { label: 'إدارة الأسئلة' },
                        ]}
                        title={questionModule.title}
                        subtitle={`${linked.length} سؤال مرتبط${course ? ' — ' + course.title : ''}`}
                        actions={(
                            <Link href={route('question-modules.show', questionModule.id)} className="btn btn-light border btn-wave">
                                <i className="ri-eye-line me-1"></i> عرض الوحدة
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
                                <button type="button" className="btn btn-success-light btn-sm" onClick={() => setShowCreateModal(true)}>
                                    <i className="ri-add-line me-1"></i> سؤال جديد
                                </button>
                                <Link href={route('question-modules.import-questions', questionModule.id)} className="btn btn-primary btn-sm">
                                    <i className="ri-download-2-line me-1"></i> استيراد (صفحة كاملة)
                                </Link>
                                <button type="button" className="btn btn-light border btn-sm" onClick={() => setShowImportModal(true)}>
                                    <i className="ri-flashlight-line me-1"></i> استيراد سريع
                                </button>
                            </div>
                        </div>
                        <div className="card-body p-0">
                            {linked.length === 0 ? (
                                <div className="empty-state py-5">
                                    <div className="empty-state-icon"><i className="ri-questionnaire-line"></i></div>
                                    <p className="text-muted mb-3">لا توجد أسئلة مرتبطة بهذه الوحدة بعد</p>
                                    <button type="button" className="btn btn-primary btn-sm" onClick={() => setShowImportModal(true)}>
                                        <i className="ri-download-2-line me-1"></i> استيراد سؤال من بنك الأسئلة
                                    </button>
                                </div>
                            ) : (
                                <div className="table-responsive">
                                    <table className="table data-table mb-0">
                                        <thead>
                                            <tr>
                                                <th style={{ width: 40 }}></th>
                                                <th>السؤال</th>
                                                <th style={{ minWidth: 140 }}>النوع</th>
                                                <th style={{ width: 110 }}>الدرجة</th>
                                                <th style={{ width: 90 }}>الإجراءات</th>
                                            </tr>
                                        </thead>
                                        <SortableList items={linked} getId={(q) => q.id} onReorder={handleReorder} as="tbody">
                                            {linked.map((question) => (
                                                <SortableRow key={question.id} id={question.id} as="tr">
                                                    {({ handleProps }) => (
                                                        <>
                                                            <td><span className="curriculum-drag-handle text-muted" {...handleProps}><i className="ri-drag-move-2-line"></i></span></td>
                                                            <td>
                                                                <a href={route('question-bank.show', question.id)} target="_blank" rel="noopener" className="fw-semibold text-truncate d-block" style={{ maxWidth: 420 }}>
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
                                <h6 className="modal-title">استيراد سريع من بنك الأسئلة</h6>
                                <button type="button" className="btn-close" onClick={() => setShowImportModal(false)}></button>
                            </div>
                            <div className="modal-body">
                                <input type="text" className="form-control mb-3" placeholder="ابحث في الأسئلة..." value={search} onChange={(e) => setSearch(e.target.value)} />
                                <div className="table-responsive" style={{ maxHeight: 480, overflowY: 'auto' }}>
                                    <table className="table table-hover">
                                        <thead className="sticky-top bg-light">
                                            <tr>
                                                <th style={{ width: 40 }}>
                                                    <input type="checkbox" checked={importSelected.length === filteredAvailable.length && filteredAvailable.length > 0} onChange={(e) => setImportSelected(e.target.checked ? filteredAvailable : [])} />
                                                </th>
                                                <th>السؤال</th>
                                                <th>النوع</th>
                                                <th style={{ width: 100 }}>الدرجة</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {filteredAvailable.length === 0 && <tr><td colSpan={4} className="text-center text-muted py-4">لا توجد أسئلة متاحة</td></tr>}
                                            {filteredAvailable.map((q) => (
                                                <tr key={q.id}>
                                                    <td><input type="checkbox" checked={importSelected.some((s) => s.id === q.id)} onChange={(e) => toggleImportSelected(q, e.target.checked)} /></td>
                                                    <td className="text-truncate" style={{ maxWidth: 320 }}><span dangerouslySetInnerHTML={{ __html: q.question_text }} /></td>
                                                    <td><span className="badge-soft badge-soft-info">{q.question_type?.display_name}</span></td>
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
                                    {importing ? 'جارٍ الاستيراد...' : `استيراد المحدد (${importSelected.length})`}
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
                                <p className="text-muted mb-3">اختر نوع السؤال — سيتم ربطه بهذه الوحدة تلقائياً بعد الحفظ.</p>
                                <div className="row g-3">
                                    {questionTypes.map((type) => (
                                        <div className="col-md-4" key={type.id}>
                                            <a href={route('question-bank.create.type', type.name) + `?question_module_id=${questionModule.id}`} className="card custom-card text-center text-decoration-none">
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
