import { Head, Link, router } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/Admin/AdminLayout';
import PageHeader from '../../../Components/Admin/PageHeader';
import Alerts from '../../../Components/Admin/Alerts';
import Pagination from '../../../Components/Admin/Pagination';
import { showToast } from '../../../lib/toast';
import { confirmAction } from '../../../lib/confirm';
import { formatDate } from '../../../lib/labels';

const TYPE_LABEL = { practice: 'تدريبي', graded: 'مُقيّم', final_exam: 'اختبار نهائي', survey: 'استبيان' };
const ATTEMPT_STATUS_LABEL = { in_progress: 'جاري', submitted: 'مُسلّم', graded: 'مُصحح' };
const ATTEMPT_STATUS_BADGE = { in_progress: 'badge-soft-warning', submitted: 'badge-soft-info', graded: 'badge-soft-success' };

const hasAnalyticsRoute = typeof route === 'function' && route().has('quiz-analytics.quiz');

export default function Show({ quiz, attempts, stats }) {
    function confirmDelete() {
        confirmAction({
            title: 'تأكيد حذف الاختبار',
            message: 'لا يمكن التراجع عن هذا الإجراء. سيتم حذف الاختبار نهائياً.',
            subject: quiz.title,
            variant: 'danger',
            confirmText: 'نعم، احذف الاختبار',
            onConfirm: () => new Promise((resolve) => {
                router.delete(route('quizzes.destroy', quiz.id), {
                    onSuccess: () => showToast('تم حذف الاختبار بنجاح', 'success'),
                    onFinish: resolve,
                });
            }),
        });
    }

    function togglePublish() {
        router.post(route('quizzes.toggle-publish', quiz.id), {}, {
            preserveScroll: true,
            onSuccess: () => showToast(quiz.is_published ? 'تم إلغاء نشر الاختبار' : 'تم نشر الاختبار', 'success'),
        });
    }

    function recalculateScore() {
        router.post(route('quizzes.recalculate-score', quiz.id), {}, {
            preserveScroll: true,
            onSuccess: () => showToast('تم إعادة حساب الدرجة القصوى', 'success'),
        });
    }

    const totalAttempts = stats.total_attempts || 0;
    const pct = (n) => (totalAttempts > 0 ? (n / totalAttempts) * 100 : 0);

    return (
        <AdminLayout>
            <Head title="عرض الاختبار" />
            <div className="main-content app-content">
                <div className="container-fluid">
                    <Alerts />
                    <PageHeader
                        breadcrumbs={[
                            { label: 'لوحة التحكم', url: route('admin.dashboard'), inertia: true },
                            { label: 'الاختبارات', url: route('quizzes.index'), inertia: true },
                            { label: quiz.title.length > 40 ? `${quiz.title.slice(0, 40)}…` : quiz.title },
                        ]}
                        title={quiz.title}
                        subtitle={quiz.course ? `${quiz.course.title}${quiz.lesson ? ' · ' + quiz.lesson.title : ''}` : 'متابعة المحاولات وإدارة أسئلة الاختبار'}
                        actions={(
                            <div className="d-flex gap-2 flex-wrap">
                                <Link href={route('quizzes.manage-questions', quiz.id)} className="btn btn-success btn-wave">
                                    <i className="ri-list-check-2 me-1"></i> إدارة الأسئلة
                                </Link>
                                <Link href={route('quizzes.edit', quiz.id)} className="btn btn-primary btn-wave">
                                    <i className="ri-pencil-line me-1"></i> تعديل
                                </Link>
                                <a href={route('grading.index', { quiz_id: quiz.id })} className="btn btn-light border btn-wave">
                                    <i className="ri-checkbox-multiple-line me-1"></i> التصحيح
                                </a>
                            </div>
                        )}
                    />

                    <div className="row">
                        <div className="col-lg-8">
                            <div className="card custom-card form-card mb-4">
                                <div className="card-header">
                                    <h6 className="mb-0 fw-semibold fs-15"><i className="ri-information-line me-1 text-primary"></i> معلومات الاختبار</h6>
                                </div>
                                <div className="card-body">
                                    <div className="row g-3 mb-3">
                                        <div className="col-md-3">
                                            <div className="text-muted fs-12 mb-1">الكورس</div>
                                            <span className="badge-soft badge-soft-primary">{quiz.course?.title || '—'}</span>
                                        </div>
                                        <div className="col-md-3">
                                            <div className="text-muted fs-12 mb-1">الدرس</div>
                                            {quiz.lesson ? <span className="badge-soft badge-soft-secondary">{quiz.lesson.title}</span> : <span className="text-muted">غير محدد</span>}
                                        </div>
                                        <div className="col-md-3">
                                            <div className="text-muted fs-12 mb-1">نوع الاختبار</div>
                                            <span className="badge-soft badge-soft-info">{TYPE_LABEL[quiz.quiz_type] || quiz.quiz_type}</span>
                                        </div>
                                        <div className="col-md-3">
                                            <div className="text-muted fs-12 mb-1">الحالة</div>
                                            <span className={`badge-soft ${quiz.is_published ? 'badge-soft-success' : 'badge-soft-secondary'}`}>{quiz.is_published ? 'منشور' : 'مسودة'}</span>
                                        </div>
                                    </div>
                                    {quiz.description && (
                                        <div className="mb-3">
                                            <p className="mb-1 fw-semibold">الوصف</p>
                                            <div className="text-muted">{quiz.description}</div>
                                        </div>
                                    )}
                                    {quiz.instructions && (
                                        <div className="alert alert-info mb-0"><i className="ri-information-line me-2"></i>{quiz.instructions}</div>
                                    )}
                                </div>
                            </div>

                            <div className="card custom-card form-card mb-4">
                                <div className="card-header">
                                    <h6 className="mb-0 fw-semibold fs-15"><i className="ri-settings-3-line me-1 text-primary"></i> الإعدادات</h6>
                                </div>
                                <div className="card-body">
                                    <div className="row g-3 mb-3">
                                        <div className="col-md-3"><div className="text-muted fs-12">عدد الأسئلة</div><div className="fw-semibold">{quiz.quiz_questions?.length ?? 0}</div></div>
                                        <div className="col-md-3"><div className="text-muted fs-12">الدرجة القصوى</div><span className="badge-soft badge-soft-info">{Number(quiz.max_score).toFixed(1)}</span></div>
                                        <div className="col-md-3"><div className="text-muted fs-12">درجة النجاح</div><div className="fw-semibold">{quiz.passing_grade}%</div></div>
                                        <div className="col-md-3"><div className="text-muted fs-12">الوقت المحدد</div><div>{quiz.time_limit ? `${quiz.time_limit} دقيقة` : 'غير محدد'}</div></div>
                                    </div>
                                    <div className="row g-2">
                                        <div className="col-md-6">
                                            <ul className="list-unstyled mb-0 fs-13">
                                                <li className="mb-2"><i className={`ri-${quiz.shuffle_questions ? 'check text-success' : 'close-line text-danger'} me-2`}></i>ترتيب الأسئلة عشوائياً</li>
                                                <li className="mb-2"><i className={`ri-${quiz.shuffle_answers ? 'check text-success' : 'close-line text-danger'} me-2`}></i>ترتيب الخيارات عشوائياً</li>
                                                <li className="mb-2"><i className={`ri-${quiz.show_correct_answers ? 'check text-success' : 'close-line text-danger'} me-2`}></i>عرض الإجابات الصحيحة</li>
                                            </ul>
                                        </div>
                                        <div className="col-md-6">
                                            <ul className="list-unstyled mb-0 fs-13">
                                                <li className="mb-2"><i className={`ri-${quiz.allow_review ? 'check text-success' : 'close-line text-danger'} me-2`}></i>السماح بالمراجعة</li>
                                                <li className="mb-2"><i className={`ri-${quiz.show_grade_immediately ? 'check text-success' : 'close-line text-danger'} me-2`}></i>عرض الدرجة فوراً</li>
                                            </ul>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="card custom-card data-table-card mb-4">
                                <div className="card-header d-flex align-items-center justify-content-between flex-wrap gap-2">
                                    <div className="d-flex align-items-center gap-2">
                                        <span className="fw-bold fs-16">الأسئلة</span>
                                        <span className="table-count-badge">{quiz.quiz_questions?.length ?? 0}</span>
                                    </div>
                                    <Link href={route('quizzes.manage-questions', quiz.id)} className="btn btn-success-light btn-sm">
                                        <i className="ri-settings-3-line me-1"></i> إدارة الأسئلة
                                    </Link>
                                </div>
                                <div className="card-body p-0">
                                    {quiz.quiz_questions?.length > 0 ? (
                                        <div className="table-responsive">
                                            <table className="table data-table mb-0">
                                                <thead>
                                                    <tr><th style={{ width: 50 }}>#</th><th>السؤال</th><th>النوع</th><th>الدرجة</th><th>الترتيب</th></tr>
                                                </thead>
                                                <tbody>
                                                    {quiz.quiz_questions.map((qq, i) => (
                                                        <tr key={qq.id}>
                                                            <td className="text-muted">{i + 1}</td>
                                                            <td className="text-truncate" style={{ maxWidth: 360 }}>
                                                                {qq.question ? <span dangerouslySetInnerHTML={{ __html: qq.question.question_text }} /> : <span className="text-danger">هذا السؤال محذوف من بنك الأسئلة</span>}
                                                            </td>
                                                            <td>{qq.question?.question_type ? <span className="badge-soft badge-soft-info">{qq.question.question_type.display_name}</span> : <span className="badge-soft badge-soft-danger">غير متوفر</span>}</td>
                                                            <td><span className="badge-soft badge-soft-success">{qq.question_grade}</span></td>
                                                            <td>{qq.question_order}</td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    ) : (
                                        <div className="empty-state py-5">
                                            <div className="empty-state-icon"><i className="ri-questionnaire-line"></i></div>
                                            <p className="text-muted mb-3">لم يتم إضافة أسئلة بعد</p>
                                            <Link href={route('quizzes.manage-questions', quiz.id)} className="btn btn-primary btn-sm">
                                                <i className="ri-add-line me-1"></i> إضافة أسئلة
                                            </Link>
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div className="card custom-card data-table-card">
                                <div className="card-header d-flex align-items-center gap-2">
                                    <span className="fw-bold fs-16">المحاولات</span>
                                    <span className="table-count-badge">{attempts.total}</span>
                                </div>
                                <div className="card-body p-0">
                                    <div className="table-responsive">
                                        <table className="table data-table mb-0">
                                            <thead>
                                                <tr><th>الطالب</th><th>المحاولة</th><th>التاريخ</th><th>الدرجة</th><th>الحالة</th><th>الإجراءات</th></tr>
                                            </thead>
                                            <tbody>
                                                {attempts.data.length === 0 && (
                                                    <tr><td colSpan={6} className="text-center text-muted py-4">لا توجد محاولات بعد</td></tr>
                                                )}
                                                {attempts.data.map((attempt) => (
                                                    <tr key={attempt.id}>
                                                        <td>
                                                            <span className="fw-semibold d-block">{attempt.student?.name}</span>
                                                            <small className="text-muted">{attempt.student?.email}</small>
                                                        </td>
                                                        <td><span className="badge-soft badge-soft-secondary">#{attempt.attempt_number}</span></td>
                                                        <td className="text-muted fs-12">{attempt.started_at ? formatDate(attempt.started_at, { year: 'numeric', month: '2-digit', day: '2-digit' }) : '—'}</td>
                                                        <td>
                                                            {attempt.total_score !== null ? (
                                                                <span className={`badge-soft ${attempt.passed ? 'badge-soft-success' : 'badge-soft-danger'}`}>{Number(attempt.percentage_score).toFixed(1)}%</span>
                                                            ) : <span className="text-muted">-</span>}
                                                        </td>
                                                        <td><span className={`badge-soft ${ATTEMPT_STATUS_BADGE[attempt.status] || 'badge-soft-secondary'}`}>{ATTEMPT_STATUS_LABEL[attempt.status] || attempt.status}</span></td>
                                                        <td>
                                                            <a href={route('grading.show', attempt.id)} className="action-btn action-btn--edit" title="التصحيح">
                                                                <i className="ri-pencil-line"></i>
                                                            </a>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                    {attempts.last_page > 1 && (
                                        <div className="card-footer border-top bg-transparent py-3">
                                            <Pagination meta={attempts} only={['attempts']} />
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>

                        <div className="col-lg-4">
                            <div className="card custom-card form-card mb-4">
                                <div className="card-header">
                                    <h6 className="mb-0 fw-semibold fs-15"><i className="ri-bar-chart-2-line me-1 text-primary"></i> الإحصائيات</h6>
                                </div>
                                <div className="card-body">
                                    {[
                                        ['إجمالي المحاولات', totalAttempts, 'primary', 100],
                                        ['المحاولات المكتملة', stats.completed_attempts, 'success', pct(stats.completed_attempts)],
                                        ['قيد التقدم', stats.in_progress, 'info', pct(stats.in_progress)],
                                        ['مُصححة', stats.graded, 'warning', pct(stats.graded)],
                                        ['بانتظار التصحيح', stats.pending_grading, 'danger', pct(stats.pending_grading)],
                                    ].map(([label, value, color, width]) => (
                                        <div className="mb-3" key={label}>
                                            <div className="d-flex justify-content-between mb-2">
                                                <span className="fs-13">{label}</span>
                                                <span className={`badge bg-${color}`}>{value}</span>
                                            </div>
                                            <div className="progress" style={{ height: 6 }}>
                                                <div className={`progress-bar bg-${color}`} style={{ width: `${width}%` }}></div>
                                            </div>
                                        </div>
                                    ))}
                                    <hr />
                                    <div className="text-center mb-3">
                                        <p className="mb-1 text-muted fs-13">متوسط الدرجات</p>
                                        <h3 className="text-primary mb-0">{stats.average_score ? `${Number(stats.average_score).toFixed(1)}%` : '-'}</h3>
                                    </div>
                                    <div className="text-center">
                                        <p className="mb-1 text-muted fs-13">معدل النجاح</p>
                                        <h3 className="text-success mb-0">{Number(stats.pass_rate).toFixed(1)}%</h3>
                                    </div>
                                </div>
                            </div>

                            <div className="card custom-card form-card mb-4">
                                <div className="card-header">
                                    <h6 className="mb-0 fw-semibold fs-15"><i className="ri-calendar-line me-1 text-primary"></i> المواعيد</h6>
                                </div>
                                <div className="card-body">
                                    {[
                                        ['متاح من', quiz.available_from],
                                        ['موعد الاستحقاق', quiz.due_date],
                                        ['متاح حتى', quiz.available_until],
                                    ].map(([label, value]) => (
                                        <div className="d-flex justify-content-between mb-2 fs-13" key={label}>
                                            <span className="text-muted">{label}</span>
                                            <span>{value ? formatDate(value, { year: 'numeric', month: '2-digit', day: '2-digit' }) : 'غير محدد'}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="card custom-card form-card">
                                <div className="card-header">
                                    <h6 className="mb-0 fw-semibold fs-15"><i className="ri-flashlight-line me-1 text-primary"></i> إجراءات سريعة</h6>
                                </div>
                                <div className="card-body d-grid gap-2">
                                    {hasAnalyticsRoute && (
                                        <a href={route('quiz-analytics.quiz', quiz.id)} className="btn btn-outline-info btn-sm">
                                            <i className="ri-line-chart-line me-1"></i> عرض التحليلات
                                        </a>
                                    )}
                                    <button type="button" className="btn btn-outline-secondary btn-sm" onClick={recalculateScore}>
                                        <i className="ri-refresh-line me-1"></i> إعادة حساب الدرجات
                                    </button>
                                    <button type="button" className={`btn btn-outline-${quiz.is_published ? 'warning' : 'success'} btn-sm`} onClick={togglePublish}>
                                        <i className={`ri-${quiz.is_published ? 'eye-off-line' : 'checkbox-circle-line'} me-1`}></i>
                                        {quiz.is_published ? 'إلغاء النشر' : 'نشر الاختبار'}
                                    </button>
                                    <hr className="my-1" />
                                    <button type="button" className="btn btn-outline-danger btn-sm" onClick={confirmDelete}>
                                        <i className="ri-delete-bin-line me-1"></i> حذف الاختبار
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
}
