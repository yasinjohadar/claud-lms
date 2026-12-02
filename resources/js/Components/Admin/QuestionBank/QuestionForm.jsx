import { useState } from 'react';
import TinyMceEditor from '../TinyMceEditor';
import MultipleChoiceFields from './MultipleChoiceFields';
import TrueFalseFields from './TrueFalseFields';
import AnswerListFields from './AnswerListFields';
import EssayFields from './EssayFields';
import MatchingFields from './MatchingFields';
import OrderingFields from './OrderingFields';
import NumericalFields from './NumericalFields';

export function buildInitialQuestionData(type, courses, question, selectedCourseId) {
    const options = question?.options || [];
    const sorted = [...options].sort((a, b) => a.option_order - b.option_order);
    const metadata = question?.metadata || {};

    const base = {
        course_id: question?.course_id || selectedCourseId || '',
        question_type_id: type.id,
        question_text: question?.question_text || '',
        explanation: question?.explanation || '',
        default_grade: question?.default_grade ?? (type.name === 'essay' ? 10 : 1),
        difficulty_level: question?.difficulty_level || 'medium',
        tags: (question?.tags || []).join(', '),
        is_active: question ? !!question.is_active : true,
        question_image: null,
    };

    switch (type.name) {
        case 'multiple_choice_single': {
            const opts = sorted.length ? sorted.map((o) => ({ option_text: o.option_text, feedback: o.feedback || '' })) : [{ option_text: '', feedback: '' }, { option_text: '', feedback: '' }, { option_text: '', feedback: '' }, { option_text: '', feedback: '' }];
            const correctIndex = sorted.findIndex((o) => o.is_correct);
            return { ...base, options: opts, correct_option: correctIndex >= 0 ? String(correctIndex) : '', shuffle_options: !!metadata.shuffle_options };
        }
        case 'multiple_choice_multiple': {
            const opts = sorted.length ? sorted.map((o) => ({ option_text: o.option_text, feedback: o.feedback || '', is_correct: !!o.is_correct })) : [{ option_text: '', feedback: '', is_correct: false }, { option_text: '', feedback: '', is_correct: false }, { option_text: '', feedback: '', is_correct: false }, { option_text: '', feedback: '', is_correct: false }];
            return { ...base, options: opts, shuffle_options: !!metadata.shuffle_options };
        }
        case 'true_false': {
            const correctOpt = sorted.find((o) => o.is_correct);
            const correctAnswer = correctOpt ? (correctOpt.option_text === 'صح' ? 'true' : 'false') : 'true';
            return { ...base, correct_answer: correctAnswer };
        }
        case 'short_answer':
        case 'fill_blanks':
            return { ...base, correct_answers: sorted.length ? sorted.map((o) => o.option_text) : [''], case_sensitive: !!metadata.case_sensitive };
        case 'essay':
            return {
                ...base,
                min_words: metadata.min_words ?? 50,
                max_words: metadata.max_words ?? 500,
                allow_attachments: !!metadata.allow_attachments,
                model_answer: metadata.model_answer || '',
                grading_criteria: metadata.grading_criteria || '',
            };
        case 'matching':
            return {
                ...base,
                matching_pairs: sorted.length ? sorted.map((o) => ({ question: o.option_text, answer: o.feedback || '' })) : [{ question: '', answer: '' }, { question: '', answer: '' }, { question: '', answer: '' }, { question: '', answer: '' }],
                shuffle_options: metadata.shuffle_options ?? true,
            };
        case 'ordering':
            return { ...base, order_items: sorted.length ? sorted.map((o) => o.option_text) : ['', '', '', ''] };
        case 'numerical':
        case 'calculated':
            return {
                ...base,
                numerical_correct_answer: metadata.correct_answer ?? '',
                tolerance: metadata.tolerance ?? 0,
                unit: metadata.unit || '',
                unit_required: !!metadata.unit_required,
                formula: metadata.formula || '',
            };
        default:
            return base;
    }
}

export function buildQuestionPayload(typeName, data) {
    const payload = {
        course_id: data.course_id || '',
        question_type_id: data.question_type_id,
        question_text: data.question_text,
        explanation: data.explanation || '',
        default_grade: data.default_grade,
        difficulty_level: data.difficulty_level,
        tags: data.tags || '',
        is_active: data.is_active ? '1' : '0',
    };
    if (data.question_image) payload.question_image = data.question_image;

    switch (typeName) {
        case 'multiple_choice_single':
            payload.options = data.options.map((o) => ({ option_text: o.option_text, feedback: o.feedback || '' }));
            payload.correct_option = data.correct_option;
            if (data.shuffle_options) payload.shuffle_options = '1';
            break;
        case 'multiple_choice_multiple':
            payload.options = data.options.map((o) => ({ option_text: o.option_text, feedback: o.feedback || '', is_correct: o.is_correct ? '1' : '0' }));
            if (data.shuffle_options) payload.shuffle_options = '1';
            break;
        case 'true_false':
            payload.correct_answer = data.correct_answer;
            break;
        case 'short_answer':
        case 'fill_blanks':
            payload.correct_answers = (data.correct_answers || []).filter((a) => a.trim() !== '');
            if (data.case_sensitive) payload.case_sensitive = '1';
            break;
        case 'essay':
            payload.min_words = data.min_words || '';
            payload.max_words = data.max_words || '';
            if (data.allow_attachments) payload.allow_attachments = '1';
            payload.model_answer = data.model_answer || '';
            payload.grading_criteria = data.grading_criteria || '';
            break;
        case 'matching':
            payload.matching_pairs = data.matching_pairs.filter((p) => p.question.trim() !== '' || p.answer.trim() !== '');
            if (data.shuffle_options) payload.shuffle_options = '1';
            break;
        case 'ordering':
            payload.order_items = (data.order_items || []).filter((i) => i.trim() !== '');
            break;
        case 'numerical':
        case 'calculated':
            payload.numerical_correct_answer = data.numerical_correct_answer;
            payload.tolerance = data.tolerance;
            payload.unit = data.unit || '';
            if (data.unit_required) payload.unit_required = '1';
            if (typeName === 'calculated') payload.formula = data.formula || '';
            break;
        default:
            break;
    }

    return payload;
}

