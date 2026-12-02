import { useEffect, useState } from 'react';

// Shared field set for Quizzes/Create.jsx and Edit.jsx — mirrors
// admin/pages/quizzes/{create,edit}.blade.php.
export default function QuizForm({ form, courses, initialLessons = [], lockCourse = false, submitLabel }) {
    const { data, setData, errors } = form;
    const [lessons, setLessons] = useState(initialLessons);
    const [loadingLessons, setLoadingLessons] = useState(false);

    useEffect(() => {
        if (lockCourse || !data.course_id) return;
        setLoadingLessons(true);
        fetch(route('quizzes.get-lessons', data.course_id))
            .then((r) => r.json())
            .then((rows) => setLessons(Array.isArray(rows) ? rows : []))
            .catch(() => setLessons([]))
            .finally(() => setLoadingLessons(false));
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [data.course_id]);

    return (
        <>
            <div className="card custom-card form-card mb-4">
                <div className="card-header">
                    <h6 className="mb-0 fw-semibold fs-15"><i className="ri-information-line me-1 text-primary"></i> المعلومات الأساسية</h6>
                </div>
                <div className="card-body">
                    <div className="row g-3">
                        <div className="col-md-6">
                            <label className="form-label fw-semibold">عنوان الاختبار <span className="text-danger">*</span></label>
                            <input
                                type="text" className={`form-control form-input-enhanced ${errors.title ? 'is-invalid' : ''}`}
                                value={data.title} onChange={(e) => setData('title', e.target.value)} placeholder="مثال: اختبار الوحدة الأولى"
                            />
                            {errors.title && <div className="invalid-feedback">{errors.title}</div>}
                        </div>
                        <div className="col-md-3">
                            <label className="form-label fw-semibold">الكورس <span className="text-danger">*</span></label>
                            <select
                                className={`form-select form-input-enhanced ${errors.course_id ? 'is-invalid' : ''}`}
                                value={data.course_id} disabled={lockCourse}
                                onChange={(e) => setData('course_id', e.target.value)}
                            >
                                <option value="">اختر الكورس</option>
                                {courses.map((c) => <option value={c.id} key={c.id}>{c.title}</option>)}
                            </select>
                            {errors.course_id && <div className="invalid-feedback">{errors.course_id}</div>}
                        </div>
                        <div className="col-md-3">
                            <label className="form-label fw-semibold">الدرس (اختياري)</label>
                            <select className="form-select form-input-enhanced" value={data.lesson_id || ''} onChange={(e) => setData('lesson_id', e.target.value)} disabled={loadingLessons}>
                                <option value="">{loadingLessons ? 'جارٍ التحميل...' : (lessons.length ? 'بدون درس' : 'لا يوجد دروس مرتبطة')}</option>
                                {lessons.map((l) => <option value={l.id} key={l.id}>{l.title}</option>)}
                            </select>
                        </div>
                        <div className="col-md-6">
                            <label className="form-label fw-semibold">نوع الاختبار <span className="text-danger">*</span></label>
                            <select className="form-select form-input-enhanced" value={data.quiz_type} onChange={(e) => setData('quiz_type', e.target.value)}>
                                <option value="practice">تدريبي (Practice)</option>
                                <option value="graded">مُقيّم (Graded)</option>
                                <option value="final_exam">اختبار نهائي (Final Exam)</option>
                                <option value="survey">استبيان (Survey)</option>
                            </select>
                            <small className="text-muted fs-12">التدريبي: للممارسة فقط، المُقيّم: يحتسب للدرجة النهائية</small>
                        </div>
                        <div className="col-md-6">
                            <label className="form-label fw-semibold">الترتيب</label>
                            <input type="number" min={0} className="form-control form-input-enhanced" value={data.sort_order} onChange={(e) => setData('sort_order', e.target.value)} />
                        </div>
                        <div className="col-12">
                            <label className="form-label fw-semibold">الوصف</label>
                            <textarea rows={3} className="form-control form-input-enhanced" placeholder="وصف مختصر عن الاختبار..." value={data.description || ''} onChange={(e) => setData('description', e.target.value)} />
                        </div>
                        <div className="col-12">
                            <label className="form-label fw-semibold">التعليمات</label>
                            <textarea rows={4} className="form-control form-input-enhanced" placeholder="تعليمات الاختبار للطلاب..." value={data.instructions || ''} onChange={(e) => setData('instructions', e.target.value)} />
                            <small className="text-muted fs-12">سيتم عرض هذه التعليمات للطالب قبل بدء الاختبار</small>
                        </div>
                    </div>
                </div>
            </div>

            <div className="card custom-card form-card mb-4">
                <div className="card-header">
                    <h6 className="mb-0 fw-semibold fs-15"><i className="ri-award-line me-1 text-primary"></i> إعدادات الدرجات</h6>
                </div>
                <div className="card-body">
                    <div className="row g-3">
                        <div className="col-md-6">
                            <label className="form-label fw-semibold">درجة النجاح (%) <span className="text-danger">*</span></label>
                            <input type="number" min={0} max={100} step="0.01" className="form-control form-input-enhanced" value={data.passing_grade} onChange={(e) => setData('passing_grade', e.target.value)} />
                        </div>
                        <div className="col-md-6">
                            <label className="form-label fw-semibold">وقت عرض الإجابات الصحيحة <span className="text-danger">*</span></label>
                            <select className="form-select form-input-enhanced" value={data.show_correct_answers_after} onChange={(e) => setData('show_correct_answers_after', e.target.value)}>
                                <option value="immediately">فوراً بعد التسليم</option>
                                <option value="after_due">بعد موعد التسليم</option>
                                <option value="after_graded">بعد التصحيح</option>
                                <option value="never">عدم العرض</option>
                            </select>
                        </div>
                        <div className="col-md-6">
                            <label className="form-label fw-semibold">طريقة عرض النتيجة <span className="text-danger">*</span></label>
                            <select className="form-select form-input-enhanced" value={data.feedback_mode} onChange={(e) => setData('feedback_mode', e.target.value)}>
                                <option value="immediate">فورية (مع كل سؤال)</option>
                                <option value="after_submission">بعد التسليم</option>
                                <option value="after_due">بعد موعد الاستحقاق</option>
                                <option value="manual">يدوي (بعد التصحيح اليدوي)</option>
                            </select>
                        </div>
                        <div className="col-md-6">
                            <div className="form-check mt-4">
                                <input className="form-check-input" type="checkbox" id="show_grade_immediately" checked={!!data.show_grade_immediately} onChange={(e) => setData('show_grade_immediately', e.target.checked)} />
                                <label className="form-check-label" htmlFor="show_grade_immediately">عرض الدرجة فوراً بعد التسليم</label>
                            </div>
                            <div className="form-check mt-2">
                                <input className="form-check-input" type="checkbox" id="allow_review" checked={!!data.allow_review} onChange={(e) => setData('allow_review', e.target.checked)} />
                                <label className="form-check-label" htmlFor="allow_review">السماح بمراجعة الاختبار</label>
                            </div>
                            <div className="form-check mt-2">
                                <input className="form-check-input" type="checkbox" id="show_correct_answers" checked={!!data.show_correct_answers} onChange={(e) => setData('show_correct_answers', e.target.checked)} />
                                <label className="form-check-label" htmlFor="show_correct_answers">عرض الإجابات الصحيحة</label>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="card custom-card form-card mb-4">
                <div className="card-header">
                    <h6 className="mb-0 fw-semibold fs-15"><i className="ri-settings-3-line me-1 text-primary"></i> إعدادات الاختبار</h6>
                </div>
                <div className="card-body">
                    <div className="row g-3">
                        <div className="col-md-4">
                            <label className="form-label fw-semibold">الوقت المحدد (بالدقائق)</label>
                            <input type="number" min={1} className="form-control form-input-enhanced" placeholder="غير محدد" value={data.time_limit || ''} onChange={(e) => setData('time_limit', e.target.value)} />
                            <small className="text-muted fs-12">اتركه فارغاً إذا لم يكن هناك حد زمني</small>
                        </div>
                        <div className="col-md-4">
                            <label className="form-label fw-semibold">عدد المحاولات المسموحة</label>
                            <input type="number" min={1} className="form-control form-input-enhanced" placeholder="غير محدود" value={data.attempts_allowed || ''} onChange={(e) => setData('attempts_allowed', e.target.value)} />
                            <small className="text-muted fs-12">اتركه فارغاً للسماح بمحاولات غير محدودة</small>
                        </div>
                        <div className="col-md-4">
                            <div className="form-check mt-4">
                                <input className="form-check-input" type="checkbox" id="shuffle_questions" checked={!!data.shuffle_questions} onChange={(e) => setData('shuffle_questions', e.target.checked)} />
                                <label className="form-check-label" htmlFor="shuffle_questions">ترتيب الأسئلة عشوائياً</label>
                            </div>
                            <div className="form-check mt-2">
                                <input className="form-check-input" type="checkbox" id="shuffle_answers" checked={!!data.shuffle_answers} onChange={(e) => setData('shuffle_answers', e.target.checked)} />
                                <label className="form-check-label" htmlFor="shuffle_answers">ترتيب الخيارات عشوائياً</label>
                            </div>
                        </div>
                        <div className="col-md-4">
                            <label className="form-label fw-semibold">متاح من</label>
                            <input type="datetime-local" className="form-control form-input-enhanced" value={data.available_from || ''} onChange={(e) => setData('available_from', e.target.value)} />
                        </div>
                        <div className="col-md-4">
                            <label className="form-label fw-semibold">موعد الاستحقاق</label>
                            <input type="datetime-local" className={`form-control form-input-enhanced ${errors.due_date ? 'is-invalid' : ''}`} value={data.due_date || ''} onChange={(e) => setData('due_date', e.target.value)} />
                            {errors.due_date && <div className="invalid-feedback">{errors.due_date}</div>}
                        </div>
                        <div className="col-md-4">
                            <label className="form-label fw-semibold">متاح حتى</label>
                            <input type="datetime-local" className={`form-control form-input-enhanced ${errors.available_until ? 'is-invalid' : ''}`} value={data.available_until || ''} onChange={(e) => setData('available_until', e.target.value)} />
                            {errors.available_until && <div className="invalid-feedback">{errors.available_until}</div>}
                        </div>
                    </div>
                </div>
            </div>

            <div className="card custom-card form-card mb-4">
                <div className="card-header">
                    <h6 className="mb-0 fw-semibold fs-15"><i className="ri-eye-line me-1 text-primary"></i> خيارات النشر</h6>
                </div>
                <div className="card-body">
                    <div className="row g-3">
                        <div className="col-md-6">
                            <div className="form-check form-switch">
                                <input className="form-check-input" type="checkbox" id="is_published" checked={!!data.is_published} onChange={(e) => setData('is_published', e.target.checked)} />
                                <label className="form-check-label" htmlFor="is_published">نشر الاختبار</label>
                                <small className="d-block text-muted mt-1">الاختبار المنشور يمكن للطلاب رؤيته</small>
                            </div>
                        </div>
                        <div className="col-md-6">
                            <div className="form-check form-switch">
                                <input className="form-check-input" type="checkbox" id="is_visible" checked={!!data.is_visible} onChange={(e) => setData('is_visible', e.target.checked)} />
                                <label className="form-check-label" htmlFor="is_visible">ظاهر في القائمة</label>
                                <small className="d-block text-muted mt-1">إذا كان مخفياً، يمكن الوصول إليه فقط عبر الرابط المباشر</small>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="card custom-card form-card">
                <div className="card-body py-3">
                    <div className="form-actions border-0 pt-0 mt-0">
                        <a href={route('quizzes.index')} className="btn btn-light border px-4">
                            <i className="ri-close-line me-1"></i> إلغاء
                        </a>
                        <button type="submit" className="btn btn-primary px-4 btn-wave">
                            <i className="ri-save-line me-1"></i> {submitLabel}
                        </button>
                    </div>
                </div>
            </div>
        </>
    );
}
