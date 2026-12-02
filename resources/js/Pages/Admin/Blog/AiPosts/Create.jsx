import { useRef, useState } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import AdminLayout from '../../../../Layouts/Admin/AdminLayout';
import PageHeader from '../../../../Components/Admin/PageHeader';
import Alerts from '../../../../Components/Admin/Alerts';
import TinyMceEditor from '../../../../Components/Admin/TinyMceEditor';
import { showToast } from '../../../../lib/toast';

function generateSlug(text) {
    if (!text) return '';
    const slug = text.toString().trim().toLowerCase()
        .replace(/\s+/g, '-')
        .replace(/[^؀-ۿa-z0-9-]/g, '')
        .replace(/-+/g, '-')
        .replace(/^-+/, '')
        .replace(/-+$/, '');
    return slug;
}

const GENERATED_FIELDS = [
    'title', 'slug', 'excerpt', 'meta_title', 'meta_description', 'meta_keywords',
    'focus_keyword', 'focus_keyword_synonyms', 'canonical_url',
    'og_title', 'og_description', 'og_type', 'og_locale',
    'twitter_card', 'twitter_title', 'twitter_description', 'twitter_creator',
    'schema_type', 'schema_headline', 'schema_description',
];

export default function AiPostCreate({ categories, tags }) {
    const form = useForm({
        title: '', slug: '', excerpt: '', content: '',
        category_id: '', status: 'draft', published_at: '',
        is_featured: false, allow_comments: true, is_indexable: true, is_followable: true,
        meta_title: '', meta_description: '', meta_keywords: '', focus_keyword: '', focus_keyword_synonyms: '', canonical_url: '',
        og_title: '', og_description: '', og_type: 'article', og_locale: 'ar_SA',
        twitter_card: 'summary_large_image', twitter_title: '', twitter_description: '', twitter_creator: '',
        schema_type: 'Article', schema_headline: '', schema_description: '',
        tags: [], featured_image: null, featured_image_alt: '',
    });
    const { data, setData, errors } = form;

    const [topic, setTopic] = useState('');
    const [contentLength, setContentLength] = useState('medium');
    const [tone, setTone] = useState('professional');
    const [language, setLanguage] = useState('ar');
    const [seoOptions, setSeoOptions] = useState({
        generate_seo: true, generate_og: true, generate_twitter: true,
        generate_schema: true, generate_keyword_synonyms: true,
    });
    const [generating, setGenerating] = useState(false);
    const [generated, setGenerated] = useState(false);
    const [preview, setPreview] = useState(null);

    const editorRef = useRef(null);
    const slugEditedRef = useRef(false);
    const previewCardRef = useRef(null);

    function toggleSeoOption(key, checked) {
        setSeoOptions((prev) => ({ ...prev, [key]: checked }));
    }

    function handleTitleChange(value) {
        setData('title', value);
        if (!slugEditedRef.current) setData('slug', generateSlug(value));
    }

    function handleSlugChange(value) {
        slugEditedRef.current = true;
        setData('slug', value);
    }

    function toggleTag(id, checked) {
        const current = data.tags || [];
        setData('tags', checked ? [...current, id] : current.filter((t) => t !== id));
    }

    function handleImageChange(e) {
        const file = e.target.files?.[0];
        if (!file) return;
        setData('featured_image', file);
        const reader = new FileReader();
        reader.onload = (ev) => setPreview(ev.target.result);
        reader.readAsDataURL(file);
    }

    async function handleGenerate() {
        if (!topic.trim()) {
            showToast('يرجى إدخال الموضوع أو الكلمة المفتاحية', 'error');
            return;
        }

        setGenerating(true);
        try {
            const res = await fetch(route('admin.blog.ai-posts.generate'), {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content,
                    Accept: 'application/json',
                },
                body: JSON.stringify({
                    topic: topic.trim(),
                    content_length: contentLength,
                    tone,
                    language,
                    category_id: data.category_id || null,
                    ...seoOptions,
                }),
            });
            const payload = await res.json();

            if (!res.ok || !payload.success) {
                showToast(payload.message || 'حدث خطأ أثناء توليد المقال', 'error');
                return;
            }

            const generatedData = payload.data || {};
            form.setData((current) => {
                const next = { ...current };
                GENERATED_FIELDS.forEach((field) => {
                    if (generatedData[field]) next[field] = generatedData[field];
                });
                return next;
            });
            if (generatedData.slug) slugEditedRef.current = true;
            if (generatedData.content) {
                setData('content', generatedData.content);
                editorRef.current?.setContent(generatedData.content);
            }

            setGenerated(true);
            showToast('تم توليد المقال وجميع حقول SEO بنجاح', 'success');
            previewCardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        } catch {
            showToast('حدث خطأ أثناء الاتصال بالخادم', 'error');
        } finally {
            setGenerating(false);
        }
    }

    function submit(e) {
        e.preventDefault();
        form.post(route('admin.blog.ai-posts.store'));
    }

    return (
        <AdminLayout>
            <Head title="إنشاء مقال بالذكاء الاصطناعي" />
            <div className="main-content app-content">
                <div className="container-fluid">
                    <Alerts />
                    <PageHeader
                        breadcrumbs={[
                            { label: 'لوحة التحكم', url: route('admin.dashboard'), inertia: true },
                            { label: 'المدونة' },
                            { label: 'مقال بالذكاء الاصطناعي' },
                        ]}
                        title="إنشاء مقال بالذكاء الاصطناعي"
                        subtitle="إنشاء مقال متكامل مع جميع حقول SEO"
                        actions={(
                            <Link href={route('admin.blog.posts.index')} className="btn btn-light border btn-wave">
                                <i className="ri-arrow-right-line me-1"></i> رجوع للقائمة
                            </Link>
                        )}
                    />

                    <form onSubmit={submit}>
                        <div className="row g-4">
                            <div className="col-lg-8">
                                <div className="card custom-card form-card ai-panel mb-4">
                                    <div className="card-header d-flex align-items-center gap-2">
                                        <span className="ai-panel__icon"><i className="ri-robot-2-line"></i></span>
                                        <div>
                                            <h6 className="mb-0 fw-bold fs-15">إعدادات التوليد بالذكاء الاصطناعي</h6>
                                            <small className="text-muted">أدخل الموضوع واختر الإعدادات ثم اضغط توليد</small>
                                        </div>
                                    </div>
                                    <div className="card-body">
                                        <div className="mb-3">
                                            <label className="form-label fw-semibold">الموضوع أو الكلمة المفتاحية</label>
                                            <input
                                                type="text" className="form-control form-input-enhanced"
                                                placeholder="مثال: الذكاء الاصطناعي في التعليم"
                                                value={topic} onChange={(e) => setTopic(e.target.value)}
                                            />
                                            <small className="text-muted fs-12">أدخل الموضوع الذي تريد إنشاء مقال عنه</small>
                                        </div>

                                        <div className="ai-provider-hint mb-3">
                                            <i className="ri-information-line me-1"></i>
                                            المزود والموديل من <Link href={route('admin.ai.settings.index')}>إعدادات الذكاء الاصطناعي</Link>
                                        </div>

                                        <div className="row g-3 mb-3">
                                            <div className="col-md-4">
                                                <label className="form-label fw-semibold">طول المحتوى</label>
                                                <select className="form-select form-input-enhanced" value={contentLength} onChange={(e) => setContentLength(e.target.value)}>
                                                    <option value="short">قصير (500-800 كلمة)</option>
                                                    <option value="medium">متوسط (1000-1500 كلمة)</option>
                                                    <option value="long">طويل (2000-3000 كلمة)</option>
                                                </select>
                                            </div>
                                            <div className="col-md-4">
                                                <label className="form-label fw-semibold">الأسلوب</label>
                                                <select className="form-select form-input-enhanced" value={tone} onChange={(e) => setTone(e.target.value)}>
                                                    <option value="professional">احترافي</option>
                                                    <option value="friendly">ودود</option>
                                                    <option value="technical">تقني</option>
                                                    <option value="casual">عادي</option>
                                                    <option value="formal">رسمي</option>
                                                </select>
                                            </div>
                                            <div className="col-md-4">
                                                <label className="form-label fw-semibold">اللغة</label>
                                                <select className="form-select form-input-enhanced" value={language} onChange={(e) => setLanguage(e.target.value)}>
                                                    <option value="ar">العربية</option>
                                                    <option value="en">English</option>
                                                </select>
                                            </div>
                                        </div>

                                        <div className="mb-4">
                                            <label className="form-label fw-semibold mb-2">خيارات SEO</label>
                                            <div className="seo-options-panel">
                                                {[
                                                    ['generate_seo', 'توليد حقول SEO الأساسية (Meta Title, Description, Keywords)'],
                                                    ['generate_og', 'توليد Open Graph Tags'],
                                                    ['generate_twitter', 'توليد Twitter Card Tags'],
                                                    ['generate_schema', 'توليد Schema.org Markup'],
                                                    ['generate_keyword_synonyms', 'توليد مرادفات الكلمة المفتاحية'],
                                                ].map(([key, label]) => (
                                                    <div className="seo-option-item" key={key}>
                                                        <input
                                                            className="form-check-input mt-1" type="checkbox"
                                                            checked={seoOptions[key]} onChange={(e) => toggleSeoOption(key, e.target.checked)}
                                                        />
                                                        <label className="form-check-label">{label}</label>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>

                                        <button type="button" className="btn btn-primary ai-generate-btn w-100" disabled={generating} onClick={handleGenerate}>
                                            <i className="ri-magic-line me-2"></i>
                                            <span>{generating ? 'جاري التوليد...' : 'توليد المقال'}</span>
                                            {generating && <span className="spinner-border spinner-border-sm ms-2" role="status" aria-hidden="true"></span>}
                                        </button>
                                    </div>
                                </div>

                                {generated && (
                                    <div className="card custom-card form-card preview-success-card mb-4" ref={previewCardRef}>
                                        <div className="card-header">
                                            <h6 className="mb-0 fw-bold fs-15"><i className="ri-eye-line me-1 text-success"></i> معاينة المحتوى المولد</h6>
                                        </div>
                                        <div className="card-body">
                                            <div className="preview-success-banner">
                                                <i className="ri-checkbox-circle-line"></i>
                                                <span>تم توليد المحتوى بنجاح! يمكنك مراجعته وتعديله في الحقول أدناه قبل الحفظ.</span>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                <div className="card custom-card form-card mb-4">
                                    <div className="card-header">
                                        <h6 className="mb-0 fw-semibold fs-15"><i className="ri-file-text-line me-1 text-primary"></i> المعلومات الأساسية</h6>
                                    </div>
                                    <div className="card-body">
                                        <div className="mb-3">
                                            <label className="form-label fw-semibold">عنوان المقال <span className="text-danger">*</span></label>
                                            <input
                                                type="text" className={`form-control form-input-enhanced ${errors.title ? 'is-invalid' : ''}`}
                                                value={data.title} onChange={(e) => handleTitleChange(e.target.value)} placeholder="عنوان المقال"
                                            />
                                            {errors.title && <div className="invalid-feedback">{errors.title}</div>}
                                        </div>
                                        <div className="mb-3">
                                            <label className="form-label fw-semibold">الرابط (Slug) <span className="text-danger">*</span></label>
                                            <input
                                                type="text" dir="ltr" className={`form-control form-input-enhanced ${errors.slug ? 'is-invalid' : ''}`}
                                                value={data.slug} onChange={(e) => handleSlugChange(e.target.value)} placeholder="article-slug"
                                            />
                                            <small className="text-muted fs-12"><i className="ri-link me-1"></i> رابط المقال في الموقع — يُولَّد تلقائياً من العنوان</small>
                                            {errors.slug && <div className="invalid-feedback d-block">{errors.slug}</div>}
                                        </div>
                                        <div className="mb-3">
                                            <label className="form-label fw-semibold">المقتطف</label>
                                            <textarea
                                                rows={3} className="form-control form-input-enhanced" placeholder="نبذة مختصرة عن المقال"
                                                value={data.excerpt} onChange={(e) => setData('excerpt', e.target.value)}
                                            />
                                        </div>
                                        <div className="mb-0">
                                            <label className="form-label fw-semibold">المحتوى <span className="text-danger">*</span></label>
                                            <TinyMceEditor ref={editorRef} id="content" value={data.content} onChange={(html) => setData('content', html)} height={500} />
                                            {errors.content && <div className="invalid-feedback d-block">{errors.content}</div>}
                                        </div>
                                    </div>
                                </div>

                                <div className="accordion form-accordion">
                                    <div className="accordion-item">
                                        <h2 className="accordion-header">
                                            <button className="accordion-button" type="button" data-bs-toggle="collapse" data-bs-target="#aiSeoCollapse">
                                                <i className="ri-search-line me-2 text-primary"></i> إعدادات SEO
                                            </button>
                                        </h2>
                                        <div id="aiSeoCollapse" className="accordion-collapse collapse show">
                                            <div className="accordion-body">
                                                <div className="mb-3">
                                                    <label className="form-label fw-semibold">عنوان SEO (Meta Title)</label>
                                                    <input type="text" maxLength={255} className="form-control form-input-enhanced" value={data.meta_title} onChange={(e) => setData('meta_title', e.target.value)} />
                                                    <small className="text-muted fs-12">50-60 حرف</small>
                                                </div>
                                                <div className="mb-3">
                                                    <label className="form-label fw-semibold">وصف SEO (Meta Description)</label>
                                                    <textarea rows={2} className="form-control form-input-enhanced" value={data.meta_description} onChange={(e) => setData('meta_description', e.target.value)} />
                                                    <small className="text-muted fs-12">150-160 حرف</small>
                                                </div>
                                                <div className="mb-3">
                                                    <label className="form-label fw-semibold">الكلمات المفتاحية</label>
                                                    <input type="text" className="form-control form-input-enhanced" value={data.meta_keywords} onChange={(e) => setData('meta_keywords', e.target.value)} />
                                                </div>
                                                <div className="mb-3">
                                                    <label className="form-label fw-semibold">الكلمة المفتاحية الرئيسية</label>
                                                    <input type="text" className="form-control form-input-enhanced" value={data.focus_keyword} onChange={(e) => setData('focus_keyword', e.target.value)} />
                                                </div>
                                                <div className="mb-3">
                                                    <label className="form-label fw-semibold">مرادفات الكلمة المفتاحية</label>
                                                    <input type="text" className="form-control form-input-enhanced" value={data.focus_keyword_synonyms} onChange={(e) => setData('focus_keyword_synonyms', e.target.value)} />
                                                </div>
                                                <div className="mb-0">
                                                    <label className="form-label fw-semibold">Canonical URL</label>
                                                    <input type="url" dir="ltr" className="form-control form-input-enhanced" value={data.canonical_url} onChange={(e) => setData('canonical_url', e.target.value)} />
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="accordion-item">
                                        <h2 className="accordion-header">
                                            <button className="accordion-button collapsed" type="button" data-bs-toggle="collapse" data-bs-target="#aiOgCollapse">
                                                <i className="ri-facebook-circle-line me-2 text-primary"></i> Open Graph
                                            </button>
                                        </h2>
                                        <div id="aiOgCollapse" className="accordion-collapse collapse">
                                            <div className="accordion-body">
                                                <div className="mb-3">
                                                    <label className="form-label fw-semibold">OG Title</label>
                                                    <input type="text" maxLength={255} className="form-control form-input-enhanced" value={data.og_title} onChange={(e) => setData('og_title', e.target.value)} />
                                                </div>
                                                <div className="mb-3">
                                                    <label className="form-label fw-semibold">OG Description</label>
                                                    <textarea rows={2} className="form-control form-input-enhanced" value={data.og_description} onChange={(e) => setData('og_description', e.target.value)} />
                                                </div>
                                                <div className="row g-3">
                                                    <div className="col-md-6">
                                                        <label className="form-label fw-semibold">OG Type</label>
                                                        <select className="form-select form-input-enhanced" value={data.og_type} onChange={(e) => setData('og_type', e.target.value)}>
                                                            <option value="article">Article</option>
                                                            <option value="website">Website</option>
                                                            <option value="blog">Blog</option>
                                                        </select>
                                                    </div>
                                                    <div className="col-md-6">
                                                        <label className="form-label fw-semibold">OG Locale</label>
                                                        <input type="text" className="form-control form-input-enhanced" value={data.og_locale} onChange={(e) => setData('og_locale', e.target.value)} />
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="accordion-item">
                                        <h2 className="accordion-header">
                                            <button className="accordion-button collapsed" type="button" data-bs-toggle="collapse" data-bs-target="#aiTwitterCollapse">
                                                <i className="ri-twitter-x-line me-2 text-primary"></i> Twitter Card
                                            </button>
                                        </h2>
                                        <div id="aiTwitterCollapse" className="accordion-collapse collapse">
                                            <div className="accordion-body">
                                                <div className="mb-3">
                                                    <label className="form-label fw-semibold">Twitter Card Type</label>
                                                    <select className="form-select form-input-enhanced" value={data.twitter_card} onChange={(e) => setData('twitter_card', e.target.value)}>
                                                        <option value="summary">Summary</option>
                                                        <option value="summary_large_image">Summary Large Image</option>
                                                    </select>
                                                </div>
                                                <div className="mb-3">
                                                    <label className="form-label fw-semibold">Twitter Title</label>
                                                    <input type="text" maxLength={255} className="form-control form-input-enhanced" value={data.twitter_title} onChange={(e) => setData('twitter_title', e.target.value)} />
                                                </div>
                                                <div className="mb-3">
                                                    <label className="form-label fw-semibold">Twitter Description</label>
                                                    <textarea rows={2} className="form-control form-input-enhanced" value={data.twitter_description} onChange={(e) => setData('twitter_description', e.target.value)} />
                                                </div>
                                                <div className="mb-0">
                                                    <label className="form-label fw-semibold">Twitter Creator</label>
                                                    <input type="text" className="form-control form-input-enhanced" value={data.twitter_creator} onChange={(e) => setData('twitter_creator', e.target.value)} />
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="accordion-item">
                                        <h2 className="accordion-header">
                                            <button className="accordion-button collapsed" type="button" data-bs-toggle="collapse" data-bs-target="#aiSchemaCollapse">
                                                <i className="ri-code-s-slash-line me-2 text-primary"></i> Schema.org
                                            </button>
                                        </h2>
                                        <div id="aiSchemaCollapse" className="accordion-collapse collapse">
                                            <div className="accordion-body">
                                                <div className="mb-3">
                                                    <label className="form-label fw-semibold">Schema Type</label>
                                                    <input type="text" className="form-control form-input-enhanced" value={data.schema_type} onChange={(e) => setData('schema_type', e.target.value)} />
                                                </div>
                                                <div className="mb-3">
                                                    <label className="form-label fw-semibold">Schema Headline</label>
                                                    <input type="text" maxLength={255} className="form-control form-input-enhanced" value={data.schema_headline} onChange={(e) => setData('schema_headline', e.target.value)} />
                                                </div>
                                                <div className="mb-0">
                                                    <label className="form-label fw-semibold">Schema Description</label>
                                                    <textarea rows={2} className="form-control form-input-enhanced" value={data.schema_description} onChange={(e) => setData('schema_description', e.target.value)} />
                                                </div>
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
                                                <input type="datetime-local" className="form-control form-input-enhanced" value={data.published_at} onChange={(e) => setData('published_at', e.target.value)} />
                                                <small className="text-muted fs-12">اتركه فارغاً للنشر الفوري</small>
                                            </div>
                                            <div className="d-flex flex-column gap-2">
                                                <div className="form-check">
                                                    <input className="form-check-input" type="checkbox" id="is_featured" checked={data.is_featured} onChange={(e) => setData('is_featured', e.target.checked)} />
                                                    <label className="form-check-label" htmlFor="is_featured">مقال مميز</label>
                                                </div>
                                                <div className="form-check">
                                                    <input className="form-check-input" type="checkbox" id="allow_comments" checked={data.allow_comments} onChange={(e) => setData('allow_comments', e.target.checked)} />
                                                    <label className="form-check-label" htmlFor="allow_comments">السماح بالتعليقات</label>
                                                </div>
                                                <div className="form-check">
                                                    <input className="form-check-input" type="checkbox" id="is_indexable" checked={data.is_indexable} onChange={(e) => setData('is_indexable', e.target.checked)} />
                                                    <label className="form-check-label" htmlFor="is_indexable">قابل للفهرسة (Index)</label>
                                                </div>
                                                <div className="form-check">
                                                    <input className="form-check-input" type="checkbox" id="is_followable" checked={data.is_followable} onChange={(e) => setData('is_followable', e.target.checked)} />
                                                    <label className="form-check-label" htmlFor="is_followable">قابل للمتابعة (Follow)</label>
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
                                        <div className="card-header">
                                            <h6 className="mb-0 fw-semibold fs-15"><i className="ri-price-tag-3-line me-1 text-primary"></i> الوسوم</h6>
                                        </div>
                                        <div className="card-body">
                                            <div className="tags-scroll-panel">
                                                <div className="role-check-grid">
                                                    {tags.map((tag) => (
                                                        <label className="role-check-chip" key={tag.id}>
                                                            <input type="checkbox" checked={data.tags.includes(tag.id)} onChange={(e) => toggleTag(tag.id, e.target.checked)} />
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
                                                    <i className="ri-upload-2-line"></i> <span>{preview ? 'تغيير الصورة' : 'اختر صورة'}</span>
                                                </label>
                                                <input type="file" id="featuredImage" accept="image/*" className="d-none" onChange={handleImageChange} />
                                                {errors.featured_image && <div className="text-danger small mt-2">{errors.featured_image}</div>}
                                            </div>
                                            <div className="mt-3 mb-0">
                                                <label className="form-label fw-semibold">نص بديل للصورة (Alt Text)</label>
                                                <input type="text" className="form-control form-input-enhanced" value={data.featured_image_alt} onChange={(e) => setData('featured_image_alt', e.target.value)} />
                                            </div>
                                        </div>
                                    </div>

                                    <div className="card custom-card form-card sidebar-submit-card">
                                        <div className="card-body">
                                            <button type="submit" className="btn btn-primary w-100 mb-2">
                                                <i className="ri-save-line me-2"></i> حفظ المقال
                                            </button>
                                            <Link href={route('admin.blog.posts.index')} className="btn btn-light border w-100">
                                                <i className="ri-close-line me-2"></i> إلغاء
                                            </Link>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </form>
                </div>
            </div>
        </AdminLayout>
    );
}
