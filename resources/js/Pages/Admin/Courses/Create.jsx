import { Head, Link, useForm } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/Admin/AdminLayout';
import PageHeader from '../../../Components/Admin/PageHeader';
import Alerts from '../../../Components/Admin/Alerts';
import CourseForm from '../../../Components/Admin/CourseForm';

export default function Create({ categories, tags, instructors }) {
    const form = useForm({
        title: '', slug: '', excerpt: '', description: '',
        course_category_id: '', instructor_id: '', level: 'beginner',
        price: 0, compare_at_price: '', rating_avg: 0, students_count: 0,
        badge: '', icon: '', thumbnail: null, remove_thumbnail: false,
        what_you_learn: '', requirements: '',
        tags: [], status: 'draft', is_featured: false,
    });

    function submit(e) {
        e.preventDefault();
        form.post(route('admin.courses.store'));
    }

    return (
        <AdminLayout>
            <Head title="إضافة كورس جديد" />
            <div className="main-content app-content">
                <div className="container-fluid">
                    <Alerts />
                    <PageHeader
                        breadcrumbs={[
                            { label: 'لوحة التحكم', url: route('admin.dashboard'), inertia: true },
                            { label: 'الكورسات', url: route('admin.courses.index'), inertia: true },
                            { label: 'إضافة كورس' },
                        ]}
                        title="إضافة كورس جديد"
                        subtitle="أنشئ كورساً جديداً على المنصة"
                        actions={(
                            <Link href={route('admin.courses.index')} className="btn btn-light border btn-wave">
                                <i className="ri-arrow-right-line me-1"></i> رجوع للقائمة
                            </Link>
                        )}
                    />

                    <form onSubmit={submit}>
                        <CourseForm form={form} categories={categories} instructors={instructors} tags={tags} submitLabel="حفظ الكورس" />
                    </form>
                </div>
            </div>
        </AdminLayout>
    );
}
