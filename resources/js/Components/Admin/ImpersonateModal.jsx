import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { showToast } from '../../lib/toast';

function copyLink(url, onCopied) {
    if (!navigator.clipboard) return;
    navigator.clipboard.writeText(url).then(() => onCopied?.(true)).catch(() => onCopied?.(false));
}

// Ref-driven port of admin/partials/students/impersonate-modal.blade.php +
// impersonate-scripts.blade.php.
const ImpersonateModal = forwardRef(function ImpersonateModal(_, ref) {
    const elRef = useRef(null);
    const [state, setState] = useState(null);
    const [copied, setCopied] = useState(false);
    const [openToken, setOpenToken] = useState(0);

    useImperativeHandle(ref, () => ({
        async open({ url, studentName }) {
            try {
                const res = await fetch(url, {
                    method: 'POST',
                    headers: {
                        'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content,
                        Accept: 'application/json',
                    },
                });
                const data = await res.json();

                if (!res.ok || !data.success) {
                    showToast(data.message || 'حدث خطأ أثناء إنشاء رابط الدخول', 'error');
                    return;
                }

                setState({ url: data.url, studentName: data.student_name || studentName, expiresIn: data.expires_in_minutes || 60 });
                setCopied(false);
                copyLink(data.url, setCopied);
                setOpenToken((t) => t + 1);
            } catch {
                showToast('تعذّر الاتصال بالخادم', 'error');
            }
        },
    }));

    // Wait for React to commit the populated state above before telling
    // Bootstrap to show() — showing against stale/empty markup is what left
    // the delete confirm modal stuck on just the backdrop.
    useEffect(() => {
        if (openToken === 0 || !elRef.current) return;
        window.bootstrap?.Modal.getOrCreateInstance(elRef.current).show();
    }, [openToken]);

    return (
        <div className="modal fade" ref={elRef} tabIndex="-1" aria-hidden="true">
            <div className="modal-dialog modal-dialog-centered">
                <div className="modal-content">
                    <div className="modal-header bg-success text-fixed-white border-0">
                        <h5 className="modal-title fw-bold">
                            <i className="ri-shield-user-line me-2"></i>
                            الدخول كـ {state?.studentName}
                        </h5>
                        <button type="button" className="btn-close btn-close-white" data-bs-dismiss="modal" aria-label="إغلاق"></button>
                    </div>
                    <div className="modal-body pt-3">
                        <div className={`alert alert-success d-flex align-items-center gap-2 mb-3 ${copied ? '' : 'd-none'}`}>
                            <i className="ri-checkbox-circle-fill fs-18"></i>
                            <span>تم نسخ الرابط تلقائياً!</span>
                        </div>

                        <div className="border rounded p-3 mb-3">
                            <p className="fw-semibold mb-2"><i className="ri-keyboard-line me-1"></i> الخطوات:</p>
                            <ol className="mb-0 ps-3 fs-13">
                                <li className="mb-1">اضغط <kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>N</kbd> لفتح نافذة مخفية</li>
                                <li className="mb-1">اضغط <kbd>Ctrl</kbd> + <kbd>V</kbd> للصق الرابط</li>
                                <li>اضغط <kbd>Enter</kbd></li>
                            </ol>
                        </div>

                        <label className="form-label fs-12 text-muted mb-1">الرابط (تم نسخه):</label>
                        <div className="input-group mb-2">
                            <input type="text" className="form-control" readOnly dir="ltr" value={state?.url || ''} onFocus={(e) => e.target.select()} />
                            <button className="btn btn-outline-secondary" type="button" title="نسخ مرة أخرى" onClick={() => state?.url && copyLink(state.url, setCopied)}>
                                <i className="ri-file-copy-line"></i>
                            </button>
                        </div>
                        <p className="text-center text-muted fs-12 mb-0">
                            <i className="ri-time-line"></i> صالح لمدة {state?.expiresIn || 60} دقيقة، ولمرة واحدة فقط
                        </p>
                    </div>
                    <div className="modal-footer border-0 pt-0">
                        <button type="button" className="btn btn-light border" data-bs-dismiss="modal">إغلاق</button>
                    </div>
                </div>
            </div>
        </div>
    );
});

export default ImpersonateModal;
