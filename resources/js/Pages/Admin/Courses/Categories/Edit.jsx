import { Head, Link, useForm } from '@inertiajs/react';
import AdminLayout from '../../../../Layouts/Admin/AdminLayout';
import PageHeader from '../../../../Components/Admin/PageHeader';
import Alerts from '../../../../Components/Admin/Alerts';
import CourseCategoryForm from '../../../../Components/Admin/CourseCategoryForm';

export default function Edit({ category, parentCategories }) {
    const form = useForm({
        name: category.name,
        description: category.description || '',
        icon: category.icon || '',
        color: category.color || '#059669',
        order: category.order,
        parent_id: category.parent_id || '',
        is_active: !!category.is_active,
        is_featured: !!category.is_featured,
    });

    function submit(e) {
        e.preventDefault();
        form.put(route('admin.courses.categories.update', category.id));
    }

    return (
        <AdminLayout>
            <Head title="تعديل تصنيف كورسات" />
            <div className="main-content app-content">
                <div className="container-fluid">
                    <Alerts />
                    <PageHeader
                        breadcrumbs={[
                            { label: 'لوحة التحكم', url: route('admin.dashboard'), inertia: true },
                            { label: 'الكورسات' },
                            { label: 'التصنيفات', url: route('admin.courses.categories.index'), inertia: true },
                            { label: 'تعديل' },
                        ]}
                        title={`تعديل: ${category.name}`}
                        subtitle="تحديث بيانات التصنيف"
                        actions={(
                            <Link href={route('admin.courses.categories.index')} className="btn btn-light border btn-wave">
                                <i className="ri-arrow-right-line me-1"></i> رجوع للقائمة
                            </Link>
                        )}
                    />

                    <form onSubmit={submit}>
                        <CourseCategoryForm form={form} parentCategories={parentCategories} currentId={category.id} submitLabel="حفظ" />
                    </form>
                </div>
            </div>
        </AdminLayout>
    );
}
