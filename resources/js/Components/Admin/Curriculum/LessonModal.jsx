import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { request, formatErrors } from '../../../lib/curriculumApi';
import { showToast } from '../../../lib/toast';

const PROVIDER_HINTS = {
    youtube: 'رابط YouTube أو معرّف الفيديو (11 حرفاً)',
    vimeo: 'رابط Vimeo أو رقم الفيديو',
    bunny_stream: 'library_id/video_id أو رابط embed من Bunny Stream',
    bunny_cdn: 'رابط مباشر لملف الفيديو على Bunny CDN',
};

const initialState = {
    lessonId: null, sectionId: null, title: '', provider: 'youtube', reference: '', duration: '',
};

const LessonModal = forwardRef(function LessonModal({ courseId, onSaved }, ref) {
    const elRef = useRef(null);
    const [form, setForm] = useState(initialState);
    const [error, setError] = useState('');
    const [saving, setSaving] = useState(false);
    const [openToken, setOpenToken] = useState(0);

    useImperativeHandle(ref, () => ({
        open({ id, sectionId, title, provider, reference, duration } = {}) {
            setForm({
                lessonId: id || null,
                sectionId,
                title: title || '',
                provider: provider || 'youtube',
                reference: reference || '',
                duration: duration || '',
            });
            setError('');
            setOpenToken((t) => t + 1);
        },
    }));

    useEffect(() => {
        if (openToken === 0 || !elRef.current) return;
        window.bootstrap?.Modal.getOrCreateInstance(elRef.current).show();
    }, [openToken]);

    function setField(key, value) {
        setForm((f) => ({ ...f, [key]: value }));
    }

    async function submit(e) {
        e.preventDefault();
        setSaving(true);
        setError('');
        try {
            const payload = { title: form.title, video_provider: form.provider, video_reference: form.reference, duration: form.duration };
            const url = form.lessonId
                ? route('admin.courses.curriculum.lessons.update', [courseId, form.lessonId])
                : route('admin.courses.curriculum.lessons.store', [courseId, form.sectionId]);
            const data = await request(url, form.lessonId ? 'PUT' : 'POST', payload);
            onSaved(data.curriculum);
            window.bootstrap?.Modal.getInstance(elRef.current)?.hide();
            showToast(data.message, 'success');
        } catch (err) {
            setError(formatErrors(err));
        } finally {
            setSaving(false);
        }
    }

    return (
        <div className="modal fade" ref={elRef} tabIndex="-1" aria-hidden="true">
            <div className="modal-dialog modal-dialog-centered modal-lg">
                <div className="modal-content">
                    <form onSubmit={submit}>
                        <div className="modal-header">
                            <h5 className="modal-title">{form.lessonId ? 'تعديل درس' : 'إضافة درس'}</h5>
                            <button type="button" className="btn-close" data-bs-dismiss="modal"></button>
                        </div>
                        <div className="modal-body">
                            {error && <div className="alert alert-danger py-2 fs-13">{error}</div>}
                            <div className="mb-3">
                                <label className="form-label fw-semibold">عنوان الدرس</label>
                                <input type="text" className="form-control" required value={form.title} onChange={(e) => setField('title', e.target.value)} />
                            </div>
                            <div className="row g-3 mb-3">
                                <div className="col-md-4">
                                    <label className="form-label fw-semibold">مصدر الفيديو</label>
                                    <select className="form-select" value={form.provider} onChange={(e) => setField('provider', e.target.value)}>
                                        <option value="youtube">YouTube</option>
                                        <option value="vimeo">Vimeo</option>
                                        <option value="bunny_stream">Bunny Stream</option>
                                        <option value="bunny_cdn">Bunny CDN</option>
                                    </select>
                                </div>
                                <div className="col-md-4">
                                    <label className="form-label fw-semibold">المدة</label>
                                    <input type="text" className="form-control" dir="ltr" placeholder="12:30" value={form.duration} onChange={(e) => setField('duration', e.target.value)} />
                                    <small className="text-muted fs-11">دقائق:ثوانٍ</small>
                                </div>
                            </div>
                            <div className="mb-0">
                                <label className="form-label fw-semibold">مرجع الفيديو</label>
                                <input type="text" className="form-control" dir="ltr" required value={form.reference} onChange={(e) => setField('reference', e.target.value)} />
                                <small className="text-muted fs-11 d-block mt-1">{PROVIDER_HINTS[form.provider]}</small>
                            </div>
                        </div>
                        <div className="modal-footer">
                            <button type="button" className="btn btn-light border" data-bs-dismiss="modal">إلغاء</button>
                            <button type="submit" className="btn btn-primary" disabled={saving}>
                                {saving ? 'جارٍ الحفظ...' : 'حفظ الدرس'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
});

export default LessonModal;
