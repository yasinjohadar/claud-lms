import { Head, Link, useForm } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/Admin/AdminLayout';
import PageHeader from '../../../Components/Admin/PageHeader';
import Alerts from '../../../Components/Admin/Alerts';
import QuestionForm, { buildInitialQuestionData, buildQuestionPayload } from '../../../Components/Admin/QuestionBank/QuestionForm';

export default function Create({ questionType, courses, selectedCourseId }) {
    const form = useForm(buildInitialQuestionData(questionType, courses, null, selectedCourseId));

    function submit(e) {
        e.preventDefault();
        form.transform((data) => buildQuestionPayload(questionType.name, data));
        form.post(route('question-bank.store'));
    }

    return (
        <AdminLayout>
            <Head title={`إضافة سؤال — ${questionType.display_name}`} />
            <div className="main-content app-content">
                <div className="container-fluid">
                    <Alerts />
                    <PageHeader
                        breadcrumbs={[
                            { label: 'لوحة التحكم', url: route('admin.dashboard'), inertia: true },
                            { label: 'الاختبارات والأسئلة' },
                            { label: 'بنك الأسئلة', url: route('question-bank.index'), inertia: true },
                            { label: questionType.display_name },
                        ]}
                        title={`إضافة سؤال: ${questionType.display_name}`}
                        subtitle="أدخل نص السؤال والإجابة الصحيحة وإعدادات الدرجة"
                        actions={(
                            <Link href={route('question-bank.create')} className="btn btn-light border btn-wave">
                                <i className="ri-arrow-right-line me-1"></i> اختيار نوع آخر
                            </Link>
                        )}
                    />

                    <form onSubmit={submit}>
                        <QuestionForm type={questionType} courses={courses} form={form} submitLabel="حفظ السؤال" backUrl={route('question-bank.index')} />
                    </form>
                </div>
            </div>
        </AdminLayout>
    );
}
