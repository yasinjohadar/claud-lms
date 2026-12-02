import { Head, Link, router } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/Admin/AdminLayout';
import PageHeader from '../../../Components/Admin/PageHeader';
import Alerts from '../../../Components/Admin/Alerts';
import StatCardGradient from '../../../Components/Admin/StatCardGradient';
import { showToast } from '../../../lib/toast';
import { confirmAction } from '../../../lib/confirm';

export default function Show({ questionModule, stats }) {
    const section = questionModule.module?.section;
    const course = questionModule.module?.course;

    function confirmDelete() {
        confirmAction({
            title: 'تأكيد حذف وحدة الأسئلة',
            message: 'لا يمكن التراجع عن هذا الإجراء.',
            subject: questionModule.title,
            variant: 'danger',
            confirmText: 'نعم، احذف الوحدة',
            onConfirm: () => new Promise((resolve) => {
                router.delete(route('question-modules.destroy', questionModule.id), {
                    onSuccess: () => showToast('تم حذف وحدة الأسئلة بنجاح', 'success'),
                    onFinish: resolve,
                });
            }),
        });
    }

    return (
        <AdminLayout>
            <Head title={questionModule.title} />
            <div className="main-content app-content">
                <div className="container-fluid">
                    <Alerts />
                    <PageHeader
                        breadcrumbs={[
                            { label: 'لوحة التحكم', url: route('admin.dashboard'), inertia: true },
                            { label: 'الاختبارات والأسئلة' },
                            { label: 'وحدات الأسئلة', url: route('question-modules.index'), inertia: true },
                            { label: questionModule.title },
                        ]}
                        title={questionModule.title}
                        subtitle={course ? `${course.title}${section ? ' — ' + section.title : ''}` : ''}
                        actions={(
                            <div className="d-flex gap-2 flex-wrap">
                                <Link href={route('question-modules.manage-questions', questionModule.id)} className="btn btn-success btn-wave">
                                    <i className="ri-list-check-2 me-1"></i> إدارة الأسئلة
                                </Link>
                                <Link href={route('question-modules.edit', questionModule.id)} className="btn btn-primary btn-wave">
                                    <i className="ri-pencil-line me-1"></i> تعديل
                                </Link>
                            </div>
                        )}
                    />

                    <div className="row g-3 mb-4">
                        <StatCardGradient variant="purple" icon="ri-question-line" label="عدد الأسئلة" value={stats.total_questions.toLocaleString()} hint="سؤال في الوحدة" />
                        <StatCardGradient variant="green" icon="ri-award-line" label="إجمالي الدرجات" value={Number(stats.total_grade).toFixed(1)} hint="مجموع درجات الأسئلة" />
                        <StatCardGradient variant="cyan" icon="ri-node-tree" label="مستخدم في" value={stats.used_in_modules.toLocaleString()} hint="قسم كورس" />
                    </div>

                    <div className="row">
                        <div className="col-lg-8">
                            <div className="card custom-card form-card mb-4">
                                <div className="card-header">
                                    <h6 className="mb-0 fw-semibold fs-15"><i className="ri-information-line me-1 text-primary"></i> تفاصيل الوحدة</h6>
                                </div>
                                <div className="card-body">
                                    <div className="row g-3 mb-2">
                                        <div className="col-md-6"><div className="text-muted fs-12 mb-1">الوقت المحدد</div><div>{questionModule.time_limit ? `${questionModule.time_limit} دقيقة` : 'غير محدد'}</div></div>
                                        <div className="col-md-6"><div className="text-muted fs-12 mb-1">المحاولات المسموحة</div><div>{questionModule.attempts_allowed}</div></div>
                                        <div className="col-md-6"><div className="text-muted fs-12 mb-1">نسبة النجاح</div><div>{questionModule.pass_percentage}%</div></div>
                                        <div className="col-md-6"><div className="text-muted fs-12 mb-1">خلط الأسئلة</div><span className={`badge-soft ${questionModule.shuffle_questions ? 'badge-soft-success' : 'badge-soft-secondary'}`}>{questionModule.shuffle_questions ? 'مفعّل' : 'غير مفعّل'}</span></div>
                                        <div className="col-md-6"><div className="text-muted fs-12 mb-1">إظهار النتائج</div><span className={`badge-soft ${questionModule.show_results ? 'badge-soft-success' : 'badge-soft-secondary'}`}>{questionModule.show_results ? 'مفعّل' : 'غير مفعّل'}</span></div>
                                        <div className="col-md-6"><div className="text-muted fs-12 mb-1">الحالة</div><span className={`badge-soft ${questionModule.is_published ? 'badge-soft-success' : 'badge-soft-secondary'}`}>{questionModule.is_published ? 'منشور' : 'مسودة'}</span></div>
                                    </div>
                                    {questionModule.description && (
                                        <div className="mb-2"><p className="fw-semibold mb-1">الوصف</p><p className="text-muted mb-0">{questionModule.description}</p></div>
                                    )}
                                    {questionModule.instructions && (
                                        <div className="alert alert-info mb-0"><i className="ri-information-line me-2"></i>{questionModule.instructions}</div>
                                    )}
                                </div>
                            </div>

                            <div className="card custom-card data-table-card">
                                <div className="card-header d-flex align-items-center justify-content-between flex-wrap gap-2">
                                    <div className="d-flex align-items-center gap-2">
                                        <span className="fw-bold fs-16">الأسئلة</span>
                                        <span className="table-count-badge">{questionModule.questions.length}</span>
                                    </div>
                                    <Link href={route('question-modules.manage-questions', questionModule.id)} className="btn btn-success-light btn-sm">
                                        <i className="ri-settings-3-line me-1"></i> إدارة الأسئلة
                                    </Link>
                                </div>
                                <div className="card-body p-0">
                                    {questionModule.questions.length === 0 ? (
                                        <div className="empty-state py-4">
                                            <div className="empty-state-icon"><i className="ri-questionnaire-line"></i></div>
                                            <p className="text-muted mb-0">لا توجد أسئلة في هذه الوحدة بعد</p>
                                        </div>
                                    ) : (
                                        <ul className="list-group list-group-flush">
                                            {questionModule.questions.map((q, i) => (
                                                <li className="list-group-item d-flex justify-content-between align-items-center" key={q.id}>
                                                    <span>{i + 1}. <span dangerouslySetInnerHTML={{ __html: q.question_text }} /></span>
                                                    <div className="d-flex gap-2">
                                                        <span className="badge-soft badge-soft-info">{q.question_type?.display_name}</span>
                                                        <span className="badge-soft badge-soft-success">{q.pivot?.question_grade}</span>
                                                    </div>
                                                </li>
                                            ))}
                                        </ul>
                                    )}
                                </div>
                            </div>
                        </div>

                        <div className="col-lg-4">
                            <div className="card custom-card form-card">
                                <div className="card-body d-grid gap-2">
                                    <Link href={route('question-modules.import-questions', questionModule.id)} className="btn btn-outline-primary btn-sm">
                                        <i className="ri-download-2-line me-1"></i> استيراد أسئلة
                                    </Link>
                                    <button type="button" className="btn btn-outline-danger btn-sm" onClick={confirmDelete}>
                                        <i className="ri-delete-bin-line me-1"></i> حذف الوحدة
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
