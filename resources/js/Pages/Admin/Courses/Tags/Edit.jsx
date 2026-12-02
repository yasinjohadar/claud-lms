import { Head, Link, useForm } from '@inertiajs/react';
import AdminLayout from '../../../../Layouts/Admin/AdminLayout';
import PageHeader from '../../../../Components/Admin/PageHeader';
import Alerts from '../../../../Components/Admin/Alerts';
import CourseTagForm from '../../../../Components/Admin/CourseTagForm';

export default function Edit({ tag }) {
    const form = useForm({
        name: tag.name,
        description: tag.description || '',
        color: tag.color || '#059669',
        order: tag.order,
        is_active: !!tag.is_active,
    });

    function submit(e) {
        e.preventDefault();
        form.put(route('admin.courses.tags.update', tag.id));
    }

    return (
        <AdminLayout>
            <Head title="تعديل تاغ كورسات" />
            <div className="main-content app-content">
                <div className="container-fluid">
                    <Alerts />
                    <PageHeader
                        breadcrumbs={[
                            { label: 'لوحة التحكم', url: route('admin.dashboard'), inertia: true },
                            { label: 'الكورسات' },
                            { label: 'التاغات', url: route('admin.courses.tags.index'), inertia: true },
                            { label: 'تعديل' },
                        ]}
                        title={`تعديل: ${tag.name}`}
                        subtitle="تحديث بيانات التاغ"
                        actions={(
                            <Link href={route('admin.courses.tags.index')} className="btn btn-light border btn-wave">
                                <i className="ri-arrow-right-line me-1"></i> رجوع للقائمة
                            </Link>
                        )}
                    />

                    <form onSubmit={submit}>
                        <CourseTagForm form={form} submitLabel="حفظ" />
                    </form>
                </div>
            </div>
        </AdminLayout>
    );
}
