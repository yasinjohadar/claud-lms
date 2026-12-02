import { Head, Link, useForm } from '@inertiajs/react';
import AdminLayout from '../../../../Layouts/Admin/AdminLayout';
import PageHeader from '../../../../Components/Admin/PageHeader';
import Alerts from '../../../../Components/Admin/Alerts';
import BlogTagForm from '../../../../Components/Admin/BlogTagForm';

export default function Create() {
    const form = useForm({ name: '', description: '', color: '#6366f1', meta_title: '', meta_description: '' });

    function submit(e) {
        e.preventDefault();
        form.post(route('admin.blog.tags.store'));
    }

    return (
        <AdminLayout>
            <Head title="إضافة وسم" />
            <div className="main-content app-content">
                <div className="container-fluid">
                    <Alerts />
                    <PageHeader
                        breadcrumbs={[
                            { label: 'لوحة التحكم', url: route('admin.dashboard'), inertia: true },
                            { label: 'المدونة' },
                            { label: 'الوسوم', url: route('admin.blog.tags.index'), inertia: true },
                            { label: 'إضافة وسم' },
                        ]}
                        title="إضافة وسم جديد"
                        subtitle="أنشئ وسماً جديداً لتصنيف محتوى المقالات"
                        actions={(
                            <Link href={route('admin.blog.tags.index')} className="btn btn-light border btn-wave">
                                <i className="ri-arrow-right-line me-1"></i> رجوع للقائمة
                            </Link>
                        )}
                    />

                    <form onSubmit={submit}>
                        <BlogTagForm form={form} submitLabel="حفظ الوسم" />
                    </form>
                </div>
            </div>
        </AdminLayout>
    );
}
