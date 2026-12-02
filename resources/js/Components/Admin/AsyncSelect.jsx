import { useEffect, useRef, useState } from 'react';

// Minimal debounced remote-search select — replaces the jQuery/Select2 stack
// the Blade grant-enrollment modal used, reusing the same {results:[{id,text}]}
// endpoint shape (admin.enrollments.search-students / search-courses).
export default function AsyncSelect({ url, placeholder, value, onChange, disabled }) {
    const [term, setTerm] = useState('');
    const [open, setOpen] = useState(false);
    const [options, setOptions] = useState([]);
    const containerRef = useRef(null);
    const debounceRef = useRef(null);

    useEffect(() => {
        function onDocClick(e) {
            if (containerRef.current && !containerRef.current.contains(e.target)) setOpen(false);
        }
        document.addEventListener('click', onDocClick);
        return () => document.removeEventListener('click', onDocClick);
    }, []);

    function search(q) {
        fetch(`${url}?search=${encodeURIComponent(q)}`, { headers: { Accept: 'application/json' } })
            .then((r) => r.json())
            .then((data) => setOptions(data.results || []));
    }

    function handleFocus() {
        setOpen(true);
        if (!options.length) search('');
    }

    function handleInput(e) {
        const v = e.target.value;
        setTerm(v);
        clearTimeout(debounceRef.current);
        debounceRef.current = setTimeout(() => search(v), 250);
    }

    function select(option) {
        onChange(option);
        setTerm('');
        setOpen(false);
    }

    return (
        <div className="position-relative" ref={containerRef}>
            {value ? (
                <div className="form-control d-flex align-items-center justify-content-between">
                    <span>{value.text}</span>
                    {!disabled && (
                        <button type="button" className="btn-close btn-sm" onClick={() => onChange(null)} aria-label="مسح"></button>
                    )}
                </div>
            ) : (
                <input
                    type="text"
                    className="form-control"
                    placeholder={placeholder}
                    value={term}
                    disabled={disabled}
                    onFocus={handleFocus}
                    onChange={handleInput}
                    autoComplete="off"
                />
            )}
            {open && !value && options.length > 0 && (
                <ul className="list-group position-absolute w-100 shadow-sm" style={{ zIndex: 1060, maxHeight: 220, overflowY: 'auto' }}>
                    {options.map((opt) => (
                        <li
                            key={opt.id}
                            className="list-group-item list-group-item-action"
                            role="button"
                            onClick={() => select(opt)}
                        >
                            {opt.text}
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}
