import { Head, Link, useForm } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/Admin/AdminLayout';
import PageHeader from '../../../Components/Admin/PageHeader';
import Alerts from '../../../Components/Admin/Alerts';
import QuestionPickerTable from '../../../Components/Admin/QuestionBank/QuestionPickerTable';

export default function Create({ courses, questionTypes, questions }) {
    const form = useForm({ name: '', course_id: '', description: '', question_ids: [] });
    const { data, setData, errors } = form;

    function toggle(id, checked) {
        setData('question_ids', checked ? [...data.question_ids, id] : data.question_ids.filter((x) => x !== id));
    }

    function selectAllVisible(ids, checked) {
        setData('question_ids', checked ? Array.from(new Set([...data.question_ids, ...ids])) : data.question_ids.filter((x) => !ids.includes(x)));
    }

    function submit(e) {
        e.preventDefault();
        form.post(route('question-pools.store'));
    }

    return (
        <AdminLayout>
            <Head title="إضافة مجموعة أسئلة" />
            <div className="main-content app-content">
                <div className="container-fluid">
                    <Alerts />
                    <PageHeader
                        breadcrumbs={[
                            { label: 'لوحة التحكم', url: route('admin.dashboard'), inertia: true },
                            { label: 'الاختبارات والأسئلة' },
                            { label: 'مجموعات الأسئلة', url: route('question-pools.index'), inertia: true },
                            { label: 'إضافة مجموعة' },
                        ]}
                        title="إضافة مجموعة أسئلة جديدة"
                        subtitle="أنشئ مجموعة أسئلة قابلة لإعادة الاستخدام والسحب العشوائي منها"
                        actions={(
                            <Link href={route('question-pools.index')} className="btn btn-light border btn-wave">
                                <i className="ri-arrow-right-line me-1"></i> رجوع للقائمة
                            </Link>
                        )}
                    />

                    <form onSubmit={submit}>
                        <div className="card custom-card form-card mb-4">
                            <div className="card-header">
                                <h6 className="mb-0 fw-semibold fs-15"><i className="ri-information-line me-1 text-primary"></i> بيانات المجموعة</h6>
                            </div>
                            <div className="card-body">
                                <div className="row g-3">
                                    <div className="col-md-6">
                                        <label className="form-label fw-semibold">اسم المجموعة <span className="text-danger">*</span></label>
                                        <input type="text" className={`form-control form-input-enhanced ${errors.name ? 'is-invalid' : ''}`} value={data.name} onChange={(e) => setData('name', e.target.value)} />
                                        {errors.name && <div className="invalid-feedback">{errors.name}</div>}
                                    </div>
                                    <div className="col-md-6">
                                        <label className="form-label fw-semibold">الكورس <span className="text-danger">*</span></label>
                                        <select className={`form-select form-input-enhanced ${errors.course_id ? 'is-invalid' : ''}`} value={data.course_id} onChange={(e) => setData('course_id', e.target.value)}>
                                            <option value="">اختر الكورس</option>
                                            {courses.map((c) => <option value={c.id} key={c.id}>{c.title}</option>)}
                                        </select>
                                        {errors.course_id && <div className="invalid-feedback">{errors.course_id}</div>}
                                    </div>
                                    <div className="col-12">
                                        <label className="form-label fw-semibold">الوصف</label>
                                        <textarea rows={2} className="form-control form-input-enhanced" value={data.description} onChange={(e) => setData('description', e.target.value)} />
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="card custom-card form-card mb-4">
                            <div className="card-header">
                                <h6 className="mb-0 fw-semibold fs-15"><i className="ri-checkbox-multiple-line me-1 text-primary"></i> اختيار الأسئلة</h6>
                            </div>
                            <div className="card-body">
                                <QuestionPickerTable questions={questions} questionTypes={questionTypes} selected={data.question_ids} onToggle={toggle} onSelectAllVisible={selectAllVisible} />
                            </div>
                        </div>

                        <div className="card custom-card form-card">
                            <div className="card-body py-3">
                                <div className="form-actions border-0 pt-0 mt-0">
                                    <Link href={route('question-pools.index')} className="btn btn-light border px-4">إلغاء</Link>
                                    <button type="submit" className="btn btn-primary px-4 btn-wave">
                                        <i className="ri-save-line me-1"></i> حفظ المجموعة
                                    </button>
                                </div>
                            </div>
                        </div>
                    </form>
                </div>
            </div>
        </AdminLayout>
    );
}
