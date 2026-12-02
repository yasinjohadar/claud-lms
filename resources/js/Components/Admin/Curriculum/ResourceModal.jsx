import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { requestFormData, formatErrors } from '../../../lib/curriculumApi';
import { showToast } from '../../../lib/toast';

const initialState = {
    resourceId: null, sectionId: 'global', title: '', type: 'link', url: '',
    description: '', published: true, currentFileName: '',
};

const ResourceModal = forwardRef(function ResourceModal({ courseId, sections, onSaved }, ref) {
    const elRef = useRef(null);
    const fileInputRef = useRef(null);
    const [form, setForm] = useState(initialState);
    const [error, setError] = useState('');
    const [saving, setSaving] = useState(false);
    const [openToken, setOpenToken] = useState(0);

    useImperativeHandle(ref, () => ({
        open({ id, scope, sectionId, title, type, url, description, fileName, published } = {}) {
            setForm({
                resourceId: id || null,
                sectionId: scope === 'section' ? sectionId : (sectionId ?? 'global'),
                title: title || '',
                type: type || 'link',
                url: url || '',
                description: description || '',
                published: published ?? true,
                currentFileName: fileName || '',
            });
            setError('');
            if (fileInputRef.current) fileInputRef.current.value = '';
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
            const formData = new FormData();
            formData.append('title', form.title);
            formData.append('type', form.type);
            formData.append('course_section_id', form.sectionId ?? 'global');
            formData.append('description', form.description || '');
            formData.append('is_published', form.published ? '1' : '0');
            if (form.type === 'link') {
                formData.append('url', form.url);
            } else if (fileInputRef.current?.files?.[0]) {
                formData.append('file', fileInputRef.current.files[0]);
            }

            const url = form.resourceId
                ? route('admin.courses.curriculum.resources.update', [courseId, form.resourceId])
                : route('admin.courses.curriculum.resources.store', courseId);
            const data = await requestFormData(url, form.resourceId ? 'PUT' : 'POST', formData);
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
                            <h5 className="modal-title">{form.resourceId ? 'تعديل مورد' : 'إضافة مورد'}</h5>
                            <button type="button" className="btn-close" data-bs-dismiss="modal"></button>
                        </div>
                        <div className="modal-body">
                            {error && <div className="alert alert-danger py-2 fs-13">{error}</div>}
                            <div className="row g-3 mb-3">
                                <div className="col-md-8">
                                    <label className="form-label fw-semibold">عنوان المورد</label>
                                    <input type="text" className="form-control" required value={form.title} onChange={(e) => setField('title', e.target.value)} />
                                </div>
                                <div className="col-md-4">
                                    <label className="form-label fw-semibold">النوع</label>
                                    <select className="form-select" value={form.type} onChange={(e) => setField('type', e.target.value)}>
                                        <option value="link">رابط</option>
                                        <option value="file">ملف</option>
                                    </select>
                                </div>
                            </div>
                            <div className="mb-3">
                                <label className="form-label fw-semibold">الربط</label>
                                <select className="form-select" value={form.sectionId ?? 'global'} onChange={(e) => setField('sectionId', e.target.value)}>
                                    <option value="global">مورد عام (صفحة مستقلة)</option>
                                    {sections.map((s) => <option value={s.id} key={s.id}>قسم: {s.title}</option>)}
                                </select>
                            </div>
                            {form.type === 'link' ? (
                                <div className="mb-3">
                                    <label className="form-label fw-semibold">الرابط</label>
                                    <input type="url" className="form-control" dir="ltr" placeholder="https://" value={form.url} onChange={(e) => setField('url', e.target.value)} />
                                </div>
                            ) : (
                                <div className="mb-3">
                                    <label className="form-label fw-semibold">الملف</label>
                                    <input type="file" className="form-control" ref={fileInputRef} />
                                    {form.currentFileName && <small className="text-muted fs-11 d-block mt-1">الملف الحالي: {form.currentFileName}</small>}
                                </div>
                            )}
                            <div className="mb-3">
                                <label className="form-label fw-semibold">الوصف (للموارد العامة)</label>
                                <textarea className="form-control" rows={3} placeholder="وصف اختياري يظهر في صفحة المورد" value={form.description} onChange={(e) => setField('description', e.target.value)} />
                            </div>
                            <div className="form-check">
                                <input className="form-check-input" type="checkbox" id="resourcePublished" checked={form.published} onChange={(e) => setField('published', e.target.checked)} />
                                <label className="form-check-label" htmlFor="resourcePublished">منشور</label>
                            </div>
                        </div>
                        <div className="modal-footer">
                            <button type="button" className="btn btn-light border" data-bs-dismiss="modal">إلغاء</button>
                            <button type="submit" className="btn btn-primary" disabled={saving}>
                                {saving ? 'جارٍ الحفظ...' : 'حفظ المورد'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
});

export default ResourceModal;
