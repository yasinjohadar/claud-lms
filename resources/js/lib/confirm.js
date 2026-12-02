const EVENT = 'admin-confirm';

// confirmAction({ title, message, subject, subjectMeta, variant, confirmText, cancelText, onConfirm })
// onConfirm may return a Promise — the confirm button shows a busy state until it resolves.
export function confirmAction(options) {
    window.dispatchEvent(new CustomEvent(EVENT, { detail: options }));
}

export function onConfirmRequest(handler) {
    const listener = (e) => handler(e.detail);
    window.addEventListener(EVENT, listener);
    return () => window.removeEventListener(EVENT, listener);
}
