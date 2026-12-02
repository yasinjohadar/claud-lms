import { useRef, useState } from 'react';
import { Head, Link } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/Admin/AdminLayout';
import PageHeader from '../../../Components/Admin/PageHeader';
import Alerts from '../../../Components/Admin/Alerts';
import StatCardGradient from '../../../Components/Admin/StatCardGradient';
import { SortableList, SortableRow } from '../../../Components/Admin/Curriculum/SortableList';
import SectionModal from '../../../Components/Admin/Curriculum/SectionModal';
import LessonModal from '../../../Components/Admin/Curriculum/LessonModal';
import ResourceModal from '../../../Components/Admin/Curriculum/ResourceModal';
import { request, formatErrors } from '../../../lib/curriculumApi';
import { showToast } from '../../../lib/toast';
import { confirmAction } from '../../../lib/confirm';

const hasPublishedGlobalResourcesRoute = typeof route === 'function' && route().has('courses.resources');

export default function Curriculum({ course, curriculum: initialCurriculum }) {
    const [curriculum, setCurriculum] = useState(initialCurriculum);
    const [openSections, setOpenSections] = useState(() => new Set(initialCurriculum.sections.slice(0, 1).map((s) => s.id)));

    const sectionModalRef = useRef(null);
    const lessonModalRef = useRef(null);
    const resourceModalRef = useRef(null);

    function toggleSection(id) {
        setOpenSections((prev) => {
            const next = new Set(prev);
            next.has(id) ? next.delete(id) : next.add(id);
            return next;
        });
    }

    function reorder(payload) {
        return request(route('admin.courses.curriculum.reorder', course.id), 'POST', payload)
            .then((data) => setCurriculum(data.curriculum))
            .catch((err) => showToast(formatErrors(err), 'error'));
    }

    function handleReorderSections(newSections) {
        setCurriculum((c) => ({ ...c, sections: newSections }));
        reorder({ sections: newSections.map((s) => s.id) });
    }

    function handleReorderLessons(section, newLessons) {
        setCurriculum((c) => ({
            ...c,
            sections: c.sections.map((s) => (s.id === section.id ? { ...s, lessons: newLessons } : s)),
        }));
        reorder({ section_id: section.id, lessons: newLessons.map((l) => l.id) });
    }

    function handleReorderSectionResources(section, newResources) {
        setCurriculum((c) => ({
            ...c,
            sections: c.sections.map((s) => (s.id === section.id ? { ...s, resources: newResources } : s)),
        }));
        reorder({ resource_section_id: section.id, resources: newResources.map((r) => r.id) });
    }

    function handleReorderGlobalResources(newResources) {
        setCurriculum((c) => ({ ...c, globalResources: newResources }));
        reorder({ global_resources: newResources.map((r) => r.id) });
    }

    function deleteSection(section) {
        confirmAction({
            title: 'حذف القسم',
            message: 'سيتم حذف القسم وكل ما بداخله من دروس وموارد نهائياً.',
            subject: section.title,
            variant: 'danger',
            confirmText: 'نعم، احذف القسم',
            onConfirm: () => new Promise((resolve) => {
                request(route('admin.courses.curriculum.sections.destroy', [course.id, section.id]), 'DELETE')
                    .then((data) => { setCurriculum(data.curriculum); showToast(data.message, 'success'); })
                    .catch((err) => showToast(formatErrors(err), 'error'))
                    .finally(resolve);
            }),
        });
    }

    function deleteLesson(lesson) {
        confirmAction({
            title: 'حذف الدرس',
            message: 'لا يمكن التراجع عن هذا الإجراء.',
            subject: lesson.title,
            variant: 'danger',
            confirmText: 'نعم، احذف الدرس',
            onConfirm: () => new Promise((resolve) => {
                request(route('admin.courses.curriculum.lessons.destroy', [course.id, lesson.id]), 'DELETE')
                    .then((data) => { setCurriculum(data.curriculum); showToast(data.message, 'success'); })
                    .catch((err) => showToast(formatErrors(err), 'error'))
                    .finally(resolve);
            }),
        });
    }

    function deleteResource(resource) {
        confirmAction({
            title: 'حذف المورد',
            message: 'لا يمكن التراجع عن هذا الإجراء.',
            subject: resource.title,
            variant: 'danger',
            confirmText: 'نعم، احذف المورد',
            onConfirm: () => new Promise((resolve) => {
                request(route('admin.courses.curriculum.resources.destroy', [course.id, resource.id]), 'DELETE')
                    .then((data) => { setCurriculum(data.curriculum); showToast(data.message, 'success'); })
                    .catch((err) => showToast(formatErrors(err), 'error'))
                    .finally(resolve);
            }),
        });
    }

    const publishedGlobalResources = curriculum.globalResources.filter((r) => r.is_published);

    return (
        <AdminLayout>
            <Head title={`منهج الكورس — ${course.title}`} />
            <div className="main-content app-content">
                <div className="container-fluid">
                    <Alerts />

                    <PageHeader
                        breadcrumbs={[
                            { label: 'لوحة التحكم', url: route('admin.dashboard'), inertia: true },
                            { label: 'الكورسات', url: route('admin.courses.index'), inertia: true },
                            { label: course.title.length > 40 ? `${course.title.slice(0, 40)}…` : course.title, url: route('admin.courses.edit', course.id), inertia: true },
                            { label: 'المنهاج' },
                        ]}
                        title="إدارة منهج الكورس"
                        subtitle={course.title}
                        actions={(
                            <Link href={route('admin.courses.edit', course.id)} className="btn btn-light border btn-wave">
                                <i className="ri-arrow-right-line me-1"></i> رجوع للتعديل
                            </Link>
                        )}
                    />

                    <div className="row g-3 mb-4">
                        <StatCardGradient variant="purple" icon="ri-list-ordered" label="الأقسام" value={curriculum.stats.sections_count.toLocaleString()} hint="أقسام المنهاج" />
                        <StatCardGradient variant="green" icon="ri-play-circle-line" label="الدروس" value={curriculum.stats.lessons_count.toLocaleString()} hint="إجمالي الدروس" />
                        <StatCardGradient variant="cyan" icon="ri-time-line" label="المدة التقريبية" value={`${curriculum.stats.duration_hours} ساعة`} hint="مدة الفيديوهات" />
                        <StatCardGradient variant="orange" icon="ri-folder-open-line" label="الموارد" value={curriculum.stats.resources_count.toLocaleString()} hint="روابط وملفات" />
                    </div>

                    <div className="card custom-card data-table-card">
                        <div className="card-header d-flex align-items-center justify-content-between flex-wrap gap-2">
                            <div className="d-flex align-items-center gap-2">
                                <span className="fw-bold fs-16">أقسام المنهاج</span>
                                <span className="table-count-badge">{curriculum.sections.length}</span>
                            </div>
                            <button type="button" className="btn btn-primary btn-sm btn-wave" onClick={() => sectionModalRef.current.open({})}>
                                <i className="ri-add-line me-1"></i> إضافة قسم
                            </button>
                        </div>
                        <div className="card-body p-0">
                            {curriculum.sections.length === 0 ? (
                                <div className="empty-state py-5">
                                    <div className="empty-state-icon"><i className="ri-book-open-line"></i></div>
                                    <h5 className="fw-bold mb-2">لا توجد أقسام بعد</h5>
                                    <p className="text-muted mb-3">ابدأ بإضافة أول قسم ثم أضف الدروس مع روابط الفيديو.</p>
                                    <button type="button" className="btn btn-primary btn-sm btn-wave" onClick={() => sectionModalRef.current.open({})}>
                                        <i className="ri-add-line me-1"></i> إضافة قسم
                                    </button>
                                </div>
                            ) : (
                                <SortableList
                                    items={curriculum.sections} getId={(s) => s.id}
                                    onReorder={handleReorderSections}
                                    as="div" className="curriculum-builder curriculum-accordion"
                                >
                                    {curriculum.sections.map((section) => {
                                        const isOpen = openSections.has(section.id);
                                        return (
                                            <SortableRow key={section.id} id={section.id} as="div" className="curriculum-section-card">
                                                {({ handleProps }) => (
                                                    <>
                                                        <div
                                                            className="curriculum-section-card__header d-flex align-items-center justify-content-between gap-2"
                                                            role="button" tabIndex={0} aria-expanded={isOpen}
                                                            onClick={() => toggleSection(section.id)}
                                                            onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') toggleSection(section.id); }}
                                                        >
                                                            <div className="d-flex align-items-center gap-2 flex-grow-1 min-w-0">
                                                                <span className="curriculum-drag-handle text-muted" title="سحب لإعادة الترتيب" onClick={(e) => e.stopPropagation()} {...handleProps}>
                                                                    <i className="ri-drag-move-2-line"></i>
                                                                </span>
                                                                <span className="curriculum-section-chevron" aria-hidden="true">
                                                                    <i className={`ri-arrow-down-s-line ${isOpen ? 'rotate' : ''}`}></i>
                                                                </span>
                                                                <div className="curriculum-section-card__summary">
                                                                    <h6 className="mb-0 fw-bold">{section.title}</h6>
                                                                    <span className="text-muted fs-12">
                                                                        {section.lessons.length} درس
                                                                        {section.modules.length > 0 && <> &bull; {section.modules.length} تقييم</>}
                                                                    </span>
                                                                </div>
                                                            </div>
                                                            <div className="d-flex align-items-center gap-2 flex-wrap curriculum-section-card__actions" onClick={(e) => e.stopPropagation()}>
                                                                <div className="action-btn-group">
                                                                    <button type="button" className="action-btn action-btn--edit" title="تعديل القسم"
                                                                        onClick={() => sectionModalRef.current.open({ id: section.id, title: section.title })}>
                                                                        <i className="ri-pencil-line"></i>
                                                                    </button>
                                                                    <button type="button" className="action-btn action-btn--delete" title="حذف القسم" onClick={() => deleteSection(section)}>
                                                                        <i className="ri-delete-bin-line"></i>
                                                                    </button>
                                                                </div>
                                                                <button type="button" className="btn btn-primary btn-sm btn-wave"
                                                                    onClick={() => lessonModalRef.current.open({ sectionId: section.id })}>
                                                                    <i className="ri-add-line me-1"></i> درس
                                                                </button>
                                                                <button type="button" className="btn btn-light border btn-sm btn-wave"
                                                                    onClick={() => resourceModalRef.current.open({ scope: 'section', sectionId: section.id })}>
                                                                    <i className="ri-attachment-line me-1"></i> مورد
                                                                </button>
                                                            </div>
                                                        </div>

                                                        {isOpen && (
                                                            <div className="curriculum-section-card__body">
                                                                {section.lessons.length === 0 ? (
                                                                    <p className="text-muted fs-13 mb-0 py-3 px-3">لا توجد دروس في هذا القسم.</p>
                                                                ) : (
                                                                    <SortableList
                                                                        items={section.lessons} getId={(l) => l.id}
                                                                        onReorder={(newLessons) => handleReorderLessons(section, newLessons)}
                                                                        as="ul" className="curriculum-lessons-builder list-unstyled mb-0"
                                                                    >
                                                                        {section.lessons.map((lesson, idx) => (
                                                                            <SortableRow key={lesson.id} id={lesson.id} as="li" className="curriculum-lesson-row">
                                                                                {({ handleProps: lessonHandle }) => (
                                                                                    <>
                                                                                        <span className="curriculum-drag-handle text-muted" {...lessonHandle}>
                                                                                            <i className="ri-drag-move-2-line"></i>
                                                                                        </span>
                                                                                        <span className={`row-avatar ${idx % 2 === 1 ? 'row-avatar--alt' : ''}`}>
                                                                                            <i className="ri-play-circle-line"></i>
                                                                                        </span>
                                                                                        <div className="curriculum-lesson-row__info">
                                                                                            <span className="fw-bold">{lesson.title}</span>
                                                                                            <span className="text-muted fs-12 d-block">
                                                                                                <span className="badge-soft badge-soft-primary me-1">{lesson.provider_label}</span>
                                                                                                <span dir="ltr" className="en-text">{lesson.display_reference}</span>
                                                                                                {lesson.formatted_duration && <> &bull; <span className="en-text">{lesson.formatted_duration}</span></>}
                                                                                            </span>
                                                                                        </div>
                                                                                        <div className="action-btn-group">
                                                                                            <button type="button" className="action-btn action-btn--edit" title="تعديل"
                                                                                                onClick={() => lessonModalRef.current.open({
                                                                                                    id: lesson.id, sectionId: section.id, title: lesson.title,
                                                                                                    provider: lesson.video_provider, reference: lesson.video_reference,
                                                                                                    duration: lesson.formatted_duration,
                                                                                                })}>
                                                                                                <i className="ri-pencil-line"></i>
                                                                                            </button>
                                                                                            <button type="button" className="action-btn action-btn--delete" title="حذف" onClick={() => deleteLesson(lesson)}>
                                                                                                <i className="ri-delete-bin-line"></i>
                                                                                            </button>
                                                                                        </div>
                                                                                    </>
                                                                                )}
                                                                            </SortableRow>
                                                                        ))}
                                                                    </SortableList>
                                                                )}

                                                                {section.modules.length > 0 && (
                                                                    <div className="curriculum-section-resources">
                                                                        <div className="curriculum-section-resources__title">
                                                                            <i className="ri-question-answer-line me-1"></i> وحدات التقييم
                                                                        </div>
                                                                        <ul className="curriculum-resources-builder list-unstyled mb-0">
                                                                            {section.modules.map((module) => (
                                                                                <li className="curriculum-resource-row curriculum-resource-row--inline" key={module.id}>
                                                                                    <span className="row-avatar row-avatar--sm">
                                                                                        <i className={module.module_type === 'quiz' ? 'ri-file-list-3-line' : 'ri-questionnaire-line'}></i>
                                                                                    </span>
                                                                                    <div className="curriculum-resource-row__info">
                                                                                        <span className="fw-semibold">{module.title}</span>
                                                                                        <span className="text-muted fs-12 d-block">
                                                                                            <span className="badge-soft badge-soft-success me-1">{module.type_label}</span>
                                                                                            {!module.is_visible && <span className="badge-soft badge-soft-warning">مخفي</span>}
                                                                                        </span>
                                                                                    </div>
                                                                                    {module.edit_url && (
                                                                                        <a href={module.edit_url} className="action-btn action-btn--edit" title="تعديل">
                                                                                            <i className="ri-pencil-line"></i>
                                                                                        </a>
                                                                                    )}
                                                                                </li>
                                                                            ))}
                                                                        </ul>
                                                                    </div>
                                                                )}

                                                                {section.resources.length > 0 && (
                                                                    <div className="curriculum-section-resources">
                                                                        <div className="curriculum-section-resources__title">
                                                                            <i className="ri-attachment-line me-1"></i> موارد القسم
                                                                        </div>
                                                                        <SortableList
                                                                            items={section.resources} getId={(r) => r.id}
                                                                            onReorder={(newResources) => handleReorderSectionResources(section, newResources)}
                                                                            as="ul" className="curriculum-resources-builder list-unstyled mb-0"
                                                                        >
                                                                            {section.resources.map((resource, idx) => (
                                                                                <SortableRow key={resource.id} id={resource.id} as="li" className="curriculum-resource-row curriculum-resource-row--inline">
                                                                                    {({ handleProps: resourceHandle }) => (
                                                                                        <>
                                                                                            <span className="curriculum-drag-handle text-muted" {...resourceHandle}>
                                                                                                <i className="ri-drag-move-2-line"></i>
                                                                                            </span>
                                                                                            <span className={`row-avatar row-avatar--sm ${idx % 2 === 1 ? 'row-avatar--alt' : ''}`}>
                                                                                                <i className={resource.type === 'link' ? 'ri-link' : 'ri-file-line'}></i>
                                                                                            </span>
                                                                                            <div className="curriculum-resource-row__info">
                                                                                                <span className="fw-semibold">{resource.title}</span>
                                                                                                <span className="text-muted fs-12 d-block">
                                                                                                    <span className={`badge-soft ${resource.type === 'link' ? 'badge-soft-info' : 'badge-soft-warning'} me-1`}>{resource.type_label}</span>
                                                                                                    {resource.type === 'link' ? (
                                                                                                        <span dir="ltr">{(resource.url || '').length > 50 ? `${resource.url.slice(0, 50)}…` : resource.url}</span>
                                                                                                    ) : resource.file_original_name}
                                                                                                </span>
                                                                                            </div>
                                                                                            <div className="action-btn-group">
                                                                                                <button type="button" className="action-btn action-btn--edit" title="تعديل"
                                                                                                    onClick={() => resourceModalRef.current.open({
                                                                                                        id: resource.id, scope: 'section', sectionId: section.id,
                                                                                                        title: resource.title, type: resource.type, url: resource.url,
                                                                                                        description: resource.description, fileName: resource.file_original_name,
                                                                                                        published: resource.is_published,
                                                                                                    })}>
                                                                                                    <i className="ri-pencil-line"></i>
                                                                                                </button>
                                                                                                <button type="button" className="action-btn action-btn--delete" title="حذف" onClick={() => deleteResource(resource)}>
                                                                                                    <i className="ri-delete-bin-line"></i>
                                                                                                </button>
                                                                                            </div>
                                                                                        </>
                                                                                    )}
                                                                                </SortableRow>
                                                                            ))}
                                                                        </SortableList>
                                                                    </div>
                                                                )}
                                                            </div>
                                                        )}
                                                    </>
                                                )}
                                            </SortableRow>
                                        );
                                    })}
                                </SortableList>
                            )}
                        </div>
                    </div>

                    <div className="card custom-card data-table-card mt-3">
                        <div className="card-header d-flex align-items-center justify-content-between flex-wrap gap-2">
                            <div className="d-flex align-items-center gap-2">
                                <span className="fw-bold fs-16">الموارد العامة للكورس</span>
                                <span className="table-count-badge">{curriculum.globalResources.length}</span>
                            </div>
                            <div className="d-flex gap-2">
                                {publishedGlobalResources.length > 0 && hasPublishedGlobalResourcesRoute && (
                                    <a href={route('courses.resources', course.slug)} target="_blank" rel="noopener" className="btn btn-light border btn-sm btn-wave">
                                        <i className="ri-external-link-line me-1"></i> صفحة الموارد
                                    </a>
                                )}
                                <button type="button" className="btn btn-primary btn-sm btn-wave" onClick={() => resourceModalRef.current.open({ scope: 'global' })}>
                                    <i className="ri-add-line me-1"></i> إضافة مورد
                                </button>
                            </div>
                        </div>

                        {curriculum.globalResources.length === 0 ? (
                            <div className="card-body">
                                <div className="empty-state py-4">
                                    <div className="empty-state-icon"><i className="ri-folder-open-line"></i></div>
                                    <h5 className="fw-bold mb-2">لا توجد موارد عامة</h5>
                                    <p className="text-muted mb-3">الموارد العامة تظهر في صفحة مستقلة للطلاب ولا ترتبط بقسم محدد.</p>
                                    <button type="button" className="btn btn-primary btn-sm btn-wave" onClick={() => resourceModalRef.current.open({ scope: 'global' })}>
                                        <i className="ri-add-line me-1"></i> إضافة مورد عام
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <div className="card-body p-0">
                                <div className="table-responsive">
                                    <table className="table data-table mb-0">
                                        <thead>
                                            <tr>
                                                <th style={{ width: 40 }}></th>
                                                <th style={{ minWidth: 220 }}>المورد</th>
                                                <th style={{ minWidth: 100 }}>النوع</th>
                                                <th style={{ minWidth: 200 }}>التفاصيل</th>
                                                <th style={{ minWidth: 110 }}>الحالة</th>
                                                <th style={{ minWidth: 80 }}>إجراء</th>
                                            </tr>
                                        </thead>
                                        <SortableList
                                            items={curriculum.globalResources} getId={(r) => r.id}
                                            onReorder={handleReorderGlobalResources}
                                            as="tbody" className="curriculum-resources-builder"
                                        >
                                            {curriculum.globalResources.map((resource, idx) => (
                                                <SortableRow key={resource.id} id={resource.id} as="tr" className="curriculum-resource-row">
                                                    {({ handleProps }) => (
                                                        <>
                                                            <td><span className="curriculum-drag-handle text-muted" title="سحب لإعادة الترتيب" {...handleProps}><i className="ri-drag-move-2-line"></i></span></td>
                                                            <td>
                                                                <div className="d-flex align-items-center gap-2">
                                                                    <span className={`row-avatar ${idx % 2 === 1 ? 'row-avatar--alt' : ''}`}>
                                                                        <i className={resource.type === 'link' ? 'ri-link' : 'ri-file-line'}></i>
                                                                    </span>
                                                                    <div>
                                                                        <span className="fw-bold d-block">{resource.title}</span>
                                                                        {resource.description && (
                                                                            <span className="text-muted fs-11">{resource.description.length > 50 ? `${resource.description.slice(0, 50)}…` : resource.description}</span>
                                                                        )}
                                                                    </div>
                                                                </div>
                                                            </td>
                                                            <td>
                                                                <span className={`badge-soft ${resource.type === 'link' ? 'badge-soft-info' : 'badge-soft-warning'}`}>
                                                                    <i className={`${resource.type === 'link' ? 'ri-link' : 'ri-file-line'} me-1`}></i>{resource.type_label}
                                                                </span>
                                                            </td>
                                                            <td>
                                                                {resource.type === 'link' ? (
                                                                    <span dir="ltr" className="text-primary">{(resource.url || '').length > 40 ? `${resource.url.slice(0, 40)}…` : resource.url}</span>
                                                                ) : resource.file_original_name ? (
                                                                    <>
                                                                        <span className="meta-text"><i className="ri-file-line"></i> {resource.file_original_name.length > 35 ? `${resource.file_original_name.slice(0, 35)}…` : resource.file_original_name}</span>
                                                                        {resource.formatted_file_size && <span className="text-muted fs-11 d-block">{resource.formatted_file_size}</span>}
                                                                    </>
                                                                ) : <span className="text-muted fs-12">—</span>}
                                                            </td>
                                                            <td>
                                                                <span className={`badge-soft ${resource.is_published ? 'badge-soft-success' : 'badge-soft-secondary'}`}>
                                                                    {resource.is_published ? 'منشور' : 'غير منشور'}
                                                                </span>
                                                            </td>
                                                            <td>
                                                                <div className="action-btn-group">
                                                                    {resource.is_published && resource.show_url && (
                                                                        <a href={resource.show_url} target="_blank" rel="noopener" className="action-btn action-btn--view" title="عرض الصفحة">
                                                                            <i className="ri-external-link-line"></i>
                                                                        </a>
                                                                    )}
                                                                    <button type="button" className="action-btn action-btn--edit" title="تعديل"
                                                                        onClick={() => resourceModalRef.current.open({
                                                                            id: resource.id, scope: 'global', sectionId: 'global',
                                                                            title: resource.title, type: resource.type, url: resource.url,
                                                                            description: resource.description, fileName: resource.file_original_name,
                                                                            published: resource.is_published,
                                                                        })}>
                                                                        <i className="ri-pencil-line"></i>
                                                                    </button>
                                                                    <button type="button" className="action-btn action-btn--delete" title="حذف" onClick={() => deleteResource(resource)}>
                                                                        <i className="ri-delete-bin-line"></i>
                                                                    </button>
                                                                </div>
                                                            </td>
                                                        </>
                                                    )}
                                                </SortableRow>
                                            ))}
                                        </SortableList>
                                    </table>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <SectionModal ref={sectionModalRef} courseId={course.id} onSaved={setCurriculum} />
            <LessonModal ref={lessonModalRef} courseId={course.id} onSaved={setCurriculum} />
            <ResourceModal ref={resourceModalRef} courseId={course.id} sections={curriculum.sections} onSaved={setCurriculum} />

            <style>{`
                .curriculum-builder { padding: 0.5rem; }
                .curriculum-accordion .curriculum-section-card {
                    border: 1px solid var(--default-border, #e9edf4);
                    border-radius: 12px;
                    overflow: hidden;
                    margin-bottom: 0.75rem;
                    background: var(--custom-white, #fff);
                }
                .curriculum-accordion .curriculum-section-card:last-child { margin-bottom: 0; }
                .curriculum-section-card__header {
                    padding: 1rem 1.25rem;
                    background: rgba(var(--primary-rgb, 13, 110, 253), 0.04);
                    border-bottom: 1px solid var(--default-border, #e9edf4);
                    cursor: pointer;
                    user-select: none;
                    transition: background 0.2s ease;
                }
                .curriculum-section-card__header:hover { background: rgba(var(--primary-rgb, 13, 110, 253), 0.07); }
                .curriculum-section-chevron {
                    display: inline-flex; align-items: center; justify-content: center;
                    width: 1.75rem; height: 1.75rem; color: var(--primary, #0d6efd); flex-shrink: 0; pointer-events: none;
                }
                .curriculum-section-chevron i { transition: transform 0.2s ease; }
                .curriculum-section-chevron i.rotate { transform: rotate(180deg); }
                .curriculum-section-card__summary { min-width: 0; pointer-events: none; }
                .curriculum-drag-handle { cursor: grab; font-size: 1.1rem; }
                .curriculum-section-card__body { padding: 0; }
                .curriculum-lesson-row {
                    display: flex; align-items: center; gap: 0.75rem;
                    padding: 0.85rem 1.25rem; border-bottom: 1px solid var(--default-border, #e9edf4);
                }
                .curriculum-lesson-row:last-child { border-bottom: 0; }
                .curriculum-lesson-row__info { flex: 1; min-width: 0; }
                .curriculum-resource-row--inline {
                    display: flex; align-items: center; gap: 0.75rem;
                    padding: 0.75rem 1.25rem; border-bottom: 1px solid var(--default-border, #e9edf4);
                    background: rgba(var(--primary-rgb, 13, 110, 253), 0.02);
                }
                .curriculum-resource-row--inline:last-child { border-bottom: 0; }
                .curriculum-resource-row__info { flex: 1; min-width: 0; }
                .curriculum-section-resources {
                    margin: 0; border-top: 1px solid var(--default-border, #e9edf4);
                    background: rgba(var(--primary-rgb, 13, 110, 253), 0.02);
                }
                .curriculum-section-resources__title {
                    padding: 0.65rem 1.25rem 0; font-size: 0.75rem; font-weight: 600; color: var(--text-muted, #6c757d);
                }
                .row-avatar--sm { width: 2rem; height: 2rem; font-size: 0.85rem; }
                .curriculum-resources-builder .curriculum-drag-handle { opacity: 0.45; }
                .curriculum-resources-builder .curriculum-drag-handle:hover { opacity: 1; }
            `}</style>
        </AdminLayout>
    );
}
