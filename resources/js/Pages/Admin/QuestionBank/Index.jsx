import { useRef, useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/Admin/AdminLayout';
import PageHeader from '../../../Components/Admin/PageHeader';
import Alerts from '../../../Components/Admin/Alerts';
import StatCardGradient from '../../../Components/Admin/StatCardGradient';
import Pagination from '../../../Components/Admin/Pagination';
import { showToast } from '../../../lib/toast';
import { confirmAction } from '../../../lib/confirm';

const DIFFICULTY_LABEL = { easy: 'سهل', medium: 'متوسط', hard: 'صعب', expert: 'خبير' };
const DIFFICULTY_BADGE = { easy: 'badge-soft-success', medium: 'badge-soft-warning', hard: 'badge-soft-danger', expert: 'badge-soft-dark' };

export default function QuestionBankIndex({ questions, courses, questionTypes, stats, filters }) {
    const [search, setSearch] = useState(filters.search || '');
    const [courseId, setCourseId] = useState(filters.course_id || '');
    const [typeId, setTypeId] = useState(filters.question_type_id || '');
    const [difficulty, setDifficulty] = useState(filters.difficulty || '');
    const debounce = useRef(null);
    const [selected, setSelected] = useState([]);

    function applyFilters(next) {
        router.get(route('question-bank.index'), next, {
            preserveState: true,
            preserveScroll: true,
            replace: true,
            only: ['questions', 'stats', 'filters'],
        });
    }

    function handleSearchChange(value) {
        setSearch(value);
        clearTimeout(debounce.current);
        debounce.current = setTimeout(() => applyFilters({ search: value, course_id: courseId, question_type_id: typeId, difficulty }), 400);
    }

    function handleFilterChange(setter, key, value) {
        setter(value);
        applyFilters({ search, course_id: courseId, question_type_id: typeId, difficulty, [key]: value });
    }

    function resetFilters() {
        setSearch(''); setCourseId(''); setTypeId(''); setDifficulty('');
        router.get(route('question-bank.index'), {}, { preserveScroll: true });
    }

    const hasActiveFilters = !!(filters.search || filters.course_id || filters.question_type_id || filters.difficulty);

    function toggleSelect(id, checked) {
        setSelected((prev) => (checked ? [...prev, id] : prev.filter((x) => x !== id)));
    }

    function toggleSelectAll(checked) {
        setSelected(checked ? questions.data.map((q) => q.id) : []);
    }

    function confirmDelete(question) {
        confirmAction({
            title: 'تأكيد حذف السؤال',
            message: 'لا يمكن التراجع عن هذا الإجراء.',
            subject: question.question_text.replace(/<[^>]*>/g, '').slice(0, 60),
            variant: 'danger',
            confirmText: 'نعم، احذف السؤال',
            onConfirm: () => new Promise((resolve) => {
                router.delete(route('question-bank.destroy', question.id), {
                    preserveScroll: true,
                    onSuccess: () => showToast('تم حذف السؤال بنجاح', 'success'),
                    onFinish: resolve,
                });
            }),
        });
    }

    function confirmBulkDelete() {
        confirmAction({
            title: 'حذف الأسئلة المحددة',
            message: 'لا يمكن التراجع عن هذا الإجراء.',
            subject: `${selected.length} سؤال محدد`,
            variant: 'danger',
            confirmText: 'نعم، احذف الأسئلة',
            onConfirm: () => new Promise((resolve) => {
                fetch(route('question-bank.delete-multiple'), {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        Accept: 'application/json',
                        'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content,
                    },
                    body: JSON.stringify({ question_ids: selected }),
                })
                    .then((r) => r.json())
                    .then((data) => {
                        showToast(data.message, data.success ? 'success' : 'error');
                        if (data.success) {
                            setSelected([]);
                            router.reload({ only: ['questions', 'stats'] });
                        }
                    })
                    .catch(() => showToast('حدث خطأ أثناء الحذف', 'error'))
                    .finally(resolve);
            }),
        });
    }

    return (
        <AdminLayout>
            <Head title="بنك الأسئلة" />
            <div className="main-content app-content">
                <div className="container-fluid">
                    <Alerts />

                    <PageHeader
                        breadcrumbs={[
                            { label: 'لوحة التحكم', url: route('admin.dashboard'), inertia: true },
                            { label: 'الاختبارات والأسئلة' },
                            { label: 'بنك الأسئلة' },
                        ]}
                        title="بنك الأسئلة"
                        subtitle="إدارة الأسئلة القابلة لإعادة الاستخدام في الاختبارات ووحدات الأسئلة"
                        actions={(
                            <Link href={route('question-bank.create')} className="btn btn-link text-primary fw-bold text-decoration-none p-0">
                                <i className="ri-add-circle-line me-1 fs-18"></i> إضافة سؤال جديد
                            </Link>
                        )}
                    />

                    <div className="row g-3 mb-4">
                        <StatCardGradient variant="purple" icon="ri-question-line" label="إجمالي الأسئلة" value={stats.total.toLocaleString()} hint={`${stats.filtered.toLocaleString()} حسب الفلاتر`} />
                        <StatCardGradient variant="green" icon="ri-checkbox-circle-line" label="أسئلة نشطة" value={stats.active.toLocaleString()} hint="متاحة للاستخدام" />
                        <StatCardGradient variant="cyan" icon="ri-shapes-line" label="أنواع الأسئلة" value={stats.types.toLocaleString()} hint="نوع مختلف" />
                        <StatCardGradient variant="orange" icon="ri-graduation-cap-line" label="الكورسات" value={stats.courses.toLocaleString()} hint="كورس منشور" />
                    </div>

                    <div className="filter-panel">
                        <div className="filter-panel__title">تصفية الأسئلة</div>
                        <div className="filter-panel__subtitle">ابحث في نص السؤال أو فلتر حسب الكورس والنوع والصعوبة</div>
                        <div className="row g-2 g-md-3 align-items-end">
                            <div className="col-lg-3">
                                <label className="form-label fs-12 text-muted mb-1">بحث</label>
                                <div className="search-input-wrap">
                                    <i className="ri-search-line"></i>
                                    <input type="text" className="form-control" placeholder="ابحث في نص السؤال..." value={search} onChange={(e) => handleSearchChange(e.target.value)} autoComplete="off" />
                                </div>
                            </div>
                            <div className="col-lg-3">
                                <label className="form-label fs-12 text-muted mb-1">الكورس</label>
                                <select className="form-select" value={courseId} onChange={(e) => handleFilterChange(setCourseId, 'course_id', e.target.value)}>
                                    <option value="">جميع الكورسات</option>
                                    {courses.map((c) => <option value={c.id} key={c.id}>{c.title}</option>)}
                                </select>
                            </div>
                            <div className="col-lg-3">
                                <label className="form-label fs-12 text-muted mb-1">نوع السؤال</label>
                                <select className="form-select" value={typeId} onChange={(e) => handleFilterChange(setTypeId, 'question_type_id', e.target.value)}>
                                    <option value="">جميع الأنواع</option>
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
                            <div className="col-lg-1 d-flex gap-2">
                                <button type="button" className="btn btn-light border w-100" onClick={resetFilters} title="مسح الفلاتر">
                                    <i className="ri-refresh-line"></i>
                                </button>
                            </div>
                        </div>
                    </div>

                    <div className="card custom-card data-table-card">
                        <div className="card-header d-flex align-items-center justify-content-between flex-wrap gap-2">
                            <div className="d-flex align-items-center gap-2">
                                <span className="fw-bold fs-16">قائمة الأسئلة</span>
                                <span className="table-count-badge">{stats.filtered.toLocaleString()}</span>
                            </div>
                            {selected.length > 0 && (
                                <button type="button" className="btn btn-danger-light btn-sm" onClick={confirmBulkDelete}>
                                    <i className="ri-delete-bin-line me-1"></i> حذف المحدد ({selected.length})
                                </button>
                            )}
                        </div>
                        <div className="card-body p-0">
                            <div className="table-responsive">
                                <table className="table data-table mb-0">
                                    <thead>
                                        <tr>
                                            <th style={{ width: 40 }}>
                                                <input type="checkbox" checked={questions.data.length > 0 && selected.length === questions.data.length} onChange={(e) => toggleSelectAll(e.target.checked)} />
                                            </th>
                                            <th style={{ width: 50 }}>#</th>
                                            <th style={{ minWidth: 280 }}>السؤال</th>
                                            <th style={{ minWidth: 140 }}>النوع</th>
                                            <th style={{ minWidth: 140 }}>الكورس</th>
                                            <th style={{ minWidth: 90 }}>الصعوبة</th>
                                            <th style={{ minWidth: 80 }}>الدرجة</th>
                                            <th style={{ minWidth: 90 }}>الاستخدام</th>
                                            <th style={{ minWidth: 160 }}>الإجراءات</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {questions.data.length === 0 && (
                                            <tr>
                                                <td colSpan={9}>
                                                    <div className="empty-state">
                                                        <div className="empty-state-icon"><i className="ri-question-line"></i></div>
                                                        {hasActiveFilters ? (
                                                            <>
                                                                <h5 className="fw-bold mb-2">لا توجد نتائج</h5>
                                                                <p className="text-muted mb-3">لم يتم العثور على أسئلة مطابقة للبحث.</p>
                                                                <button type="button" className="btn btn-light border btn-sm" onClick={resetFilters}>
                                                                    <i className="ri-refresh-line me-1"></i> إعادة تعيين
                                                                </button>
                                                            </>
                                                        ) : (
                                                            <>
                                                                <h5 className="fw-bold mb-2">لا توجد أسئلة</h5>
                                                                <p className="text-muted mb-3">لم يتم إنشاء أي أسئلة بعد.</p>
                                                                <Link href={route('question-bank.create')} className="btn btn-primary btn-sm">
                                                                    <i className="ri-add-line me-1"></i> إضافة سؤال جديد
                                                                </Link>
                                                            </>
                                                        )}
                                                    </div>
                                                </td>
                                            </tr>
                                        )}
                                        {questions.data.map((question, index) => (
                                            <tr key={question.id}>
                                                <td><input type="checkbox" checked={selected.includes(question.id)} onChange={(e) => toggleSelect(question.id, e.target.checked)} /></td>
                                                <td className="text-muted fw-medium">{questions.from + index}</td>
                                                <td>
                                                    <Link href={route('question-bank.show', question.id)} className="fw-semibold row-title-link text-decoration-none d-block text-truncate" style={{ maxWidth: 320 }}>
                                                        <span dangerouslySetInnerHTML={{ __html: question.question_text }} />
                                                    </Link>
                                                    <span className="text-muted fs-11">{question.creator?.name || 'غير محدد'}</span>
                                                </td>
                                                <td><span className="badge-soft badge-soft-info">{question.question_type?.display_name}</span></td>
                                                <td>{question.course ? <span className="badge-soft badge-soft-primary">{question.course.title}</span> : <span className="text-muted fs-12">عام</span>}</td>
                                                <td><span className={`badge-soft ${DIFFICULTY_BADGE[question.difficulty_level] || 'badge-soft-secondary'}`}>{DIFFICULTY_LABEL[question.difficulty_level] || question.difficulty_level}</span></td>
                                                <td><span className="badge-soft badge-soft-success">{question.default_grade}</span></td>
                                                <td><span className="meta-text"><i className="ri-repeat-line"></i> {question.quiz_questions_count}</span></td>
                                                <td>
                                                    <div className="action-btn-group">
                                                        <Link href={route('question-bank.show', question.id)} className="action-btn action-btn--view" title="عرض">
                                                            <i className="ri-eye-line"></i>
                                                        </Link>
                                                        <Link href={route('question-bank.edit', question.id)} className="action-btn action-btn--edit" title="تعديل">
                                                            <i className="ri-pencil-line"></i>
                                                        </Link>
                                                        <button
                                                            type="button" className="action-btn action-btn--success" title="نسخ"
                                                            onClick={() => router.post(route('question-bank.duplicate', question.id), {}, { onSuccess: () => showToast('تم نسخ السؤال بنجاح', 'success') })}
                                                        >
                                                            <i className="ri-file-copy-line"></i>
                                                        </button>
                                                        <button type="button" className="action-btn action-btn--delete" title="حذف" onClick={() => confirmDelete(question)}>
                                                            <i className="ri-delete-bin-line"></i>
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                            {questions.last_page > 1 && (
                                <div className="card-footer border-top bg-transparent py-3">
                                    <Pagination meta={questions} only={['questions', 'stats', 'filters']} />
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
}
