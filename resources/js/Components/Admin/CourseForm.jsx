import { useRef, useState } from 'react';

function generateSlug(text) {
    if (!text) return '';
    const slug = text.toString().trim()
        .replace(/\s+/g, '-')
        .replace(/[^؀-ۿݐ-ݿࢠ-ࣿﭐ-﷿ﹰ-﻿a-zA-Z0-9-]/g, '')
        .replace(/-+/g, '-')
        .replace(/^-+/, '')
        .replace(/-+$/, '');
    return slug;
}

const LEVELS = [
    ['beginner', 'مبتدئ'],
    ['intermediate', 'متوسط'],
    ['advanced', 'متقدم'],
];

// Shared field set for Courses/Create.jsx and Edit.jsx — mirrors admin/courses/_form.blade.php.
export default function CourseForm({ form, categories, instructors, tags, course, submitLabel }) {
    const { data, setData, errors } = form;
    const [preview, setPreview] = useState(null);
    const slugEditedRef = useRef(!!course);

    function handleTitleChange(value) {
        setData('title', value);
        if (!slugEditedRef.current) setData('slug', generateSlug(value));
    }

    function handleSlugChange(value) {
        slugEditedRef.current = true;
        setData('slug', value);
    }

    function regenerateSlug() {
        slugEditedRef.current = false;
        setData('slug', generateSlug(data.title));
    }

    function handleThumbnailChange(e) {
        const file = e.target.files?.[0];
        if (!file) return;
        setData('thumbnail', file);
        setData('remove_thumbnail', false);
        const reader = new FileReader();
        reader.onload = (ev) => setPreview(ev.target.result);
        reader.readAsDataURL(file);
    }

    function toggleTag(id, checked) {
        const current = data.tags || [];
        setData('tags', checked ? [...current, id] : current.filter((t) => t !== id));
    }

    const showExistingThumbnail = course?.thumbnail && !data.remove_thumbnail && !preview;

    return (
        <div className="row g-4">
            <div className="col-lg-8">
                <div className="card custom-card form-card mb-4">
                    <div className="card-header">
                        <h6 className="mb-0 fw-semibold fs-15"><i className="ri-book-open-line me-1 text-primary"></i> المحتوى</h6>
                    </div>
                    <div className="card-body">
                        <div className="mb-3">
                            <label className="form-label fw-semibold">العنوان <span className="text-danger">*</span></label>
                            <input
                                type="text" className={`form-control form-input-enhanced ${errors.title ? 'is-invalid' : ''}`}
                                value={data.title} onChange={(e) => handleTitleChange(e.target.value)} placeholder="أدخل عنوان الكورس"
                            />
                            {errors.title && <div className="invalid-feedback">{errors.title}</div>}
                        </div>
                        <div className="mb-3">
                            <label className="form-label fw-semibold">الرابط (Slug)</label>
                            <div className="input-group slug-input-group">
                                <input
                                    type="text" dir="ltr" className={`form-control form-input-enhanced ${errors.slug ? 'is-invalid' : ''}`}
                                    value={data.slug} onChange={(e) => handleSlugChange(e.target.value)} placeholder="course-slug"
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
                                rows={3} className="form-control form-input-enhanced" placeholder="نبذة مختصرة تظهر في بطاقة الكورس"
                                value={data.excerpt || ''} onChange={(e) => setData('excerpt', e.target.value)}
                            />
                        </div>
                        <div className="mb-3">
                            <label className="form-label fw-semibold">الوصف التفصيلي</label>
                            <textarea
                                rows={6} className="form-control form-input-enhanced"
                                value={data.description || ''} onChange={(e) => setData('description', e.target.value)}
                            />
                        </div>
                        <div className="mb-3">
                            <label className="form-label fw-semibold">ماذا ستتعلم (سطر لكل نقطة)</label>
                            <textarea
                                rows={4} className="form-control form-input-enhanced"
                                value={data.what_you_learn || ''} onChange={(e) => setData('what_you_learn', e.target.value)}
                            />
                        </div>
                        <div className="mb-3">
                            <label className="form-label fw-semibold">المتطلبات (سطر لكل نقطة)</label>
                            <textarea
                                rows={3} className="form-control form-input-enhanced"
                                value={data.requirements || ''} onChange={(e) => setData('requirements', e.target.value)}
                            />
                        </div>
                        {course ? (
                            <div className="alert alert-light border mb-0">
                                <div className="d-flex align-items-center justify-content-between flex-wrap gap-2">
                                    <div>
                                        <div className="fw-semibold mb-1"><i className="ri-list-ordered me-1 text-primary"></i> منهج الكورس</div>
                                        <span className="text-muted fs-13">
                                            {course.sections_count} قسم &bull; {course.lessons_count} درس &bull; {course.duration_hours} ساعة
                                        </span>
                                    </div>
                                    <a href={route('admin.courses.curriculum', course.id)} className="btn btn-primary btn-sm">
                                        <i className="ri-settings-3-line me-1"></i> إدارة المنهاج
                                    </a>
                                </div>
                            </div>
                        ) : (
                            <div className="alert alert-info border-0 mb-0 fs-13">
                                <i className="ri-information-line me-1"></i>
                                بعد حفظ الكورس يمكنك إضافة الأقسام والدروس من صفحة «إدارة المنهاج».
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <div className="col-lg-4">
                <div className="sidebar-sticky">
                    <div className="card custom-card form-card mb-4">
                        <div className="card-header">
                            <h6 className="mb-0 fw-semibold fs-15"><i className="ri-settings-3-line me-1 text-primary"></i> الإعدادات</h6>
                        </div>
                        <div className="card-body">
                            <div className="mb-3">
                                <label className="form-label fw-semibold">التصنيف *</label>
                                <select className={`form-select form-input-enhanced ${errors.course_category_id ? 'is-invalid' : ''}`} value={data.course_category_id} onChange={(e) => setData('course_category_id', e.target.value)}>
                                    <option value="">اختر التصنيف</option>
                                    {categories.map((c) => <option value={c.id} key={c.id}>{c.name}</option>)}
                                </select>
                                {errors.course_category_id && <div className="invalid-feedback">{errors.course_category_id}</div>}
                            </div>
                            <div className="mb-3">
                                <label className="form-label fw-semibold">المدرب *</label>
                                <select className={`form-select form-input-enhanced ${errors.instructor_id ? 'is-invalid' : ''}`} value={data.instructor_id} onChange={(e) => setData('instructor_id', e.target.value)}>
                                    <option value="">اختر المدرب</option>
                                    {instructors.map((i) => <option value={i.id} key={i.id}>{i.name}</option>)}
                                </select>
                                {errors.instructor_id && <div className="invalid-feedback">{errors.instructor_id}</div>}
                            </div>
                            <div className="mb-3">
                                <label className="form-label fw-semibold">المستوى *</label>
                                <select className="form-select form-input-enhanced" value={data.level} onChange={(e) => setData('level', e.target.value)}>
                                    {LEVELS.map(([val, label]) => <option value={val} key={val}>{label}</option>)}
                                </select>
                            </div>
                            <div className="row g-2 mb-3">
                                <div className="col-6">
                                    <label className="form-label fw-semibold">السعر *</label>
                                    <input type="number" step="0.01" min={0} className="form-control form-input-enhanced" value={data.price} onChange={(e) => setData('price', e.target.value)} />
                                </div>
                                <div className="col-6">
                                    <label className="form-label fw-semibold">السعر قبل الخصم</label>
                                    <input type="number" step="0.01" min={0} className="form-control form-input-enhanced" value={data.compare_at_price || ''} onChange={(e) => setData('compare_at_price', e.target.value)} />
                                </div>
                            </div>
                            <div className="row g-2 mb-3">
                                <div className="col-6">
                                    <label className="form-label fw-semibold">التقييم</label>
                                    <input type="number" step="0.1" min={0} max={5} className="form-control form-input-enhanced" value={data.rating_avg} onChange={(e) => setData('rating_avg', e.target.value)} />
                                </div>
                                <div className="col-6">
                                    <label className="form-label fw-semibold">عدد الطلاب</label>
                                    <input type="number" min={0} className="form-control form-input-enhanced" value={data.students_count} onChange={(e) => setData('students_count', e.target.value)} />
                                </div>
                            </div>
                            <div className="mb-3">
                                <label className="form-label fw-semibold">الشارة</label>
                                <input type="text" className="form-control form-input-enhanced" value={data.badge || ''} onChange={(e) => setData('badge', e.target.value)} />
                            </div>
                            <div className="mb-3">
                                <label className="form-label fw-semibold">أيقونة FontAwesome</label>
                                <input type="text" className="form-control form-input-enhanced" placeholder="fa-laptop-code" value={data.icon || ''} onChange={(e) => setData('icon', e.target.value)} />
                            </div>
                            <div className="mb-3">
                                <label className="form-label fw-semibold">صورة مصغرة</label>
                                {showExistingThumbnail && (
                                    <div className="mb-2">
                                        <img src={course.thumbnail_url} alt={course.thumbnail_alt || course.title} className="rounded border" style={{ maxHeight: 120, maxWidth: '100%', objectFit: 'cover' }} />
                                        <div className="form-check mt-2">
                                            <input className="form-check-input" type="checkbox" id="remove_thumbnail" checked={!!data.remove_thumbnail} onChange={(e) => setData('remove_thumbnail', e.target.checked)} />
                                            <label className="form-check-label" htmlFor="remove_thumbnail">حذف الصورة الحالية</label>
                                        </div>
                                    </div>
                                )}
                                {preview && (
                                    <div className="mb-2">
                                        <img src={preview} alt="معاينة الصورة" className="rounded border" style={{ maxHeight: 120, maxWidth: '100%', objectFit: 'cover' }} />
                                    </div>
                                )}
                                <input
                                    type="file" className={`form-control ${errors.thumbnail ? 'is-invalid' : ''}`}
                                    accept="image/jpeg,image/png,image/webp,image/gif" onChange={handleThumbnailChange}
                                />
                                <small className="text-muted fs-12 d-block mt-1">JPG, PNG, WebP أو GIF — حتى 5MB</small>
                                {errors.thumbnail && <div className="invalid-feedback d-block">{errors.thumbnail}</div>}
                            </div>
                            <div className="mb-3">
                                <label className="form-label fw-semibold d-flex align-items-center justify-content-between">
                                    <span>التاغات</span>
                                    <span className="badge-soft badge-soft-primary fs-11">{tags.length}</span>
                                </label>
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
                            <div className="mb-3">
                                <label className="form-label fw-semibold">الحالة *</label>
                                <select className="form-select form-input-enhanced" value={data.status} onChange={(e) => setData('status', e.target.value)}>
                                    <option value="draft">مسودة</option>
                                    <option value="published">منشور</option>
                                </select>
                            </div>
                            <div className="form-check mb-3">
                                <input className="form-check-input" type="checkbox" id="is_featured" checked={!!data.is_featured} onChange={(e) => setData('is_featured', e.target.checked)} />
                                <label className="form-check-label" htmlFor="is_featured">كورس مميز</label>
                            </div>
                            <button type="submit" className="btn btn-primary w-100">{submitLabel}</button>
                            <a href={route('admin.courses.index')} className="btn btn-light border w-100 mt-2">إلغاء</a>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