export default function QuestionForm({ type, courses, form, submitLabel, backUrl }) {
    const { data, setData, errors } = form;
    const [preview, setPreview] = useState(null);

    function handleImageChange(e) {
        const file = e.target.files?.[0];
        if (!file) return;
        setData('question_image', file);
        const reader = new FileReader();
        reader.onload = (ev) => setPreview(ev.target.result);
        reader.readAsDataURL(file);
    }

    return (
        <div className="row g-4">
            <div className="col-lg-8">
                <div className="card custom-card form-card mb-4">
                    <div className="card-header">
                        <h6 className="mb-0 fw-semibold fs-15"><i className="ri-file-text-line me-1 text-primary"></i> نص السؤال</h6>
                    </div>
                    <div className="card-body">
                        <div className="mb-0">
                            <TinyMceEditor id="question_text" value={data.question_text} onChange={(html) => setData('question_text', html)} height={280} />
                            {errors.question_text && <div className="invalid-feedback d-block">{errors.question_text}</div>}
                        </div>
                    </div>
                </div>

                {type.name === 'multiple_choice_single' && <MultipleChoiceFields multiple={false} data={data} setData={setData} />}
                {type.name === 'multiple_choice_multiple' && <MultipleChoiceFields multiple={true} data={data} setData={setData} />}
                {type.name === 'true_false' && <TrueFalseFields data={data} setData={setData} />}
                {(type.name === 'short_answer' || type.name === 'fill_blanks') && <AnswerListFields isFillBlanks={type.name === 'fill_blanks'} data={data} setData={setData} />}
                {type.name === 'essay' && <EssayFields data={data} setData={setData} />}
                {type.name === 'matching' && <MatchingFields data={data} setData={setData} />}
                {type.name === 'ordering' && <OrderingFields data={data} setData={setData} />}
                {(type.name === 'numerical' || type.name === 'calculated') && <NumericalFields isCalculated={type.name === 'calculated'} data={data} setData={setData} />}

                <div className="card custom-card form-card">
                    <div className="card-header">
                        <h6 className="mb-0 fw-semibold fs-15"><i className="ri-lightbulb-line me-1 text-primary"></i> الشرح (اختياري)</h6>
                    </div>
                    <div className="card-body">
                        <TinyMceEditor id="explanation" value={data.explanation} onChange={(html) => setData('explanation', html)} height={180} />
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
                                <label className="form-label fw-semibold">الكورس</label>
                                <select className="form-select form-input-enhanced" value={data.course_id} onChange={(e) => setData('course_id', e.target.value)}>
                                    <option value="">عام (بدون كورس محدد)</option>
                                    {courses.map((c) => <option value={c.id} key={c.id}>{c.title}</option>)}
                                </select>
                            </div>
                            <div className="mb-3">
                                <label className="form-label fw-semibold">مستوى الصعوبة <span className="text-danger">*</span></label>
                                <select className={`form-select form-input-enhanced ${errors.difficulty_level ? 'is-invalid' : ''}`} value={data.difficulty_level} onChange={(e) => setData('difficulty_level', e.target.value)}>
                                    <option value="easy">سهل</option>
                                    <option value="medium">متوسط</option>
                                    <option value="hard">صعب</option>
                                    <option value="expert">خبير</option>
                                </select>
                                {errors.difficulty_level && <div className="invalid-feedback">{errors.difficulty_level}</div>}
                            </div>
                            <div className="mb-3">
                                <label className="form-label fw-semibold">الدرجة <span className="text-danger">*</span></label>
                                <input type="number" min={0} step="0.5" className={`form-control form-input-enhanced ${errors.default_grade ? 'is-invalid' : ''}`} value={data.default_grade} onChange={(e) => setData('default_grade', e.target.value)} />
                                {errors.default_grade && <div className="invalid-feedback">{errors.default_grade}</div>}
                            </div>
                            <div className="mb-3">
                                <label className="form-label fw-semibold">الوسوم (Tags)</label>
                                <input type="text" className="form-control form-input-enhanced" placeholder="افصل بفاصلة" value={data.tags} onChange={(e) => setData('tags', e.target.value)} />
                            </div>
                            <div className="form-check">
                                <input className="form-check-input" type="checkbox" id="is_active" checked={!!data.is_active} onChange={(e) => setData('is_active', e.target.checked)} />
                                <label className="form-check-label" htmlFor="is_active">نشط</label>
                            </div>
                        </div>
                    </div>

                    <div className="card custom-card form-card mb-4">
                        <div className="card-header">
                            <h6 className="mb-0 fw-semibold fs-15"><i className="ri-image-line me-1 text-primary"></i> صورة السؤال</h6>
                        </div>
                        <div className="card-body">
                            {preview && <img src={preview} alt="" className="rounded border mb-2 w-100" style={{ maxHeight: 160, objectFit: 'cover' }} />}
                            <input type="file" accept="image/*" className="form-control" onChange={handleImageChange} />
                        </div>
                    </div>

                    <div className="card custom-card form-card">
                        <div className="card-body">
                            <button type="submit" className="btn btn-primary w-100 mb-2">
                                <i className="ri-save-line me-1"></i> {submitLabel}
                            </button>
                            <a href={backUrl} className="btn btn-light border w-100">إلغاء</a>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
