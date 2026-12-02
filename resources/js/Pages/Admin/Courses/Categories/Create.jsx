import { Head, Link, useForm } from '@inertiajs/react';
import AdminLayout from '../../../../Layouts/Admin/AdminLayout';
import PageHeader from '../../../../Components/Admin/PageHeader';
import Alerts from '../../../../Components/Admin/Alerts';
import CourseCategoryForm from '../../../../Components/Admin/CourseCategoryForm';

export default function Create({ parentCategories }) {
    const form = useForm({
        name: '', description: '', icon: '', color: '#059669', order: 0,
        parent_id: '', is_active: true, is_featured: false,
    });

    function submit(e) {
        e.preventDefault();
        form.post(route('admin.courses.categories.store'));
    }

    return (
        <AdminLayout>
            <Head title="إضافة تصنيف كورسات" />
            <div className="main-content app-content">
                <div className="container-fluid">
                    <Alerts />
                    <PageHeader
                        breadcrumbs={[
                            { label: 'لوحة التحكم', url: route('admin.dashboard'), inertia: true },
                            { label: 'الكورسات' },
                            { label: 'التصنيفات', url: route('admin.courses.categories.index'), inertia: true },
                            { label: 'إضافة تصنيف' },
                        ]}
                        title="إضافة تصنيف جديد"
                        subtitle="أنشئ تصنيفاً جديداً لتنظيم الكورسات"
                        actions={(
                            <Link href={route('admin.courses.categories.index')} className="btn btn-light border btn-wave">
                                <i className="ri-arrow-right-line me-1"></i> رجوع للقائمة
                            </Link>
                        )}
                    />

                    <form onSubmit={submit}>
                        <CourseCategoryForm form={form} parentCategories={parentCategories} submitLabel="حفظ" />
                    </form>
                </div>
            </div>
        </AdminLayout>
    );
}
