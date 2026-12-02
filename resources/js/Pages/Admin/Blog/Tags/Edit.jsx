import { Head, Link, useForm } from '@inertiajs/react';
import AdminLayout from '../../../../Layouts/Admin/AdminLayout';
import PageHeader from '../../../../Components/Admin/PageHeader';
import Alerts from '../../../../Components/Admin/Alerts';
import BlogTagForm from '../../../../Components/Admin/BlogTagForm';

export default function Edit({ tag }) {
    const form = useForm({
        name: tag.name,
        description: tag.description || '',
        color: tag.color || '#6366f1',
        meta_title: tag.meta_title || '',
        meta_description: tag.meta_description || '',
    });

    function submit(e) {
        e.preventDefault();
        form.put(route('admin.blog.tags.update', tag.id));
    }

    return (
        <AdminLayout>
            <Head title="تعديل وسم" />
            <div className="main-content app-content">
                <div className="container-fluid">
                    <Alerts />
                    <PageHeader
                        breadcrumbs={[
                            { label: 'لوحة التحكم', url: route('admin.dashboard'), inertia: true },
                            { label: 'المدونة' },
                            { label: 'الوسوم', url: route('admin.blog.tags.index'), inertia: true },
                            { label: 'تعديل' },
                        ]}
                        title={`تعديل: ${tag.name}`}
                        subtitle="تحديث بيانات الوسم"
                        actions={(
                            <Link href={route('admin.blog.tags.index')} className="btn btn-light border btn-wave">
                                <i className="ri-arrow-right-line me-1"></i> رجوع للقائمة
                            </Link>
                        )}
                    />

                    <form onSubmit={submit}>
                        <BlogTagForm form={form} submitLabel="تحديث الوسم" />
                    </form>
                </div>
            </div>
        </AdminLayout>
    );
}
