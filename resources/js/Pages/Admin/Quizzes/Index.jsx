import { useRef, useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/Admin/AdminLayout';
import PageHeader from '../../../Components/Admin/PageHeader';
import Alerts from '../../../Components/Admin/Alerts';
import StatCardGradient from '../../../Components/Admin/StatCardGradient';
import Pagination from '../../../Components/Admin/Pagination';
import { showToast } from '../../../lib/toast';
import { confirmAction } from '../../../lib/confirm';

const TYPE_LABEL = { practice: 'تدريبي', graded: 'مُقيّم', final_exam: 'اختبار نهائي', survey: 'استبيان' };
const TYPE_BADGE = { practice: 'badge-soft-info', graded: 'badge-soft-primary', final_exam: 'badge-soft-danger', survey: 'badge-soft-secondary' };

export default function QuizzesIndex({ quizzes, courses, stats, filters }) {
    const [search, setSearch] = useState(filters.search || '');
    const [courseId, setCourseId] = useState(filters.course_id || '');
    const [quizType, setQuizType] = useState(filters.quiz_type || '');
    const [status, setStatus] = useState(filters.status || '');
    const debounce = useRef(null);
    const [busyId, setBusyId] = useState(null);

    function applyFilters(next) {
        router.get(route('quizzes.index'), next, {
            preserveState: true,
            preserveScroll: true,
            replace: true,
            only: ['quizzes', 'stats', 'filters'],
        });
    }

    function handleSearchChange(value) {
        setSearch(value);
        clearTimeout(debounce.current);
        debounce.current = setTimeout(() => applyFilters({ search: value, course_id: courseId, quiz_type: quizType, status }), 400);
    }

    function handleFilterChange(setter, key, value) {
        setter(value);
        applyFilters({ search, course_id: courseId, quiz_type: quizType, status, [key]: value });
    }

    function resetFilters() {
        setSearch(''); setCourseId(''); setQuizType(''); setStatus('');
        router.get(route('quizzes.index'), {}, { preserveScroll: true });
    }

    const hasActiveFilters = !!(filters.search || filters.course_id || filters.quiz_type || filters.status);

    function confirmDelete(quiz) {
        confirmAction({
            title: 'تأكيد حذف الاختبار',
            message: 'لا يمكن التراجع عن هذا الإجراء. سيتم حذف الاختبار نهائياً.',
            subject: quiz.title,
            variant: 'danger',
            confirmText: 'نعم، احذف الاختبار',
            onConfirm: () => new Promise((resolve) => {
                router.delete(route('quizzes.destroy', quiz.id), {
                    preserveScroll: true,
                    onSuccess: () => showToast('تم حذف الاختبار بنجاح', 'success'),
                    onFinish: resolve,
                });
            }),
        });
    }

    function togglePublish(quiz) {
        setBusyId(quiz.id);
        router.post(route('quizzes.toggle-publish', quiz.id), {}, {
            preserveScroll: true,
            only: ['quizzes', 'stats'],
            onSuccess: () => showToast(quiz.is_published ? 'تم إلغاء نشر الاختبار' : 'تم نشر الاختبار', 'success'),
            onFinish: () => setBusyId(null),
        });
    }

    return (
        <AdminLayout>
            <Head title="إدارة الاختبارات" />
            <div className="main-content app-content">
                <div className="container-fluid">
                    <Alerts />

                    <PageHeader
                        breadcrumbs={[
                            { label: 'لوحة التحكم', url: route('admin.dashboard'), inertia: true },
                            { label: 'الاختبارات' },
                        ]}
                        title="إدارة الاختبارات"
                        subtitle="إنشاء الاختبارات وربطها بالكورسات، وإدارة الأسئلة والمحاولات"
                        actions={(
                            <div className="d-flex align-items-center gap-3 flex-wrap">
                                <Link href={route('question-bank.index')} className="btn btn-light border btn-wave">
                                    <i className="ri-database-2-line me-1"></i> بنك الأسئلة
                                </Link>
                                <Link href={route('quizzes.create')} className="btn btn-link text-primary fw-bold text-decoration-none p-0">
                                    <i className="ri-add-circle-line me-1 fs-18"></i> إضافة اختبار جديد
                                </Link>
                            </div>
                        )}
                    />

                    <div className="row g-3 mb-4">
                        <StatCardGradient variant="purple" icon="ri-file-list-3-line" label="إجمالي الاختبارات" value={stats.total.toLocaleString()} hint={`${stats.filtered.toLocaleString()} حسب الفلاتر`} />
                        <StatCardGradient variant="green" icon="ri-checkbox-circle-line" label="اختبارات منشورة" value={stats.published.toLocaleString()} hint="متاحة للطلاب" />
                        <StatCardGradient variant="cyan" icon="ri-draft-line" label="المسودات" value={stats.draft.toLocaleString()} hint="غير منشورة بعد" />
                        <StatCardGradient variant="orange" icon="ri-question-line" label="بنك الأسئلة" value={stats.question_bank.toLocaleString()} hint="سؤال متاح" />
                    </div>

                    <div className="filter-panel">
                        <div className="filter-panel__title">تصفية الاختبارات</div>
                        <div className="filter-panel__subtitle">ابحث بعنوان الاختبار أو فلتر حسب الكورس والنوع والحالة</div>
                        <div className="row g-2 g-md-3 align-items-end">
                            <div className="col-lg-3">
                                <label className="form-label fs-12 text-muted mb-1">بحث</label>
                                <div className="search-input-wrap">
                                    <i className="ri-search-line"></i>
                                    <input
                                        type="text" className="form-control" placeholder="ابحث بعنوان الاختبار..."
                                        value={search} onChange={(e) => handleSearchChange(e.target.value)} autoComplete="off"
                                    />
                                </div>
                            </div>
                            <div className="col-lg-3">
                                <label className="form-label fs-12 text-muted mb-1">الكورس</label>
                                <select className="form-select" value={courseId} onChange={(e) => handleFilterChange(setCourseId, 'course_id', e.target.value)}>
                                    <option value="">جميع الكورسات</option>
                                    {courses.map((c) => <option value={c.id} key={c.id}>{c.title}</option>)}
                                </select>
                            </div>
                            <div className="col-lg-2">
                                <label className="form-label fs-12 text-muted mb-1">نوع الاختبار</label>
                                <select className="form-select" value={quizType} onChange={(e) => handleFilterChange(setQuizType, 'quiz_type', e.target.value)}>
                                    <option value="">الكل</option>
                                    <option value="practice">تدريبي</option>
                                    <option value="graded">مُقيّم</option>
                                    <option value="final_exam">اختبار نهائي</option>
                                    <option value="survey">استبيان</option>
                                </select>
                            </div>
                            <div className="col-lg-2">
                                <label className="form-label fs-12 text-muted mb-1">الحالة</label>
                                <select className="form-select" value={status} onChange={(e) => handleFilterChange(setStatus, 'status', e.target.value)}>
                                    <option value="">الكل</option>
                                    <option value="published">منشور</option>
                                    <option value="draft">مسودة</option>
                                </select>
                            </div>
                            <div className="col-lg-2 d-flex gap-2">
                                <button type="button" className="btn btn-light border w-100" onClick={resetFilters} title="مسح الفلاتر">
                                    <i className="ri-refresh-line me-1"></i> إعادة تعيين
                                </button>
                            </div>
                        </div>
                    </div>

                    <div className="card custom-card data-table-card">
                        <div className="card-header d-flex align-items-center justify-content-between flex-wrap gap-2">
                            <div className="d-flex align-items-center gap-2">
                                <span className="fw-bold fs-16">قائمة الاختبارات</span>
                                <span className="table-count-badge">{stats.filtered.toLocaleString()}</span>
                            </div>
                        </div>
                        <div className="card-body p-0">
                            <div className="table-responsive">
                                <table className="table data-table mb-0">
                                    <thead>
                                        <tr>
                                            <th style={{ width: 50 }}>#</th>
                                            <th style={{ minWidth: 240 }}>عنوان الاختبار</th>
                                            <th style={{ minWidth: 160 }}>الكورس</th>
                                            <th style={{ minWidth: 100 }}>النوع</th>
                                            <th style={{ minWidth: 90 }}>الأسئلة</th>
                                            <th style={{ minWidth: 90 }}>الدرجة</th>
                                            <th style={{ minWidth: 100 }}>المحاولات</th>
                                            <th style={{ minWidth: 100 }}>الحالة</th>
                                            <th style={{ minWidth: 180 }}>الإجراءات</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {quizzes.data.length === 0 && (
                                            <tr>
                                                <td colSpan={9}>
                                                    <div className="empty-state">
                                                        <div className="empty-state-icon"><i className="ri-file-list-3-line"></i></div>
                                                        {hasActiveFilters ? (
                                                            <>
                                                                <h5 className="fw-bold mb-2">لا توجد نتائج</h5>
                                                                <p className="text-muted mb-3">لم يتم العثور على اختبارات مطابقة للبحث.</p>
                                                                <button type="button" className="btn btn-light border btn-sm" onClick={resetFilters}>
                                                                    <i className="ri-refresh-line me-1"></i> إعادة تعيين
                                                                </button>
                                                            </>
                                                        ) : (
                                                            <>
                                                                <h5 className="fw-bold mb-2">لا توجد اختبارات</h5>
                                                                <p className="text-muted mb-3">لم يتم إنشاء أي اختبارات بعد.</p>
                                                                <Link href={route('quizzes.create')} className="btn btn-primary btn-sm">
                                                                    <i className="ri-add-line me-1"></i> إضافة اختبار جديد
                                                                </Link>
                                                            </>
                                                        )}
                                                    </div>
                                                </td>
                                            </tr>
                                        )}
                                        {quizzes.data.map((quiz, index) => (
                                            <tr key={quiz.id}>
                                                <td className="text-muted fw-medium">{quizzes.from + index}</td>
                                                <td>
                                                    <div className="d-flex align-items-center gap-2">
                                                        <span className={`row-avatar ${index % 2 === 1 ? 'row-avatar--alt' : ''}`}>
                                                            <i className="ri-file-list-3-line"></i>
                                                        </span>
                                                        <div>
                                                            <Link href={route('quizzes.show', quiz.id)} className="fw-bold row-title-link text-decoration-none d-block">
                                                                {quiz.title.length > 55 ? `${quiz.title.slice(0, 55)}…` : quiz.title}
                                                            </Link>
                                                            <span className="text-muted fs-11">{quiz.creator?.name || 'غير محدد'}</span>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td>
                                                    {quiz.course ? (
                                                        <>
                                                            <span className="badge-soft badge-soft-primary">{quiz.course.title}</span>
                                                            {quiz.lesson && <span className="text-muted fs-11 d-block mt-1">{quiz.lesson.title}</span>}
                                                        </>
                                                    ) : <span className="text-muted fs-12">بدون كورس</span>}
                                                </td>
                                                <td><span className={`badge-soft ${TYPE_BADGE[quiz.quiz_type] || 'badge-soft-secondary'}`}>{TYPE_LABEL[quiz.quiz_type] || quiz.quiz_type}</span></td>
                                                <td><span className="meta-text"><i className="ri-questionnaire-line"></i> {quiz.quiz_questions_count ?? quiz.questions_count ?? 0}</span></td>
                                                <td><span className="badge-soft badge-soft-info">{Number(quiz.max_score).toFixed(1)}</span></td>
                                                <td>
                                                    <Link href={route('quizzes.show', quiz.id)} className="badge-soft badge-soft-secondary text-decoration-none">
                                                        {quiz.attempts_count} محاولة
                                                    </Link>
                                                </td>
                                                <td>
                                                    <span className={`badge-soft ${quiz.is_published ? 'badge-soft-success' : 'badge-soft-secondary'}`}>
                                                        {quiz.is_published ? 'منشور' : 'مسودة'}
                                                    </span>
                                                </td>
                                                <td>
                                                    <div className="action-btn-group">
                                                        <Link href={route('quizzes.show', quiz.id)} className="action-btn action-btn--view" title="عرض">
                                                            <i className="ri-eye-line"></i>
                                                        </Link>
                                                        <Link href={route('quizzes.edit', quiz.id)} className="action-btn action-btn--edit" title="تعديل">
                                                            <i className="ri-pencil-line"></i>
                                                        </Link>
                                                        <button
                                                            type="button" disabled={busyId === quiz.id}
                                                            className={`action-btn action-btn--success ${quiz.is_published ? 'is-active' : ''}`}
                                                            title={quiz.is_published ? 'إلغاء النشر' : 'نشر'}
                                                            onClick={() => togglePublish(quiz)}
                                                        >
                                                            <i className={`ri-${quiz.is_published ? 'eye-off-line' : 'checkbox-circle-line'}`}></i>
                                                        </button>
                                                        <button type="button" className="action-btn action-btn--delete" title="حذف" onClick={() => confirmDelete(quiz)}>
                                                            <i className="ri-delete-bin-line"></i>
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                            {quizzes.last_page > 1 && (
                                <div className="card-footer border-top bg-transparent py-3">
                                    <Pagination meta={quizzes} only={['quizzes', 'stats', 'filters']} />
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
}
