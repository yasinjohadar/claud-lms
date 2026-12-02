import { Head, Link, useForm } from '@inertiajs/react';
import AdminLayout from '../../../../Layouts/Admin/AdminLayout';
import PageHeader from '../../../../Components/Admin/PageHeader';
import Alerts from '../../../../Components/Admin/Alerts';
import BlogPostForm from '../../../../Components/Admin/BlogPostForm';
import { showToast } from '../../../../lib/toast';

const hasFrontendShowRoute = typeof route === 'function' && route().has('blog.show');

function toDatetimeLocal(value) {
    if (!value) return '';
    const date = new Date(value);
    const pad = (n) => String(n).padStart(2, '0');
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export default function Edit({ post, categories, tags }) {
    const form = useForm({
        title: post.title,
        slug: post.slug,
        excerpt: post.excerpt || '',
        content: post.content || '',
        category_id: post.blog_category_id || '',
        status: post.status,
        published_at: toDatetimeLocal(post.published_at),
        is_featured: !!post.is_featured,
        allow_comments: !!post.allow_comments,
        is_indexable: !!post.is_indexable,
        is_followable: !!post.is_followable,
        meta_title: post.meta_title || '',
        meta_description: post.meta_description || '',
        meta_keywords: post.meta_keywords || '',
        focus_keyword: post.focus_keyword || '',
        tags: post.tags.map((t) => t.id),
        featured_image: null,
        featured_image_alt: post.featured_image_alt || '',
    });

    function submit(e) {
        e.preventDefault();
        form.put(route('admin.blog.posts.update', post.id));
    }

    async function deleteExistingImage() {
        try {
            const res = await fetch(route('admin.blog.posts.delete-featured-image', post.id), {
                method: 'DELETE',
                headers: {
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content,
                    Accept: 'application/json',
                },
            });
            const data = await res.json();
            if (!res.ok || !data.success) {
                showToast(data.message || 'حدث خطأ أثناء حذف الصورة', 'error');
                return false;
            }
            showToast(data.message || 'تم حذف الصورة البارزة', 'success');
            return true;
        } catch {
            showToast('حدث خطأ أثناء حذف الصورة', 'error');
            return false;
        }
    }

    const statsCard = (
        <div className="card custom-card form-card mb-4">
            <div className="card-header">
                <h6 className="mb-0 fw-semibold fs-15"><i className="ri-bar-chart-2-line me-1 text-primary"></i> إحصائيات المقال</h6>
            </div>
            <div className="card-body">
                <div className="row g-3 text-center">
                    <div className="col-6 col-md-3">
                        <div className="p-3 bg-light rounded">
                            <i className="ri-eye-line fs-24 text-primary"></i>
                            <h5 className="mt-2 mb-0">{post.views_count.toLocaleString()}</h5>
                            <small className="text-muted">مشاهدة</small>
                        </div>
                    </div>
                    <div className="col-6 col-md-3">
                        <div className="p-3 bg-light rounded">
                            <i className="ri-time-line fs-24 text-info"></i>
                            <h5 className="mt-2 mb-0">{post.reading_time || 0}</h5>
                            <small className="text-muted">دقيقة قراءة</small>
                        </div>
                    </div>
                    <div className="col-6 col-md-3">
                        <div className="p-3 bg-light rounded">
                            <i className="ri-share-line fs-24 text-success"></i>
                            <h5 className="mt-2 mb-0">{post.shares_count || 0}</h5>
                            <small className="text-muted">مشاركة</small>
                        </div>
                    </div>
                    <div className="col-6 col-md-3">
                        <div className="p-3 bg-light rounded">
                            <i className="ri-chat-3-line fs-24 text-warning"></i>
                            <h5 className="mt-2 mb-0">{post.comments_count || 0}</h5>
                            <small className="text-muted">تعليق</small>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );

    return (
        <AdminLayout>
            <Head title="تعديل المقال" />
            <div className="main-content app-content">
                <div className="container-fluid">
                    <Alerts />
                    <PageHeader
                        breadcrumbs={[
                            { label: 'لوحة التحكم', url: route('admin.dashboard'), inertia: true },
                            { label: 'المدونة' },
                            { label: 'المقالات', url: route('admin.blog.posts.index'), inertia: true },
                            { label: 'تعديل' },
                        ]}
                        title={`تعديل: ${post.title}`}
                        subtitle="تحديث بيانات المقال وإعدادات SEO والنشر"
                        actions={(
                            <div className="d-flex gap-2">
                                {post.status === 'published' && hasFrontendShowRoute && (
                                    <a href={route('blog.show', post.slug)} target="_blank" rel="noopener" className="btn btn-light border btn-wave">
                                        <i className="ri-eye-line me-1"></i> عرض المقال
                                    </a>
                                )}
                                <Link href={route('admin.blog.posts.index')} className="btn btn-light border btn-wave">
                                    <i className="ri-arrow-right-line me-1"></i> رجوع للقائمة
                                </Link>
                            </div>
                        )}
                    />

                    <form onSubmit={submit}>
                        <BlogPostForm
                            form={form} categories={categories} tags={tags} isEdit
                            existingImageUrl={post.featured_image_url}
                            onDeleteImage={deleteExistingImage}
                            statsCard={statsCard}
                            submitLabel="تحديث المقال"
                        />
                    </form>
                </div>
            </div>
        </AdminLayout>
    );
}
