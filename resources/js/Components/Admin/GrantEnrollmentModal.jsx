import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { useForm } from '@inertiajs/react';
import AsyncSelect from './AsyncSelect';
import { showToast } from '../../lib/toast';

// Ref-driven port of admin/partials/enrollments/grant-modal.blade.php +
// grant-scripts.blade.php — AsyncSelect replaces the jQuery/Select2 pickers.
const GrantEnrollmentModal = forwardRef(function GrantEnrollmentModal({ studentsSearchUrl, coursesSearchUrl, storeUrl, title, subtitle }, ref) {
    const elRef = useRef(null);
    const [student, setStudent] = useState(null);
    const [course, setCourse] = useState(null);
    const [lockStudent, setLockStudent] = useState(false);
    const [lockCourse, setLockCourse] = useState(false);
    const [openToken, setOpenToken] = useState(0);
    const { data, setData, post, processing, errors, reset, clearErrors } = useForm({
        student_id: '',
        course_id: '',
        source: 'admin_grant',
    });

    useImperativeHandle(ref, () => ({
        open({ studentId, studentLabel, courseId, courseLabel } = {}) {
            clearErrors();
            reset();
            if (studentId) {
                setStudent({ id: studentId, text: studentLabel });
                setData('student_id', studentId);
                setLockStudent(true);
            } else {
                setStudent(null);
                setLockStudent(false);
            }
            if (courseId) {
                setCourse({ id: courseId, text: courseLabel });
                setData('course_id', courseId);
                setLockCourse(true);
            } else {
                setCourse(null);
                setLockCourse(false);
            }
            setOpenToken((t) => t + 1);
        },
    }));

    useEffect(() => {
        if (openToken === 0 || !elRef.current) return;
        window.bootstrap?.Modal.getOrCreateInstance(elRef.current).show();
    }, [openToken]);

    function submit(e) {
        e.preventDefault();
        post(storeUrl, {
            preserveScroll: true,
            onSuccess: () => {
                window.bootstrap?.Modal.getInstance(elRef.current)?.hide();
                showToast('تم تسجيل الطالب في الكورس بنجاح', 'success');
            },
        });
    }

    return (
        <div className="modal fade" ref={elRef} tabIndex="-1" aria-hidden="true">
            <div className="modal-dialog modal-dialog-centered modal-lg">
                <div className="modal-content">
                    <form onSubmit={submit}>
                        <div className="modal-header border-0 pb-0">
                            <h5 className="modal-title fw-bold">
                                <i className="ri-user-add-line text-primary me-2"></i>
                                {title || 'تسجيل طالب في كورس'}
                            </h5>
                            <button type="button" className="btn-close" data-bs-dismiss="modal" aria-label="إغلاق"></button>
                        </div>
                        <div className="modal-body pt-3">
                            {subtitle && <p className="text-muted fs-13 mb-3">{subtitle}</p>}
                            <div className="row g-3">
                                <div className="col-md-6">
                                    <label className="form-label">الطالب <span className="text-danger">*</span></label>
                                    <AsyncSelect
                                        url={studentsSearchUrl}
                                        placeholder="ابحث عن طالب بالاسم أو البريد أو الرمز"
                                        value={student}
                                        disabled={lockStudent}
                                        onChange={(opt) => { setStudent(opt); setData('student_id', opt?.id || ''); }}
                                    />
                                    {errors.student_id && <div className="text-danger fs-12 mt-1">{errors.student_id}</div>}
                                </div>
                                <div className="col-md-6">
                                    <label className="form-label">الكورس <span className="text-danger">*</span></label>
                                    <AsyncSelect
                                        url={coursesSearchUrl}
                                        placeholder="ابحث عن كورس بالعنوان"
                                        value={course}
                                        disabled={lockCourse}
                                        onChange={(opt) => { setCourse(opt); setData('course_id', opt?.id || ''); }}
                                    />
                                    {errors.course_id && <div className="text-danger fs-12 mt-1">{errors.course_id}</div>}
                                </div>
                                <div className="col-12">
                                    <label className="form-label">مصدر التسجيل</label>
                                    <select className="form-select" value={data.source} onChange={(e) => setData('source', e.target.value)}>
                                        <option value="admin_grant">منح إداري</option>
                                        <option value="free">مجاني</option>
                                        <option value="promo">عرض ترويجي</option>
                                    </select>
                                </div>
                            </div>

                            {student && course && (
                                <div className="alert alert-light border mt-3 mb-0 fs-13" role="status">
                                    <i className="ri-information-line text-primary me-1"></i>
                                    سيتم تسجيل «{student.text}» في كورس «{course.text}» بحالة نشطة.
                                </div>
                            )}
                        </div>
                        <div className="modal-footer border-0 pt-0">
                            <button type="button" className="btn btn-light border" data-bs-dismiss="modal">إلغاء</button>
                            <button type="submit" className="btn btn-primary btn-wave" disabled={processing || !student || !course}>
                                <i className="ri-check-line me-1"></i> تأكيد التسجيل
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
});

export default GrantEnrollmentModal;
