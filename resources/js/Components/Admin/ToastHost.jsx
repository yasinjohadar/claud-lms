import { useEffect, useRef, useState } from 'react';
import { onToast } from '../../lib/toast';

let uid = 0;

export default function ToastHost() {
    const [toasts, setToasts] = useState([]);
    const timers = useRef({});

    useEffect(() => onToast(({ message, type }) => {
        const id = ++uid;
        setToasts((list) => [...list, { id, message, type }]);
        timers.current[id] = setTimeout(() => {
            setToasts((list) => list.filter((t) => t.id !== id));
        }, 4000);
    }), []);

    function dismiss(id) {
        clearTimeout(timers.current[id]);
        setToasts((list) => list.filter((t) => t.id !== id));
    }

    if (!toasts.length) return null;

    return (
        <div className="toast-container position-fixed top-0 start-50 translate-middle-x p-3" style={{ zIndex: 1080 }}>
            {toasts.map((t) => (
                <div
                    key={t.id}
                    className={`toast show align-items-center border-0 shadow mb-2 ${t.type === 'success' ? 'text-bg-success' : 'text-bg-danger'}`}
                    role="alert"
                >
                    <div className="d-flex">
                        <div className="toast-body d-flex align-items-center gap-2">
                            <i className={`${t.type === 'success' ? 'ri-checkbox-circle-line' : 'ri-error-warning-line'} fs-18`}></i>
                            {t.message}
                        </div>
                        <button type="button" className="btn-close btn-close-white me-2 m-auto" onClick={() => dismiss(t.id)}></button>
                    </div>
                </div>
            ))}
        </div>
    );
}
