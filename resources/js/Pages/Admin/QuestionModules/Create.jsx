import { Head, Link, useForm } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/Admin/AdminLayout';
import PageHeader from '../../../Components/Admin/PageHeader';
import Alerts from '../../../Components/Admin/Alerts';
import QuestionModuleForm from '../../../Components/Admin/QuestionModuleForm';

export default function Create({ section, courses }) {
    const form = useForm({
        section_id: section?.id || '',
        title: '', description: '', instructions: '',
        time_limit: 0, attempts_allowed: 1, pass_percentage: 50, sort_order: 0,
        shuffle_questions: false, show_results: true,
        is_published: true, is_visible: true,
        available_from: '', available_until: '',
    });

    function submit(e) {
        e.preventDefault();
        form.post(route('question-modules.store'));
    }

    const cancelUrl = section ? route('admin.courses.edit', section.course.id) : route('question-modules.index');

    return (
        <AdminLayout>
            <Head title="إنشاء وحدة أسئلة جديدة" />
            <div className="main-content app-content">
                <div className="container-fluid">
                    <Alerts />
                    <PageHeader
                        breadcrumbs={section ? [
                            { label: 'لوحة التحكم', url: route('admin.dashboard'), inertia: true },
                            { label: 'الكورسات', url: route('admin.courses.index'), inertia: true },
                            { label: section.course.title, url: route('admin.courses.edit', section.course.id), inertia: true },
                            { label: 'إنشاء وحدة أسئلة' },
                        ] : [
                            { label: 'لوحة التحكم', url: route('admin.dashboard'), inertia: true },
                            { label: 'الاختبارات والأسئلة' },
                            { label: 'وحدات الأسئلة', url: route('question-modules.index'), inertia: true },
                            { label: 'إنشاء وحدة جديدة' },
                        ]}
                        title="إنشاء وحدة أسئلة جديدة"
                        subtitle={section ? `القسم: ${section.title} — ${section.course.title}` : 'أنشئ وحدة أسئلة وأضفها إلى قسم في أحد الكورسات'}
                        actions={(
                            <Link href={route('question-modules.index')} className="btn btn-light border btn-wave">
                                <i className="ri-arrow-right-line me-1"></i> رجوع للقائمة
                            </Link>
                        )}
                    />

                    <form onSubmit={submit}>
                        <QuestionModuleForm form={form} courses={courses} submitLabel="حفظ وإضافة الأسئلة" cancelUrl={cancelUrl} />
                    </form>
                </div>
            </div>
        </AdminLayout>
    );
}
