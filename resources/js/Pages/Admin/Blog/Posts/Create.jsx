import { Head, Link, useForm } from '@inertiajs/react';
import AdminLayout from '../../../../Layouts/Admin/AdminLayout';
import PageHeader from '../../../../Components/Admin/PageHeader';
import Alerts from '../../../../Components/Admin/Alerts';
import BlogPostForm from '../../../../Components/Admin/BlogPostForm';

export default function Create({ categories, tags }) {
    const form = useForm({
        title: '', slug: '', excerpt: '', content: '',
        category_id: '', status: 'draft', published_at: '',
        is_featured: false, allow_comments: true, is_indexable: true, is_followable: true,
        meta_title: '', meta_description: '', meta_keywords: '', focus_keyword: '',
        tags: [], featured_image: null, featured_image_alt: '',
    });

    function submit(e) {
        e.preventDefault();
        form.post(route('admin.blog.posts.store'));
    }

    return (
        <AdminLayout>
            <Head title="إضافة مقال جديد" />
            <div className="main-content app-content">
                <div className="container-fluid">
                    <Alerts />
                    <PageHeader
                        breadcrumbs={[
                            { label: 'لوحة التحكم', url: route('admin.dashboard'), inertia: true },
                            { label: 'المدونة' },
                            { label: 'المقالات', url: route('admin.blog.posts.index'), inertia: true },
                            { label: 'إضافة مقال' },
                        ]}
                        title="إضافة مقال جديد"
                        subtitle="إنشاء مقال جديد في المدونة مع إعدادات SEO والنشر"
                        actions={(
                            <Link href={route('admin.blog.posts.index')} className="btn btn-light border btn-wave">
                                <i className="ri-arrow-right-line me-1"></i> رجوع للقائمة
                            </Link>
                        )}
                    />

                    <form onSubmit={submit}>
                        <BlogPostForm form={form} categories={categories} tags={tags} isEdit={false} submitLabel="حفظ المقال" />
                    </form>
                </div>
            </div>
        </AdminLayout>
    );
}
