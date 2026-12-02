import { Head, Link, useForm } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/Admin/AdminLayout';
import PageHeader from '../../../Components/Admin/PageHeader';
import Alerts from '../../../Components/Admin/Alerts';
import QuizForm from '../../../Components/Admin/QuizForm';

function toDatetimeLocal(value) {
    if (!value) return '';
    const date = new Date(value);
    const pad = (n) => String(n).padStart(2, '0');
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export default function Edit({ quiz, courses, lessons }) {
    const form = useForm({
        title: quiz.title,
        course_id: quiz.course_id || '',
        lesson_id: quiz.lesson_id || '',
        quiz_type: quiz.quiz_type,
        sort_order: quiz.sort_order,
        description: quiz.description || '',
        instructions: quiz.instructions || '',
        passing_grade: quiz.passing_grade,
        show_correct_answers_after: quiz.show_correct_answers_after,
        feedback_mode: quiz.feedback_mode,
        show_grade_immediately: !!quiz.show_grade_immediately,
        allow_review: !!quiz.allow_review,
        show_correct_answers: !!quiz.show_correct_answers,
        time_limit: quiz.time_limit || '',
        attempts_allowed: quiz.attempts_allowed || '',
        shuffle_questions: !!quiz.shuffle_questions,
        shuffle_answers: !!quiz.shuffle_answers,
        available_from: toDatetimeLocal(quiz.available_from),
        due_date: toDatetimeLocal(quiz.due_date),
        available_until: toDatetimeLocal(quiz.available_until),
        is_published: !!quiz.is_published,
        is_visible: !!quiz.is_visible,
    });

    function submit(e) {
        e.preventDefault();
        form.put(route('quizzes.update', quiz.id));
    }

    return (
        <AdminLayout>
            <Head title="تعديل الاختبار" />
            <div className="main-content app-content">
                <div className="container-fluid">
                    <Alerts />
                    <PageHeader
                        breadcrumbs={[
                            { label: 'لوحة التحكم', url: route('admin.dashboard'), inertia: true },
                            { label: 'الاختبارات', url: route('quizzes.index'), inertia: true },
                            { label: quiz.title.length > 30 ? `${quiz.title.slice(0, 30)}…` : quiz.title, url: route('quizzes.show', quiz.id), inertia: true },
                            { label: 'تعديل' },
                        ]}
                        title={quiz.title}
                        subtitle="حدّث بيانات الاختبار، إعدادات الدرجات، المواعيد وخيارات النشر"
                        actions={(
                            <Link href={route('quizzes.show', quiz.id)} className="btn btn-light border btn-wave">
                                <i className="ri-eye-line me-1"></i> عرض الاختبار
                            </Link>
                        )}
                    />

                    <form onSubmit={submit}>
                        <QuizForm form={form} courses={courses} initialLessons={lessons} submitLabel="حفظ التعديلات" />
                    </form>
                </div>
            </div>
        </AdminLayout>
    );
}
