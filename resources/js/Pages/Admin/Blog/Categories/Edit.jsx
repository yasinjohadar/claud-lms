import { Head, Link, useForm } from '@inertiajs/react';
import AdminLayout from '../../../../Layouts/Admin/AdminLayout';
import PageHeader from '../../../../Components/Admin/PageHeader';
import Alerts from '../../../../Components/Admin/Alerts';
import BlogCategoryForm from '../../../../Components/Admin/BlogCategoryForm';

export default function Edit({ category, parentCategories }) {
    const form = useForm({
        name: category.name,
        description: category.description || '',
        icon: category.icon || '',
        color: category.color || '#6366f1',
        parent_id: category.parent_id || '',
        order: category.order,
        is_active: !!category.is_active,
        meta_title: category.meta_title || '',
        meta_description: category.meta_description || '',
        meta_keywords: category.meta_keywords || '',
    });

    function submit(e) {
        e.preventDefault();
        form.put(route('admin.blog.categories.update', category.id));
    }

    return (
        <AdminLayout>
            <Head title="تعديل تصنيف" />
            <div className="main-content app-content">
                <div className="container-fluid">
                    <Alerts />
                    <PageHeader
                        breadcrumbs={[
                            { label: 'لوحة التحكم', url: route('admin.dashboard'), inertia: true },
                            { label: 'المدونة' },
                            { label: 'التصنيفات', url: route('admin.blog.categories.index'), inertia: true },
                            { label: 'تعديل' },
                        ]}
                        title={`تعديل: ${category.name}`}
                        subtitle="تحديث بيانات التصنيف وإعدادات SEO"
                        actions={(
                            <Link href={route('admin.blog.categories.index')} className="btn btn-light border btn-wave">
                                <i className="ri-arrow-right-line me-1"></i> رجوع للقائمة
                            </Link>
                        )}
                    />

                    <form onSubmit={submit}>
                        <BlogCategoryForm form={form} parentCategories={parentCategories} currentId={category.id} submitLabel="تحديث التصنيف" />
                    </form>
                </div>
            </div>
        </AdminLayout>
    );
}
