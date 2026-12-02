import { Head, Link, useForm } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/Admin/AdminLayout';
import PageHeader from '../../../Components/Admin/PageHeader';
import Alerts from '../../../Components/Admin/Alerts';
import QuestionModuleForm from '../../../Components/Admin/QuestionModuleForm';

function toDatetimeLocal(value) {
    if (!value) return '';
    const date = new Date(value);
    const pad = (n) => String(n).padStart(2, '0');
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export default function Edit({ questionModule }) {
    const section = questionModule.module?.section;
    const course = questionModule.module?.course;

    const form = useForm({
        title: questionModule.title,
        description: questionModule.description || '',
        instructions: questionModule.instructions || '',
        time_limit: questionModule.time_limit ?? 0,
        attempts_allowed: questionModule.attempts_allowed ?? 1,
        pass_percentage: questionModule.pass_percentage ?? 50,
        sort_order: questionModule.sort_order ?? 0,
        shuffle_questions: !!questionModule.shuffle_questions,
        show_results: !!questionModule.show_results,
        is_published: !!questionModule.is_published,
        is_visible: !!questionModule.is_visible,
        available_from: toDatetimeLocal(questionModule.available_from),
        available_until: toDatetimeLocal(questionModule.available_until),
    });

    function submit(e) {
        e.preventDefault();
        form.put(route('question-modules.update', questionModule.id));
    }

    return (
        <AdminLayout>
            <Head title="تعديل وحدة الأسئلة" />
            <div className="main-content app-content">
                <div className="container-fluid">
                    <Alerts />
                    <PageHeader
                        breadcrumbs={[
                            { label: 'لوحة التحكم', url: route('admin.dashboard'), inertia: true },
                            { label: 'الاختبارات والأسئلة' },
                            { label: 'وحدات الأسئلة', url: route('question-modules.index'), inertia: true },
                            { label: 'تعديل' },
                        ]}
                        title={questionModule.title}
                        subtitle={course ? `${course.title}${section ? ' — ' + section.title : ''}` : 'تحديث بيانات وحدة الأسئلة'}
                        actions={(
                            <div className="d-flex gap-2">
                                <Link href={route('question-modules.manage-questions', questionModule.id)} className="btn btn-success btn-wave">
                                    <i className="ri-list-check-2 me-1"></i> إدارة الأسئلة
                                </Link>
                                <Link href={route('question-modules.show', questionModule.id)} className="btn btn-light border btn-wave">
                                    <i className="ri-eye-line me-1"></i> عرض
                                </Link>
                            </div>
                        )}
                    />

                    <form onSubmit={submit}>
                        <QuestionModuleForm form={form} submitLabel="حفظ التعديلات" cancelUrl={route('question-modules.show', questionModule.id)} />
                    </form>
                </div>
            </div>
        </AdminLayout>
    );
}
