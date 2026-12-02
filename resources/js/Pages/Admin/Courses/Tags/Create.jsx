import { Head, Link, useForm } from '@inertiajs/react';
import AdminLayout from '../../../../Layouts/Admin/AdminLayout';
import PageHeader from '../../../../Components/Admin/PageHeader';
import Alerts from '../../../../Components/Admin/Alerts';
import CourseTagForm from '../../../../Components/Admin/CourseTagForm';

export default function Create() {
    const form = useForm({ name: '', description: '', color: '#059669', order: 0, is_active: true });

    function submit(e) {
        e.preventDefault();
        form.post(route('admin.courses.tags.store'));
    }

    return (
        <AdminLayout>
            <Head title="إضافة تاغ كورسات" />
            <div className="main-content app-content">
                <div className="container-fluid">
                    <Alerts />
                    <PageHeader
                        breadcrumbs={[
                            { label: 'لوحة التحكم', url: route('admin.dashboard'), inertia: true },
                            { label: 'الكورسات' },
                            { label: 'التاغات', url: route('admin.courses.tags.index'), inertia: true },
                            { label: 'إضافة تاغ' },
                        ]}
                        title="إضافة تاغ جديد"
                        subtitle="أنشئ تاغاً جديداً لتصنيف محتوى الكورسات"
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
