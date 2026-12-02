import { useEffect, useRef } from 'react';

// Ports assets/js/simplebar.js's init logic into a React-safe hook — the
// classic script queries `#sidebar-scroll` synchronously at parse time,
// before React has mounted the sidebar, and crashes with `new SimpleBar(null)`.
export default function useSimpleBar() {
    const ref = useRef(null);

    useEffect(() => {
        if (!ref.current || typeof window.SimpleBar === 'undefined') return undefined;

        const instance = new window.SimpleBar(ref.current, { autoHide: true });

        return () => instance.unMount();
    }, []);

    return ref;
}
