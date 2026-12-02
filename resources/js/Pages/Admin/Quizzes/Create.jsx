import { Head, Link, useForm } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/Admin/AdminLayout';
import PageHeader from '../../../Components/Admin/PageHeader';
import Alerts from '../../../Components/Admin/Alerts';
import QuizForm from '../../../Components/Admin/QuizForm';

export default function Create({ courses, selectedSection, selectedCourse }) {
    const form = useForm({
        title: '', course_id: selectedCourse?.id || '', lesson_id: '',
        quiz_type: 'graded', sort_order: 0, description: '', instructions: '',
        passing_grade: 60, show_correct_answers_after: 'after_due', feedback_mode: 'after_submission',
        show_grade_immediately: false, allow_review: true, show_correct_answers: true,
        time_limit: '', attempts_allowed: '', shuffle_questions: false, shuffle_answers: false,
        available_from: '', due_date: '', available_until: '',
        is_published: false, is_visible: true,
        section_id: selectedSection?.id || '',
    });

    function submit(e) {
        e.preventDefault();
        form.post(route('quizzes.store'));
    }

    return (
        <AdminLayout>
            <Head title="إضافة اختبار جديد" />
            <div className="main-content app-content">
                <div className="container-fluid">
                    <Alerts />
                    <PageHeader
                        breadcrumbs={[
                            { label: 'لوحة التحكم', url: route('admin.dashboard'), inertia: true },
                            { label: 'الاختبارات', url: route('quizzes.index'), inertia: true },
                            { label: 'إضافة اختبار' },
                        ]}
                        title="إضافة اختبار جديد"
                        subtitle="حدد الكورس ونوع الاختبار، اضبط الدرجات والوقت، ثم انشره للطلاب"
                        actions={(
                            <Link href={route('quizzes.index')} className="btn btn-light border btn-wave">
                                <i className="ri-arrow-right-line me-1"></i> رجوع للقائمة
                            </Link>
                        )}
                    />

                    {selectedSection && (
                        <div className="alert alert-info mb-4">
                            <i className="ri-information-line me-2"></i>
                            <strong>إضافة اختبار للقسم:</strong> {selectedSection.title} — <strong>الكورس:</strong> {selectedCourse?.title}
                        </div>
                    )}

                    <form onSubmit={submit}>
                        <QuizForm form={form} courses={courses} lockCourse={!!selectedSection} submitLabel="حفظ الاختبار" />
                    </form>
                </div>
            </div>
        </AdminLayout>
    );
}
