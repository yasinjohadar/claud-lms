import { Head, Link } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/Admin/AdminLayout';
import PageHeader from '../../../Components/Admin/PageHeader';
import Alerts from '../../../Components/Admin/Alerts';
import StatCardGradient from '../../../Components/Admin/StatCardGradient';

const TYPE_META = {
    multiple_choice_single: { icon: 'ri-radio-button-line', color: 'primary', description: 'سؤال باختيار إجابة واحدة صحيحة من عدة خيارات' },
    multiple_choice_multiple: { icon: 'ri-checkbox-multiple-line', color: 'info', description: 'سؤال باختيار أكثر من إجابة صحيحة' },
    true_false: { icon: 'ri-toggle-line', color: 'success', description: 'سؤال بإجابة صح أو خطأ' },
    short_answer: { icon: 'ri-text', color: 'warning', description: 'إجابة نصية قصيرة يكتبها الطالب' },
    essay: { icon: 'ri-file-text-line', color: 'danger', description: 'إجابة مقالية طويلة تتطلب تصحيحاً يدوياً' },
    matching: { icon: 'ri-links-line', color: 'purple', description: 'مطابقة كل عنصر بما يقابله' },
    fill_blanks: { icon: 'ri-input-cursor-move', color: 'cyan', description: 'ملء الفراغات داخل نص السؤال' },
    ordering: { icon: 'ri-sort-asc', color: 'orange', description: 'ترتيب عناصر بالتسلسل الصحيح' },
    numerical: { icon: 'ri-calculator-line', color: 'primary', description: 'إجابة رقمية مع هامش خطأ مسموح' },
    calculated: { icon: 'ri-function-line', color: 'info', description: 'إجابة رقمية محسوبة من معادلة' },
};

export default function SelectType({ questionTypes, courses }) {
    const manualCount = questionTypes.filter((t) => t.requires_manual_grading).length;

    return (
        <AdminLayout>
            <Head title="إضافة سؤال جديد" />
            <div className="main-content app-content">
                <div className="container-fluid">
                    <Alerts />
                    <PageHeader
                        breadcrumbs={[
                            { label: 'لوحة التحكم', url: route('admin.dashboard'), inertia: true },
                            { label: 'الاختبارات والأسئلة' },
                            { label: 'بنك الأسئلة', url: route('question-bank.index'), inertia: true },
                            { label: 'إضافة سؤال' },
                        ]}
                        title="اختر نوع السؤال"
                        subtitle="حدد نوع السؤال الذي تريد إضافته إلى بنك الأسئلة"
                        actions={(
                            <Link href={route('question-bank.index')} className="btn btn-light border btn-wave">
                                <i className="ri-arrow-right-line me-1"></i> رجوع للقائمة
                            </Link>
                        )}
                    />

                    <div className="row g-3 mb-4">
                        <StatCardGradient variant="purple" icon="ri-question-line" label="أنواع الأسئلة" value={questionTypes.length.toLocaleString()} hint="نوع متاح" />
                        <StatCardGradient variant="green" icon="ri-flashlight-line" label="تصحيح تلقائي" value={(questionTypes.length - manualCount).toLocaleString()} hint="أنواع تُصحَّح آلياً" />
                        <StatCardGradient variant="cyan" icon="ri-user-settings-line" label="تصحيح يدوي" value={manualCount.toLocaleString()} hint="تتطلب مراجعة المعلم" />
                        <StatCardGradient variant="orange" icon="ri-graduation-cap-line" label="الكورسات" value={courses.length.toLocaleString()} hint="كورس منشور" />
                    </div>

                    <div className="row g-3">
                        {questionTypes.map((type) => {
                            const meta = TYPE_META[type.name] || { icon: 'ri-question-line', color: 'secondary', description: '' };
                            return (
                                <div className="col-md-4 col-sm-6" key={type.id}>
                                    <Link
                                        href={route('question-bank.create.type', type.name)}
                                        className="card custom-card form-card h-100 text-decoration-none"
                                        style={{ transition: 'transform 0.15s ease' }}
                                    >
                                        <div className="card-body text-center py-4">
                                            <div className={`d-inline-flex align-items-center justify-content-center rounded-circle bg-${meta.color}-transparent mb-3`} style={{ width: 56, height: 56 }}>
                                                <i className={`${meta.icon} fs-24 text-${meta.color}`}></i>
                                            </div>
                                            <h6 className="fw-bold mb-2">{type.display_name}</h6>
                                            {meta.description && <p className="text-muted fs-13 mb-2">{meta.description}</p>}
                                            <span className={`badge-soft ${type.requires_manual_grading ? 'badge-soft-warning' : 'badge-soft-success'}`}>
                                                {type.requires_manual_grading ? 'تصحيح يدوي' : 'تصحيح تلقائي'}
                                            </span>
                                        </div>
                                    </Link>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
}
