import { useRef } from 'react';
import { Head, Link, usePage, useForm, router } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/Admin/AdminLayout';
import PageHeader from '../../../Components/Admin/PageHeader';
import Alerts from '../../../Components/Admin/Alerts';
import CourseForm from '../../../Components/Admin/CourseForm';
import Pagination from '../../../Components/Admin/Pagination';
import GrantEnrollmentModal from '../../../Components/Admin/GrantEnrollmentModal';
import { showToast } from '../../../lib/toast';
import { confirmAction } from '../../../lib/confirm';
import { ENROLLMENT_STATUS_LABEL, ENROLLMENT_STATUS_BADGE, ENROLLMENT_SOURCE_LABEL, formatDate } from '../../../lib/labels';

export default function Edit({ course, categories, tags, instructors, enrollments }) {
    const { auth } = usePage().props;
    const can = (p) => (auth?.permissions || []).includes(p);
    const grantModalRef = useRef(null);

    const form = useForm({
        title: course.title,
        slug: course.slug,
        excerpt: course.excerpt || '',
        description: course.description || '',
        course_category_id: course.course_category_id || '',
        instructor_id: course.instructor_id || '',
        level: course.level,
        price: course.price,
        compare_at_price: course.compare_at_price || '',
        rating_avg: course.rating_avg,
        students_count: course.students_count,
        badge: course.badge || '',
        icon: course.icon || '',
        thumbnail: null,
        remove_thumbnail: false,
        what_you_learn: (course.what_you_learn || []).join('\n'),
        requirements: (course.requirements || []).join('\n'),
        tags: course.tags.map((t) => t.id),
        status: course.status,
        is_featured: !!course.is_featured,
    });

    function submit(e) {
        e.preventDefault();
        form.put(route('admin.courses.update', course.id));
    }

    function confirmCancel(enrollment) {
        confirmAction({
            title: 'إلغاء التسجيل',
            message: 'سيتم إلغاء وصول الطالب إلى هذا الكورس.',
            subject: enrollment.student?.user?.name,
            variant: 'warning',
            confirmText: 'نعم، ألغِ التسجيل',
            onConfirm: () => new Promise((resolve) => {
                router.delete(route('admin.enrollments.destroy', enrollment.id), {
                    preserveScroll: true,
                    only: ['enrollments'],
                    onSuccess: () => showToast('تم إلغاء التسجيل', 'success'),
                    onFinish: resolve,
                });
            }),
        });
    }

    return (
        <AdminLayout>
            <Head title="تعديل الكورس" />
            <div className="main-content app-content">
                <div className="container-fluid">
                    <Alerts />
                    <PageHeader
                        breadcrumbs={[
                            { label: 'لوحة التحكم', url: route('admin.dashboard'), inertia: true },
                            { label: 'الكورسات', url: route('admin.courses.index'), inertia: true },
                            { label: 'تعديل كورس' },
                        ]}
                        title="تعديل الكورس"
                        subtitle={course.title}
                        actions={(
                            <Link href={route('admin.courses.index')} className="btn btn-light border btn-wave">
                                <i className="ri-arrow-right-line me-1"></i> رجوع للقائمة
                            </Link>
                        )}
                    />

                    <form onSubmit={submit}>
                        <CourseForm form={form} categories={categories} instructors={instructors} tags={tags} course={course} submitLabel="حفظ التعديلات" />
                    </form>

                    <div className="card custom-card data-table-card mt-4">
                        <div className="card-header d-flex align-items-center justify-content-between flex-wrap gap-2">
                            <div className="d-flex align-items-center gap-2">
                                <span className="fw-bold fs-16">الطلاب المسجّلون</span>
                                <span className="table-count-badge">{enrollments.total.toLocaleString()}</span>
                            </div>
                            {can('enrollment-manage') && (
                                <button
                                    type="button" className="btn btn-success btn-sm btn-wave"
                                    onClick={() => grantModalRef.current.open({ courseId: course.id, courseLabel: course.title })}
                                >
                                    <i className="ri-user-add-line me-1"></i> إضافة طالب
                                </button>
                            )}
                        </div>
                        <div className="card-body p-0">
                            <div className="table-responsive">
                                <table className="table data-table mb-0">
                                    <thead>
                                        <tr>
                                            <th>الطالب</th>
                                            <th>الحالة</th>
                                            <th>المصدر</th>
                                            <th>التقدم</th>
                                            <th>تاريخ التسجيل</th>
                                            <th></th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {enrollments.data.length === 0 && (
                                            <tr>
                                                <td colSpan={6} className="text-center text-muted py-4">لا يوجد طلاب مسجّلون في هذا الكورس بعد.</td>
                                            </tr>
                                        )}
                                        {enrollments.data.map((enrollment) => {
                                            const student = enrollment.student;
                                            const user = student?.user;
                                            return (
                                                <tr key={enrollment.id}>
                                                    <td>
                                                        {student ? (
                                                            <>
                                                                <Link href={route('admin.students.show', student.id)} className="fw-semibold row-title-link text-decoration-none">
                                                                    {user?.name || '—'}
                                                                </Link>
                                                                <div className="text-muted fs-11">{student.student_code}</div>
                                                            </>
                                                        ) : '—'}
                                                    </td>
                                                    <td>
                                                        <span className={`badge-soft ${ENROLLMENT_STATUS_BADGE[enrollment.status] || 'badge-soft-secondary'}`}>
                                                            {ENROLLMENT_STATUS_LABEL[enrollment.status] || enrollment.status}
                                                        </span>
                                                    </td>
                                                    <td>{ENROLLMENT_SOURCE_LABEL[enrollment.source] || enrollment.source}</td>
                                                    <td>{enrollment.progress_percent}%</td>
                                                    <td className="text-muted fs-12">{formatDate(enrollment.enrolled_at)}</td>
                                                    <td>
                                                        {enrollment.status !== 'cancelled' && (
                                                            <button type="button" className="action-btn action-btn--delete" title="إلغاء" onClick={() => confirmCancel(enrollment)}>
                                                                <i className="ri-close-circle-line"></i>
                                                            </button>
                                                        )}
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                            {enrollments.last_page > 1 && (
                                <div className="card-footer border-top bg-transparent py-3">
                                    <Pagination meta={enrollments} only={['enrollments']} />
                                </div>
                            )}
                        </div>
                        <div className="card-footer bg-transparent border-top-0 pt-0">
                            <Link href={route('admin.enrollments.index', { course_id: course.id })} className="btn btn-sm btn-light border">
                                <i className="ri-external-link-line me-1"></i> عرض كل التسجيلات لهذا الكورس
                            </Link>
                        </div>
                    </div>

                    {can('enrollment-manage') && (
                        <GrantEnrollmentModal
                            ref={grantModalRef}
                            studentsSearchUrl={route('admin.enrollments.search-students')}
                            coursesSearchUrl={route('admin.enrollments.search-courses')}
                            storeUrl={route('admin.enrollments.store')}
                            title="إضافة طالب للكورس"
                            subtitle={`اختر الطالب الذي تريد تسجيله في «${course.title}»`}
                        />
                    )}
                </div>
            </div>
        </AdminLayout>
    );
}
