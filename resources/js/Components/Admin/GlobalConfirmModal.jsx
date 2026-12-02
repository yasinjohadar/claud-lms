import { useEffect, useRef, useState } from 'react';
import { onConfirmRequest } from '../../lib/confirm';

const ICONS = {
    danger: 'ri-delete-bin-7-line',
    warning: 'ri-alert-line',
    success: 'ri-checkbox-circle-line',
    info: 'ri-information-line',
    primary: 'ri-shield-check-line',
};
const CONFIRM_CLASS = { danger: 'btn-danger', warning: 'btn-warning', success: 'btn-success', info: 'btn-info', primary: 'btn-primary' };
const TITLE_CLASS = { danger: 'text-danger', warning: 'text-warning', success: 'text-success', info: 'text-info', primary: 'text-primary' };

// Single project-wide confirm dialog — triggered from anywhere via
// confirmAction({...}) (see lib/confirm.js), mounted once in AdminLayout.
//
// The Bootstrap Modal.show() call must run in an effect AFTER React has
// committed the new config to the DOM, not synchronously inside the event
// handler that sets it — otherwise Bootstrap starts its show/transition
// sequence against the previous (possibly empty) markup and the dialog gets
// stuck showing only the backdrop.
export default function GlobalConfirmModal() {
    const elRef = useRef(null);
    const [config, setConfig] = useState(null);
    const [openToken, setOpenToken] = useState(0);
    const [busy, setBusy] = useState(false);

    useEffect(() => onConfirmRequest((options) => {
        setConfig({ variant: 'danger', confirmText: 'تأكيد', cancelText: 'إلغاء', ...options });
        setOpenToken((t) => t + 1);
    }), []);

    useEffect(() => {
        if (openToken === 0 || !elRef.current) return;
        window.bootstrap?.Modal.getOrCreateInstance(elRef.current).show();
    }, [openToken]);

    if (!config) {
        return <div className="modal fade" ref={elRef} tabIndex="-1" aria-hidden="true"></div>;
    }

    const variant = config.variant || 'danger';

    async function handleConfirm() {
        setBusy(true);
        try {
            await config.onConfirm?.();
            window.bootstrap?.Modal.getInstance(elRef.current)?.hide();
        } finally {
            setBusy(false);
        }
    }

    return (
        <div className="modal fade modal-user-action modal-confirm" ref={elRef} tabIndex="-1" aria-hidden="true">
            <div className="modal-dialog modal-dialog-centered">
                <div className="modal-content">
                    <div className="modal-confirm__accent" aria-hidden="true"></div>
                    <div className="modal-header">
                        <h5 className="modal-title visually-hidden">{config.title}</h5>
                        <button type="button" className="btn-close ms-auto" data-bs-dismiss="modal" aria-label="إغلاق"></button>
                    </div>
                    <div className="modal-body text-center">
                        <div className={`action-modal-icon action-modal-icon--${variant}`} aria-hidden="true">
                            <i className={ICONS[variant]}></i>
                        </div>
                        <h4 className={`modal-confirm__title mb-2 fw-bold ${TITLE_CLASS[variant]}`}>{config.title}</h4>
                        {config.subject && <p className="action-modal-user mb-1">{config.subject}</p>}
                        {config.subjectMeta && <p className="modal-confirm__meta mb-3">{config.subjectMeta}</p>}
                        {config.message && <p className="modal-confirm__message mb-0">{config.message}</p>}
                    </div>
                    <div className="modal-footer justify-content-center flex-wrap">
                        <button type="button" className="btn btn-light border btn-lg px-4" data-bs-dismiss="modal" disabled={busy}>
                            <i className="ri-close-line me-1"></i> {config.cancelText}
                        </button>
                        <button
                            type="button"
                            className={`btn ${CONFIRM_CLASS[variant]} btn-lg px-4 modal-confirm__submit`}
                            onClick={handleConfirm}
                            disabled={busy}
                        >
                            <i className={`${ICONS[variant]} me-1`}></i>
                            {busy ? '...' : config.confirmText}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
