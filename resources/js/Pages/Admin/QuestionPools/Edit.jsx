import { useState } from 'react';
import { Head, Link, router, useForm } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/Admin/AdminLayout';
import PageHeader from '../../../Components/Admin/PageHeader';
import Alerts from '../../../Components/Admin/Alerts';
import QuestionPickerTable from '../../../Components/Admin/QuestionBank/QuestionPickerTable';
import { showToast } from '../../../lib/toast';
import { confirmAction } from '../../../lib/confirm';

function csrfToken() {
    return document.querySelector('meta[name="csrf-token"]')?.content;
}

function postJson(url) {
    return fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json', 'X-CSRF-TOKEN': csrfToken() }, body: JSON.stringify({}) }).then((r) => r.json());
}

export default function Edit({ pool, courses, availableQuestions }) {
    const form = useForm({ name: pool.name, course_id: pool.course_id || '', description: pool.description || '' });
    const { data, setData, errors } = form;
    const [addSelection, setAddSelection] = useState([]);
    const [busy, setBusy] = useState(false);

    function submit(e) {
        e.preventDefault();
        form.put(route('question-pools.update', pool.id));
    }

    function toggleAddSelection(id, checked) {
        setAddSelection((prev) => (checked ? [...prev, id] : prev.filter((x) => x !== id)));
    }

    function selectAllVisible(ids, checked) {
        setAddSelection((prev) => (checked ? Array.from(new Set([...prev, ...ids])) : prev.filter((x) => !ids.includes(x))));
    }

    async function addSelected() {
        if (addSelection.length === 0) return;
        setBusy(true);
        let added = 0;
        for (const questionId of addSelection) {
            try {
                const url = route('question-pools.add-question', pool.id);
                const res = await fetch(url, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json', Accept: 'application/json', 'X-CSRF-TOKEN': csrfToken() },
                    body: JSON.stringify({ question_id: questionId }),
                });
                const result = await res.json();
                if (result.success) added++;
            } catch { /* ignore, counted via added */ }
        }
        setBusy(false);
        setAddSelection([]);
        showToast(`تم إضافة ${added} سؤال`, added > 0 ? 'success' : 'error');
        if (added > 0) router.reload({ only: ['pool', 'availableQuestions'], preserveScroll: true });
    }

    function removeItem(item) {
        confirmAction({
            title: 'إزالة السؤال',
            message: 'سيتم إزالة السؤال من هذه المجموعة فقط.',
            subject: item.question?.question_text.replace(/<[^>]*>/g, '').slice(0, 60),
            variant: 'danger',
            confirmText: 'نعم، أزل السؤال',
            onConfirm: () => new Promise((resolve) => {
                fetch(route('question-pools.remove-question', [pool.id, item.id]), {
                    method: 'DELETE',
                    headers: { Accept: 'application/json', 'X-CSRF-TOKEN': csrfToken() },
                })
                    .then((r) => r.json())
                    .then((data) => {
                        showToast(data.message, data.success ? 'success' : 'error');
                        if (data.success) router.reload({ only: ['pool', 'availableQuestions'], preserveScroll: true });
                    })
                    .catch(() => showToast('حدث خطأ أثناء الإزالة', 'error'))
                    .finally(resolve);
            }),
        });
    }

    return (
        <AdminLayout>
            <Head title="تعديل مجموعة الأسئلة" />
            <div className="main-content app-content">
                <div className="container-fluid">
                    <Alerts />
                    <PageHeader
                        breadcrumbs={[
                            { label: 'لوحة التحكم', url: route('admin.dashboard'), inertia: true },
                            { label: 'الاختبارات والأسئلة' },
                            { label: 'مجموعات الأسئلة', url: route('question-pools.index'), inertia: true },
                            { label: 'تعديل' },
                        ]}
                        title={`تعديل: ${pool.name}`}
                        subtitle="تحديث بيانات المجموعة وإدارة أسئلتها"
                        actions={(
                            <Link href={route('question-pools.show', pool.id)} className="btn btn-light border btn-wave">
                                <i className="ri-eye-line me-1"></i> عرض المجموعة
                            </Link>
                        )}
                    />

                    <form onSubmit={submit}>
                        <div className="card custom-card form-card mb-4">
                            <div className="card-header">
                                <h6 className="mb-0 fw-semibold fs-15"><i className="ri-information-line me-1 text-primary"></i> بيانات المجموعة</h6>
                            </div>
                            <div className="card-body">
                                <div className="row g-3">
                                    <div className="col-md-6">
                                        <label className="form-label fw-semibold">اسم المجموعة <span className="text-danger">*</span></label>
                                        <input type="text" className={`form-control form-input-enhanced ${errors.name ? 'is-invalid' : ''}`} value={data.name} onChange={(e) => setData('name', e.target.value)} />
                                        {errors.name && <div className="invalid-feedback">{errors.name}</div>}
                                    </div>
                                    <div className="col-md-6">
                                        <label className="form-label fw-semibold">الكورس <span className="text-danger">*</span></label>
                                        <select className={`form-select form-input-enhanced ${errors.course_id ? 'is-invalid' : ''}`} value={data.course_id} onChange={(e) => setData('course_id', e.target.value)}>
                                            {courses.map((c) => <option value={c.id} key={c.id}>{c.title}</option>)}
                                        </select>
                                        {errors.course_id && <div className="invalid-feedback">{errors.course_id}</div>}
                                    </div>
                                    <div className="col-12">
                                        <label className="form-label fw-semibold">الوصف</label>
                                        <textarea rows={2} className="form-control form-input-enhanced" value={data.description} onChange={(e) => setData('description', e.target.value)} />
                                    </div>
                                </div>
                            </div>
                            <div className="card-body pt-0">
                                <button type="submit" className="btn btn-primary">
                                    <i className="ri-save-line me-1"></i> حفظ التعديلات
                                </button>
                            </div>
                        </div>
                    </form>

                    <div className="card custom-card data-table-card mb-4">
                        <div className="card-header d-flex align-items-center gap-2">
                            <span className="fw-bold fs-16">الأسئلة الحالية</span>
                            <span className="table-count-badge">{pool.pool_items.length}</span>
                        </div>
                        <div className="card-body p-0">
                            {pool.pool_items.length === 0 ? (
                                <div className="empty-state py-4">
                                    <div className="empty-state-icon"><i className="ri-question-line"></i></div>
                                    <p className="text-muted mb-0">لا توجد أسئلة في هذه المجموعة بعد</p>
                                </div>
                            ) : (
                                <div className="table-responsive">
                                    <table className="table data-table mb-0">
                                        <thead><tr><th>السؤال</th><th style={{ width: 140 }}>النوع</th><th style={{ width: 100 }}>الإجراء</th></tr></thead>
                                        <tbody>
                                            {pool.pool_items.map((item) => (
                                                <tr key={item.id}>
                                                    <td><span dangerouslySetInnerHTML={{ __html: item.question?.question_text || '' }} /></td>
                                                    <td><span className="badge-soft badge-soft-info">{item.question?.question_type?.display_name}</span></td>
                                                    <td>
                                                        <button type="button" className="action-btn action-btn--delete" onClick={() => removeItem(item)} title="إزالة">
                                                            <i className="ri-delete-bin-line"></i>
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="card custom-card form-card">
                        <div className="card-header d-flex align-items-center justify-content-between flex-wrap gap-2">
                            <h6 className="mb-0 fw-semibold fs-15"><i className="ri-add-circle-line me-1 text-primary"></i> إضافة أسئلة جديدة</h6>
                            <button type="button" className="btn btn-primary btn-sm" disabled={addSelection.length === 0 || busy} onClick={addSelected}>
                                <i className="ri-add-line me-1"></i> {busy ? 'جارٍ الإضافة...' : `إضافة المحدد (${addSelection.length})`}
                            </button>
                        </div>
                        <div className="card-body">
                            <QuestionPickerTable questions={availableQuestions} selected={addSelection} onToggle={toggleAddSelection} onSelectAllVisible={selectAllVisible} />
                        </div>
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
}
