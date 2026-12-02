import { Head, Link, useForm } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/Admin/AdminLayout';
import PageHeader from '../../../Components/Admin/PageHeader';
import Alerts from '../../../Components/Admin/Alerts';
import QuestionForm, { buildInitialQuestionData, buildQuestionPayload } from '../../../Components/Admin/QuestionBank/QuestionForm';

export default function Edit({ question, courses }) {
    const type = question.question_type;
    const form = useForm(buildInitialQuestionData(type, courses, question));

    function submit(e) {
        e.preventDefault();
        form.transform((data) => buildQuestionPayload(type.name, data));
        form.put(route('question-bank.update', question.id));
    }

    return (
        <AdminLayout>
            <Head title="تعديل السؤال" />
            <div className="main-content app-content">
                <div className="container-fluid">
                    <Alerts />
                    <PageHeader
                        breadcrumbs={[
                            { label: 'لوحة التحكم', url: route('admin.dashboard'), inertia: true },
                            { label: 'الاختبارات والأسئلة' },
                            { label: 'بنك الأسئلة', url: route('question-bank.index'), inertia: true },
                            { label: 'تعديل' },
                        ]}
                        title={`تعديل سؤال: ${type.display_name}`}
                        subtitle="تحديث نص السؤال والإجابة الصحيحة وإعدادات الدرجة"
                        actions={(
                            <Link href={route('question-bank.show', question.id)} className="btn btn-light border btn-wave">
                                <i className="ri-eye-line me-1"></i> عرض السؤال
                            </Link>
                        )}
                    />

                    <form onSubmit={submit}>
                        <QuestionForm type={type} courses={courses} form={form} submitLabel="حفظ التعديلات" backUrl={route('question-bank.show', question.id)} />
                    </form>
                </div>
            </div>
        </AdminLayout>
    );
}
