import { Head, Link, useForm } from '@inertiajs/react';
import AdminLayout from '../../../../Layouts/Admin/AdminLayout';
import PageHeader from '../../../../Components/Admin/PageHeader';
import Alerts from '../../../../Components/Admin/Alerts';
import BlogCategoryForm from '../../../../Components/Admin/BlogCategoryForm';

export default function Create({ parentCategories }) {
    const form = useForm({
        name: '', description: '', icon: '', color: '#6366f1', parent_id: '', order: 0,
        is_active: true, meta_title: '', meta_description: '', meta_keywords: '',
    });

    function submit(e) {
        e.preventDefault();
        form.post(route('admin.blog.categories.store'));
    }

    return (
        <AdminLayout>
            <Head title="إضافة تصنيف" />
            <div className="main-content app-content">
                <div className="container-fluid">
                    <Alerts />
                    <PageHeader
                        breadcrumbs={[
                            { label: 'لوحة التحكم', url: route('admin.dashboard'), inertia: true },
                            { label: 'المدونة' },
                            { label: 'التصنيفات', url: route('admin.blog.categories.index'), inertia: true },
                            { label: 'إضافة تصنيف' },
                        ]}
                        title="إضافة تصنيف جديد"
                        subtitle="أنشئ تصنيفاً جديداً لتنظيم مقالات المدونة"
                        actions={(
                            <Link href={route('admin.blog.categories.index')} className="btn btn-light border btn-wave">
                                <i className="ri-arrow-right-line me-1"></i> رجوع للقائمة
                            </Link>
                        )}
                    />

                    <form onSubmit={submit}>
                        <BlogCategoryForm form={form} parentCategories={parentCategories} submitLabel="حفظ التصنيف" />
                    </form>
                </div>
            </div>
        </AdminLayout>
    );
}
