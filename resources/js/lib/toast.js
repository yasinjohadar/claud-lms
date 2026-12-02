const EVENT = 'admin-toast';

export function showToast(message, type = 'success') {
    window.dispatchEvent(new CustomEvent(EVENT, { detail: { message, type } }));
}

export function onToast(handler) {
    const listener = (e) => handler(e.detail);
    window.addEventListener(EVENT, listener);
    return () => window.removeEventListener(EVENT, listener);
}
