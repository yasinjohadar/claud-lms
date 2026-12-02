import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { request, formatErrors } from '../../../lib/curriculumApi';
import { showToast } from '../../../lib/toast';

const SectionModal = forwardRef(function SectionModal({ courseId, onSaved }, ref) {
    const elRef = useRef(null);
    const [sectionId, setSectionId] = useState(null);
    const [title, setTitle] = useState('');
    const [error, setError] = useState('');
    const [saving, setSaving] = useState(false);
    const [openToken, setOpenToken] = useState(0);

    useImperativeHandle(ref, () => ({
        open({ id, title: sectionTitle } = {}) {
            setSectionId(id || null);
            setTitle(sectionTitle || '');
            setError('');
            setOpenToken((t) => t + 1);
        },
    }));

    useEffect(() => {
        if (openToken === 0 || !elRef.current) return;
        window.bootstrap?.Modal.getOrCreateInstance(elRef.current).show();
    }, [openToken]);

    async function submit(e) {
        e.preventDefault();
        setSaving(true);
        setError('');
        try {
            const url = sectionId
                ? route('admin.courses.curriculum.sections.update', [courseId, sectionId])
                : route('admin.courses.curriculum.sections.store', courseId);
            const data = await request(url, sectionId ? 'PUT' : 'POST', { title });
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
            <div className="modal-dialog modal-dialog-centered">
                <div className="modal-content">
                    <form onSubmit={submit}>
                        <div className="modal-header">
                            <h5 className="modal-title">{sectionId ? 'تعديل قسم' : 'إضافة قسم'}</h5>
                            <button type="button" className="btn-close" data-bs-dismiss="modal"></button>
                        </div>
                        <div className="modal-body">
                            {error && <div className="alert alert-danger py-2 fs-13">{error}</div>}
                            <div className="mb-0">
                                <label className="form-label fw-semibold">عنوان القسم</label>
                                <input
                                    type="text" className="form-control" required placeholder="مثال: مقدمة الدورة"
                                    value={title} onChange={(e) => setTitle(e.target.value)}
                                />
                            </div>
                        </div>
                        <div className="modal-footer">
                            <button type="button" className="btn btn-light border" data-bs-dismiss="modal">إلغاء</button>
                            <button type="submit" className="btn btn-primary" disabled={saving}>
                                {saving ? 'جارٍ الحفظ...' : 'حفظ القسم'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
});

export default SectionModal;
