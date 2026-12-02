import { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/Admin/AdminLayout';
import PageHeader from '../../../Components/Admin/PageHeader';
import Alerts from '../../../Components/Admin/Alerts';
import StatCardGradient from '../../../Components/Admin/StatCardGradient';
import { showToast } from '../../../lib/toast';
import { confirmAction } from '../../../lib/confirm';

const DIFFICULTY_LABEL = { easy: 'سهل', medium: 'متوسط', hard: 'صعب', expert: 'خبير' };

export default function Show({ pool, stats }) {
    const [generateCount, setGenerateCount] = useState(Math.min(5, pool.pool_items.length || 1));
    const [generated, setGenerated] = useState(null);
    const [generating, setGenerating] = useState(false);

    const maxCount = Math.max(pool.pool_items.length, 1);
    const totalByType = stats.by_type.reduce((sum, row) => sum + row.count, 0) || 1;
    const totalByDifficulty = stats.by_difficulty.reduce((sum, row) => sum + row.count, 0) || 1;

    function confirmDelete() {
        confirmAction({
            title: 'تأكيد حذف مجموعة الأسئلة',
            message: 'لا يمكن التراجع عن هذا الإجراء.',
            subject: pool.name,
            variant: 'danger',
            confirmText: 'نعم، احذف المجموعة',
            onConfirm: () => new Promise((resolve) => {
                router.delete(route('question-pools.destroy', pool.id), {
                    onSuccess: () => showToast('تم حذف مجموعة الأسئلة بنجاح', 'success'),
                    onFinish: resolve,
                });
            }),
        });
    }

    function duplicate() {
        router.post(route('question-pools.duplicate', pool.id), {}, { onSuccess: () => showToast('تم نسخ المجموعة بنجاح', 'success') });
    }

    async function generatePreview() {
        setGenerating(true);
        try {
            const res = await fetch(route('question-pools.generate-questions', pool.id), {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Accept: 'application/json',
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content,
                },
                body: JSON.stringify({ count: generateCount }),
            });
            const data = await res.json();
            if (data.success) setGenerated(data.questions);
            else showToast(data.message || 'حدث خطأ', 'error');
        } catch {
            showToast('حدث خطأ أثناء التوليد', 'error');
        } finally {
            setGenerating(false);
        }
    }

    return (
        <AdminLayout>
            <Head title={pool.name} />
            <div className="main-content app-content">
                <div className="container-fluid">
                    <Alerts />
                    <PageHeader
                        breadcrumbs={[
                            { label: 'لوحة التحكم', url: route('admin.dashboard'), inertia: true },
                            { label: 'الاختبارات والأسئلة' },
                            { label: 'مجموعات الأسئلة', url: route('question-pools.index'), inertia: true },
                            { label: pool.name },
                        ]}
                        title={pool.name}
                        subtitle={pool.course?.title || 'بدون كورس'}
                        actions={(
                            <div className="d-flex gap-2">
                                <Link href={route('question-pools.edit', pool.id)} className="btn btn-primary btn-wave">
                                    <i className="ri-pencil-line me-1"></i> تعديل
                                </Link>
                                <Link href={route('question-pools.index')} className="btn btn-light border btn-wave">
                                    <i className="ri-arrow-right-line me-1"></i> رجوع للقائمة
                                </Link>
                            </div>
                        )}
                    />

                    <div className="row g-3 mb-4">
                        <StatCardGradient variant="purple" icon="ri-question-line" label="إجمالي الأسئلة" value={stats.total_questions.toLocaleString()} hint="سؤال في المجموعة" />
                        <StatCardGradient variant="green" icon="ri-award-line" label="إجمالي الدرجات" value={Number(stats.total_points).toFixed(1)} hint={`متوسط ${Number(stats.average_points || 0).toFixed(1)}`} />
                        <StatCardGradient variant="cyan" icon="ri-file-list-3-line" label="الاختبارات المستخدمة" value={(pool.quizzes || []).length.toLocaleString()} hint="اختبار يسحب من هذه المجموعة" />
                    </div>

                    <div className="row">
                        <div className="col-lg-8">
                            {pool.description && (
                                <div className="card custom-card form-card mb-4">
                                    <div className="card-body">{pool.description}</div>
                                </div>
                            )}

                            <div className="card custom-card data-table-card mb-4">
                                <div className="card-header d-flex align-items-center gap-2">
                                    <span className="fw-bold fs-16">الأسئلة</span>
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
                                                <thead><tr><th style={{ width: 50 }}>#</th><th>السؤال</th><th>النوع</th><th>الصعوبة</th><th>الدرجة</th></tr></thead>
                                                <tbody>
                                                    {pool.pool_items.map((item, i) => (
                                                        <tr key={item.id}>
                                                            <td className="text-muted">{i + 1}</td>
                                                            <td><span dangerouslySetInnerHTML={{ __html: item.question?.question_text || '' }} /></td>
                                                            <td><span className="badge-soft badge-soft-info">{item.question?.question_type?.display_name}</span></td>
                                                            <td>{DIFFICULTY_LABEL[item.question?.difficulty_level] || item.question?.difficulty_level}</td>
                                                            <td><span className="badge-soft badge-soft-success">{item.question?.default_grade}</span></td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {stats.by_type.length > 0 && (
                                <div className="card custom-card form-card">
                                    <div className="card-header">
                                        <h6 className="mb-0 fw-semibold fs-15"><i className="ri-pie-chart-line me-1 text-primary"></i> توزيع الأسئلة حسب النوع</h6>
                                    </div>
                                    <div className="card-body">
                                        {stats.by_type.map((row) => (
                                            <div className="mb-3" key={row.display_name}>
                                                <div className="d-flex justify-content-between mb-1 fs-13">
                                                    <span>{row.display_name}</span>
                                                    <span className="text-muted">{row.count} ({Math.round((row.count / totalByType) * 100)}%)</span>
                                                </div>
                                                <div className="progress" style={{ height: 6 }}>
                                                    <div className="progress-bar bg-primary" style={{ width: `${(row.count / totalByType) * 100}%` }}></div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>

                        <div className="col-lg-4">
                            {stats.by_difficulty.length > 0 && (
                                <div className="card custom-card form-card mb-4">
                                    <div className="card-header">
                                        <h6 className="mb-0 fw-semibold fs-15"><i className="ri-bar-chart-2-line me-1 text-primary"></i> توزيع الصعوبة</h6>
                                    </div>
                                    <div className="card-body">
                                        {stats.by_difficulty.map((row) => (
                                            <div className="mb-3" key={row.difficulty}>
                                                <div className="d-flex justify-content-between mb-1 fs-13">
                                                    <span>{DIFFICULTY_LABEL[row.difficulty] || row.difficulty}</span>
                                                    <span className="text-muted">{row.count}</span>
                                                </div>
                                                <div className="progress" style={{ height: 6 }}>
                                                    <div className="progress-bar bg-info" style={{ width: `${(row.count / totalByDifficulty) * 100}%` }}></div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            <div className="card custom-card form-card mb-4">
                                <div className="card-header">
                                    <h6 className="mb-0 fw-semibold fs-15"><i className="ri-shuffle-line me-1 text-primary"></i> معاينة سحب عشوائي</h6>
                                </div>
                                <div className="card-body">
                                    <div className="input-group mb-2">
                                        <span className="input-group-text">العدد</span>
                                        <input type="number" min={1} max={maxCount} className="form-control" value={generateCount} onChange={(e) => setGenerateCount(Number(e.target.value))} />
                                    </div>
                                    <button type="button" className="btn btn-outline-primary btn-sm w-100" disabled={generating} onClick={generatePreview}>
                                        <i className="ri-shuffle-line me-1"></i> {generating ? 'جارٍ السحب...' : 'سحب عشوائي'}
                                    </button>
                                    {generated && (
                                        <ul className="list-group mt-3">
                                            {generated.map((item) => (
                                                <li className="list-group-item fs-13" key={item.id}>
                                                    <span dangerouslySetInnerHTML={{ __html: item.question?.question_text || '' }} />
                                                </li>
                                            ))}
                                        </ul>
                                    )}
                                </div>
                            </div>

                            {pool.quizzes?.length > 0 && (
                                <div className="card custom-card form-card mb-4">
                                    <div className="card-header">
                                        <h6 className="mb-0 fw-semibold fs-15"><i className="ri-file-list-3-line me-1 text-primary"></i> الاختبارات المستخدمة</h6>
                                    </div>
                                    <div className="card-body d-flex flex-column gap-2">
                                        {pool.quizzes.map((quiz) => (
                                            <Link key={quiz.id} href={route('quizzes.show', quiz.id)} className="badge-soft badge-soft-secondary text-decoration-none">{quiz.title}</Link>
                                        ))}
                                    </div>
                                </div>
                            )}

                            <div className="card custom-card form-card">
                                <div className="card-body d-grid gap-2">
                                    <button type="button" className="btn btn-outline-primary btn-sm" onClick={duplicate}>
                                        <i className="ri-file-copy-line me-1"></i> نسخ المجموعة
                                    </button>
                                    <button type="button" className="btn btn-outline-danger btn-sm" onClick={confirmDelete}>
                                        <i className="ri-delete-bin-line me-1"></i> حذف المجموعة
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
