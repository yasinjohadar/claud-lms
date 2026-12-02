import { useRef, useState } from 'react';
import TinyMceEditor from './TinyMceEditor';

function generateSlug(text) {
    if (!text) return '';
    const slug = text.toString().trim()
        .replace(/\s+/g, '-')
        .replace(/[^؀-ۿݐ-ݿࢠ-ࣿﭐ-﷿ﹰ-﻿a-zA-Z0-9-]/g, '')
        .replace(/-+/g, '-')
        .replace(/^-+/, '')
        .replace(/-+$/, '');
    return slug || `post-${Date.now()}`;
}

// Shared field set for Blog/Posts/Create.jsx and Edit.jsx — mirrors
// admin/blog/posts/{create,edit}.blade.php.
export default function BlogPostForm({ form, categories, tags, isEdit, existingImageUrl, onDeleteImage, statsCard, submitLabel }) {
    const { data, setData, errors } = form;
    const [preview, setPreview] = useState(null);
    const [imageRemoved, setImageRemoved] = useState(false);
    const slugEditedRef = useRef(isEdit);

    function handleTitleChange(value) {
        setData('title', value);
        if (!slugEditedRef.current) {
            setData('slug', generateSlug(value));
        }
    }

    function handleSlugChange(value) {
        slugEditedRef.current = true;
        setData('slug', value);
    }

    function regenerateSlug() {
        slugEditedRef.current = false;
        setData('slug', generateSlug(data.title));
    }

    function handleImageChange(e) {
        const file = e.target.files?.[0];
        if (!file) return;
        setData('featured_image', file);
        setImageRemoved(false);
        const reader = new FileReader();
        reader.onload = (ev) => setPreview(ev.target.result);
        reader.readAsDataURL(file);
    }

    function toggleTag(id, checked) {
        const current = data.tags || [];
        setData('tags', checked ? [...current, id] : current.filter((t) => t !== id));
    }

    async function handleDeleteExistingImage() {
        if (!onDeleteImage) return;
        const ok = await onDeleteImage();
        if (ok) setImageRemoved(true);
    }

    const showExistingImage = isEdit && existingImageUrl && !imageRemoved && !preview;

    return (
        <div className="row g-4">
            <div className="col-lg-8">
                <div className="card custom-card form-card mb-4">
                    <div className="card-header">
                        <h6 className="mb-0 fw-semibold fs-15"><i className="ri-file-text-line me-1 text-primary"></i> المعلومات الأساسية</h6>
                    </div>
                    <div className="card-body">
                        <div className="mb-3">
                            <label className="form-label fw-semibold">عنوان المقال <span className="text-danger">*</span></label>
                            <input
                                type="text" className={`form-control form-input-enhanced ${errors.title ? 'is-invalid' : ''}`}
                                value={data.title} onChange={(e) => handleTitleChange(e.target.value)} placeholder="أدخل عنوان المقال"
                            />
                            {errors.title && <div className="invalid-feedback">{errors.title}</div>}
                        </div>

                        <div className="mb-3">
                            <label className="form-label fw-semibold">الرابط (Slug) <span className="text-danger">*</span></label>
                            <div className="input-group slug-input-group">
                                <input
                                    type="text" dir="ltr" className={`form-control form-input-enhanced ${errors.slug ? 'is-invalid' : ''}`}
                                    value={data.slug} onChange={(e) => handleSlugChange(e.target.value)} placeholder="article-slug"
                                />
                                <button type="button" className="btn btn-light border" onClick={regenerateSlug}>
                                    <i className="ri-magic-line me-1"></i> توليد تلقائي
                                </button>
                            </div>
                            <small className="text-muted fs-12 d-block mt-1">
                                <i className="ri-link me-1"></i> يُولَّد تلقائياً من العنوان — يدعم العربية والإنجليزية
                            </small>
                            {errors.slug && <div className="invalid-feedback d-block">{errors.slug}</div>}
                        </div>

                        <div className="mb-3">
                            <label className="form-label fw-semibold">المقتطف</label>
                            <textarea
                                rows={3} className={`form-control form-input-enhanced ${errors.excerpt ? 'is-invalid' : ''}`}
                                placeholder="نبذة مختصرة تظهر في قوائم المقالات"
                                value={data.excerpt || ''} onChange={(e) => setData('excerpt', e.target.value)}
                            />
                            {errors.excerpt && <div className="invalid-feedback">{errors.excerpt}</div>}
                        </div>

                        <div className="mb-0">
                            <label className="form-label fw-semibold">المحتوى <span className="text-danger">*</span></label>
                            <TinyMceEditor id="content" value={data.content} onChange={(html) => setData('content', html)} />
                            {errors.content && <div className="invalid-feedback d-block">{errors.content}</div>}
                        </div>
                    </div>
                </div>

                {statsCard}

                <div className="card custom-card form-card">
                    <div className="card-header">
                        <h6 className="mb-0 fw-semibold fs-15"><i className="ri-search-line me-1 text-primary"></i> إعدادات SEO</h6>
                    </div>
                    <div className="card-body">
                        <div className="row g-3">
                            <div className="col-12">
                                <label className="form-label fw-semibold">عنوان SEO (Meta Title)</label>
                                <input
                                    type="text" maxLength={255} className="form-control form-input-enhanced" placeholder="يُستخدم عنوان المقال إن تُرك فارغاً"
                                    value={data.meta_title || ''} onChange={(e) => setData('meta_title', e.target.value)}
                                />
                            </div>
                            <div className="col-12">
                                <label className="form-label fw-semibold">وصف SEO (Meta Description)</label>
                                <textarea
                                    rows={2} className="form-control form-input-enhanced" placeholder="150–160 حرف"
                                    value={data.meta_description || ''} onChange={(e) => setData('meta_description', e.target.value)}
                                />
                            </div>
                            <div className="col-md-6">
                                <label className="form-label fw-semibold">الكلمات المفتاحية</label>
                                <input
                                    type="text" className="form-control form-input-enhanced" placeholder="افصل بفاصلة"
                                    value={data.meta_keywords || ''} onChange={(e) => setData('meta_keywords', e.target.value)}
                                />
                            </div>
                            <div className="col-md-6">
                                <label className="form-label fw-semibold">الكلمة المفتاحية الرئيسية</label>
                                <input
                                    type="text" className="form-control form-input-enhanced"
                                    value={data.focus_keyword || ''} onChange={(e) => setData('focus_keyword', e.target.value)}
                                />
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="col-lg-4">
                <div className="sidebar-sticky">
                    <div className="card custom-card form-card mb-4">
                        <div className="card-header">
                            <h6 className="mb-0 fw-semibold fs-15"><i className="ri-send-plane-line me-1 text-primary"></i> إعدادات النشر</h6>
                        </div>
                        <div className="card-body">
                            <div className="mb-3">
                                <label className="form-label fw-semibold">الحالة <span className="text-danger">*</span></label>
                                <select className="form-select form-input-enhanced" value={data.status} onChange={(e) => setData('status', e.target.value)}>
                                    <option value="draft">مسودة</option>
                                    <option value="published">منشور</option>
                                    <option value="scheduled">مجدول</option>
                                </select>
                            </div>
                            <div className="mb-3">
                                <label className="form-label fw-semibold">تاريخ النشر</label>
                                <input
                                    type="datetime-local" className="form-control form-input-enhanced"
                                    value={data.published_at || ''} onChange={(e) => setData('published_at', e.target.value)}
                                />
                                <small className="text-muted fs-12">اتركه فارغاً للنشر الفوري</small>
                            </div>
                            <div className="seo-options-panel mb-0">
                                <div className="seo-option-item">
                                    <input className="form-check-input mt-1" type="checkbox" id="is_featured" checked={!!data.is_featured} onChange={(e) => setData('is_featured', e.target.checked)} />
                                    <label className="form-check-label" htmlFor="is_featured"><i className="ri-star-line me-1 text-warning"></i> مقال مميز</label>
                                </div>
                                <div className="seo-option-item">
                                    <input className="form-check-input mt-1" type="checkbox" id="allow_comments" checked={!!data.allow_comments} onChange={(e) => setData('allow_comments', e.target.checked)} />
                                    <label className="form-check-label" htmlFor="allow_comments"><i className="ri-chat-3-line me-1"></i> السماح بالتعليقات</label>
                                </div>
                                <div className="seo-option-item">
                                    <input className="form-check-input mt-1" type="checkbox" id="is_indexable" checked={!!data.is_indexable} onChange={(e) => setData('is_indexable', e.target.checked)} />
                                    <label className="form-check-label" htmlFor="is_indexable"><i className="ri-search-eye-line me-1"></i> قابل للفهرسة (Index)</label>
                                </div>
                                <div className="seo-option-item">
                                    <input className="form-check-input mt-1" type="checkbox" id="is_followable" checked={!!data.is_followable} onChange={(e) => setData('is_followable', e.target.checked)} />
                                    <label className="form-check-label" htmlFor="is_followable"><i className="ri-links-line me-1"></i> قابل للمتابعة (Follow)</label>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="card custom-card form-card mb-4">
                        <div className="card-header">
                            <h6 className="mb-0 fw-semibold fs-15"><i className="ri-folder-line me-1 text-primary"></i> التصنيف</h6>
                        </div>
                        <div className="card-body">
                            <select className={`form-select form-input-enhanced ${errors.category_id ? 'is-invalid' : ''}`} value={data.category_id} onChange={(e) => setData('category_id', e.target.value)}>
                                <option value="">اختر التصنيف</option>
                                {categories.map((c) => <option value={c.id} key={c.id}>{c.name}</option>)}
                            </select>
                            {errors.category_id && <div className="invalid-feedback">{errors.category_id}</div>}
                        </div>
                    </div>

                    <div className="card custom-card form-card mb-4">
                        <div className="card-header d-flex align-items-center justify-content-between">
                            <h6 className="mb-0 fw-semibold fs-15"><i className="ri-price-tag-3-line me-1 text-primary"></i> الوسوم</h6>
                            <span className="badge-soft badge-soft-primary fs-11">{tags.length}</span>
                        </div>
                        <div className="card-body">
                            <div className="tags-scroll-panel">
                                <div className="role-check-grid">
                                    {tags.map((tag) => (
                                        <label className="role-check-chip" key={tag.id}>
                                            <input type="checkbox" checked={(data.tags || []).includes(tag.id)} onChange={(e) => toggleTag(tag.id, e.target.checked)} />
                                            <span>{tag.name}</span>
                                        </label>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="card custom-card form-card mb-4">
                        <div className="card-header">
                            <h6 className="mb-0 fw-semibold fs-15"><i className="ri-image-line me-1 text-primary"></i> الصورة البارزة</h6>
                        </div>
                        <div className="card-body">
                            {showExistingImage && (
                                <div className="mb-3">
                                    <a href={existingImageUrl} target="_blank" rel="noopener">
                                        <img src={existingImageUrl} alt="" className="post-featured-preview w-100" />
                                    </a>
                                    <button type="button" className="btn btn-sm btn-danger mt-2" onClick={handleDeleteExistingImage}>
                                        <i className="ri-delete-bin-line me-1"></i> حذف الصورة
                                    </button>
                                </div>
                            )}

                            <div className="post-featured-upload-wrap">
                                {preview ? (
                                    <div className="w-100">
                                        <img src={preview} alt="معاينة" className="post-featured-preview" />
                                    </div>
                                ) : (
                                    <label htmlFor="featuredImage" className="post-featured-placeholder mb-0">
                                        <i className="ri-image-add-line"></i>
                                        <span>اضغط لاختيار صورة</span>
                                    </label>
                                )}
                                <label htmlFor="featuredImage" className="user-avatar-upload-btn mt-3">
                                    <i className="ri-upload-2-line"></i> <span>{showExistingImage || preview ? 'تغيير الصورة' : 'اختر صورة'}</span>
                                </label>
                                <input type="file" id="featuredImage" accept="image/*" className="d-none" onChange={handleImageChange} />
                                {errors.featured_image && <div className="text-danger small mt-2">{errors.featured_image}</div>}
                            </div>
                            <div className="mt-3 mb-0">
                                <label className="form-label fw-semibold">نص بديل للصورة (Alt)</label>
                                <input
                                    type="text" className="form-control form-input-enhanced" placeholder="وصف الصورة لمحركات البحث"
                                    value={data.featured_image_alt || ''} onChange={(e) => setData('featured_image_alt', e.target.value)}
                                />
                            </div>
                        </div>
                    </div>

                    <div className="card custom-card form-card">
                        <div className="card-body">
                            <button type="submit" className="btn btn-primary w-100 mb-2 py-2 fw-semibold">
                                <i className="ri-save-line me-1"></i> {submitLabel}
                            </button>
                            <a href={route('admin.blog.posts.index')} className="btn btn-light border w-100 py-2">
                                <i className="ri-close-circle-line me-1"></i> إلغاء
                            </a>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
