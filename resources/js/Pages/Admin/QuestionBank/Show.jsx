import { Head, Link, router } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/Admin/AdminLayout';
import PageHeader from '../../../Components/Admin/PageHeader';
import Alerts from '../../../Components/Admin/Alerts';
import { showToast } from '../../../lib/toast';
import { confirmAction } from '../../../lib/confirm';

const DIFFICULTY_LABEL = { easy: 'سهل', medium: 'متوسط', hard: 'صعب', expert: 'خبير' };

export default function Show({ question, stats }) {
    const options = [...(question.options || [])].sort((a, b) => a.option_order - b.option_order);

    function confirmDelete() {
        confirmAction({
            title: 'تأكيد حذف السؤال',
            message: 'لا يمكن التراجع عن هذا الإجراء.',
            subject: question.question_text.replace(/<[^>]*>/g, '').slice(0, 60),
            variant: 'danger',
            confirmText: 'نعم، احذف السؤال',
            onConfirm: () => new Promise((resolve) => {
                router.delete(route('question-bank.destroy', question.id), {
                    onSuccess: () => showToast('تم حذف السؤال بنجاح', 'success'),
                    onFinish: resolve,
                });
            }),
        });
    }

    function duplicate() {
        router.post(route('question-bank.duplicate', question.id), {}, {
            onSuccess: () => showToast('تم نسخ السؤال بنجاح', 'success'),
        });
    }

    return (
        <AdminLayout>
            <Head title="عرض السؤال" />
            <div className="main-content app-content">
                <div className="container-fluid">
                    <Alerts />
                    <PageHeader
                        breadcrumbs={[
                            { label: 'لوحة التحكم', url: route('admin.dashboard'), inertia: true },
                            { label: 'الاختبارات والأسئلة' },
                            { label: 'بنك الأسئلة', url: route('question-bank.index'), inertia: true },
                            { label: 'عرض السؤال' },
                        ]}
                        title={question.question_type?.display_name || 'سؤال'}
                        subtitle={question.course?.title || 'عام'}
                        actions={(
                            <div className="d-flex gap-2">
                                <Link href={route('question-bank.edit', question.id)} className="btn btn-primary btn-wave">
                                    <i className="ri-pencil-line me-1"></i> تعديل
                                </Link>
                                <Link href={route('question-bank.index')} className="btn btn-light border btn-wave">
                                    <i className="ri-arrow-right-line me-1"></i> رجوع للقائمة
                                </Link>
                            </div>
                        )}
                    />

                    <div className="row">
                        <div className="col-lg-8">
                            <div className="card custom-card form-card mb-4">
                                <div className="card-header">
                                    <h6 className="mb-0 fw-semibold fs-15"><i className="ri-file-text-line me-1 text-primary"></i> نص السؤال</h6>
                                </div>
                                <div className="card-body">
                                    <div className="fs-15 mb-3" dangerouslySetInnerHTML={{ __html: question.question_text }} />
                                    {question.question_image && (
                                        <img src={`/storage/${question.question_image}`} alt="" className="rounded border mb-3" style={{ maxHeight: 240 }} />
                                    )}

                                    {options.length > 0 && (
                                        <div className="mt-3">
                                            <p className="fw-semibold mb-2">الخيارات / الإجابات</p>
                                            <ul className="list-group">
                                                {options.map((option) => (
                                                    <li className={`list-group-item d-flex align-items-center justify-content-between ${option.is_correct ? 'list-group-item-success' : ''}`} key={option.id}>
                                                        <span>
                                                            {option.is_correct && <i className="ri-checkbox-circle-fill text-success me-2"></i>}
                                                            {option.option_text}
                                                            {option.feedback && <span className="text-muted fs-12 d-block">{option.feedback}</span>}
                                                        </span>
                                                        <span className="badge-soft badge-soft-secondary">#{option.option_order}</span>
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                    )}

                                    {question.explanation && (
                                        <div className="alert alert-info mt-3 mb-0">
                                            <strong>الشرح: </strong>
                                            <span dangerouslySetInnerHTML={{ __html: question.explanation }} />
                                        </div>
                                    )}
                                </div>
                            </div>

                            {question.tags?.length > 0 && (
                                <div className="card custom-card form-card">
                                    <div className="card-body">
                                        {question.tags.map((tag) => <span className="badge-soft badge-soft-secondary me-1" key={tag}>{tag}</span>)}
                                    </div>
                                </div>
                            )}
                        </div>

                        <div className="col-lg-4">
                            <div className="card custom-card form-card mb-4">
                                <div className="card-header">
                                    <h6 className="mb-0 fw-semibold fs-15"><i className="ri-information-line me-1 text-primary"></i> معلومات</h6>
                                </div>
                                <div className="card-body">
                                    <div className="d-flex justify-content-between mb-2 fs-13"><span className="text-muted">النوع</span><span className="badge-soft badge-soft-info">{question.question_type?.display_name}</span></div>
                                    <div className="d-flex justify-content-between mb-2 fs-13"><span className="text-muted">الصعوبة</span><span>{DIFFICULTY_LABEL[question.difficulty_level] || question.difficulty_level}</span></div>
                                    <div className="d-flex justify-content-between mb-2 fs-13"><span className="text-muted">الدرجة</span><span className="fw-semibold">{question.default_grade}</span></div>
                                    <div className="d-flex justify-content-between mb-2 fs-13"><span className="text-muted">الحالة</span><span className={`badge-soft ${question.is_active ? 'badge-soft-success' : 'badge-soft-secondary'}`}>{question.is_active ? 'نشط' : 'غير نشط'}</span></div>
                                    <div className="d-flex justify-content-between fs-13"><span className="text-muted">تاريخ الإنشاء</span><span>{new Date(question.created_at).toLocaleDateString('ar')}</span></div>
                                </div>
                            </div>

                            <div className="card custom-card form-card mb-4">
                                <div className="card-header">
                                    <h6 className="mb-0 fw-semibold fs-15"><i className="ri-bar-chart-2-line me-1 text-primary"></i> إحصائيات الاستخدام</h6>
                                </div>
                                <div className="card-body">
                                    <div className="d-flex justify-content-between mb-2 fs-13"><span className="text-muted">عدد مرات الاستخدام</span><span className="badge bg-primary">{stats.times_used}</span></div>
                                    <div className="d-flex justify-content-between mb-2 fs-13"><span className="text-muted">إجمالي الإجابات</span><span className="badge bg-secondary">{stats.total_responses}</span></div>
                                    <div className="d-flex justify-content-between mb-2 fs-13"><span className="text-muted">نسبة النجاح</span><span className="badge bg-success">{Number(stats.success_rate).toFixed(1)}%</span></div>
                                    {stats.average_score !== null && (
                                        <div className="d-flex justify-content-between fs-13"><span className="text-muted">متوسط الدرجة</span><span>{Number(stats.average_score).toFixed(1)}</span></div>
                                    )}
                                </div>
                            </div>

                            {question.pools?.length > 0 && (
                                <div className="card custom-card form-card mb-4">
                                    <div className="card-header">
                                        <h6 className="mb-0 fw-semibold fs-15"><i className="ri-stack-line me-1 text-primary"></i> مجموعات الأسئلة</h6>
                                    </div>
                                    <div className="card-body d-flex flex-column gap-2">
                                        {question.pools.map((pool) => (
                                            <a key={pool.id} href={route('question-pools.show', pool.id)} className="badge-soft badge-soft-secondary text-decoration-none">{pool.name}</a>
                                        ))}
                                    </div>
                                </div>
                            )}

                            <div className="card custom-card form-card">
                                <div className="card-body d-grid gap-2">
                                    <button type="button" className="btn btn-outline-primary btn-sm" onClick={duplicate}>
                                        <i className="ri-file-copy-line me-1"></i> نسخ السؤال
                                    </button>
                                    <button type="button" className="btn btn-outline-danger btn-sm" onClick={confirmDelete}>
                                        <i className="ri-delete-bin-line me-1"></i> حذف السؤال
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
