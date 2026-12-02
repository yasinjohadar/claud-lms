import { useEffect, useRef, useState } from 'react';

const MIN_LENGTH = 2;
const DEBOUNCE_MS = 300;

// React port of public/assets/js/admin-header-search.js — same debounce/fetch/keyboard-nav
// behavior, driven by state instead of direct DOM manipulation.
export default function HeaderSearch({ id, compact }) {
    const [term, setTerm] = useState('');
    const [open, setOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(false);
    const [results, setResults] = useState([]);
    const [activeIndex, setActiveIndex] = useState(-1);

    const containerRef = useRef(null);
    const debounceRef = useRef(null);
    const abortRef = useRef(null);

    useEffect(() => {
        function onDocClick(event) {
            if (containerRef.current && !containerRef.current.contains(event.target)) {
                setOpen(false);
            }
        }
        document.addEventListener('click', onDocClick);
        return () => document.removeEventListener('click', onDocClick);
    }, []);

    function runSearch(value) {
        if (abortRef.current) abortRef.current.abort();
        const controller = new AbortController();
        abortRef.current = controller;

        setLoading(true);
        setError(false);
        setOpen(true);

        fetch(`${route('admin.users.search-header')}?q=${encodeURIComponent(value)}`, {
            headers: { 'X-Requested-With': 'XMLHttpRequest' },
            signal: controller.signal,
        })
            .then((response) => {
                if (!response.ok) throw new Error('bad-response');
                return response.json();
            })
            .then((data) => {
                setResults(Array.isArray(data) ? data : []);
                setActiveIndex(-1);
                setLoading(false);
            })
            .catch((err) => {
                if (err && err.name === 'AbortError') return;
                setError(true);
                setLoading(false);
            });
    }

    function handleChange(e) {
        const value = e.target.value;
        setTerm(value);
        clearTimeout(debounceRef.current);

        if (value.trim().length < MIN_LENGTH) {
            setOpen(false);
            setResults([]);
            return;
        }

        debounceRef.current = setTimeout(() => runSearch(value.trim()), DEBOUNCE_MS);
    }

    function goToResult(result) {
        if (result) window.location.href = result.url;
    }

    function handleKeyDown(e) {
        if (!open || !results.length) return;

        if (e.key === 'ArrowDown') {
            e.preventDefault();
            setActiveIndex((i) => (i + 1 >= results.length ? 0 : i + 1));
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            setActiveIndex((i) => (i - 1 < 0 ? results.length - 1 : i - 1));
        } else if (e.key === 'Enter') {
            e.preventDefault();
            goToResult(results[activeIndex >= 0 ? activeIndex : 0]);
        } else if (e.key === 'Escape') {
            setOpen(false);
        }
    }

    const panelId = id || 'hr-search-panel';

    return (
        <div
            ref={containerRef}
            className={compact ? 'input-group w-100 p-2 hr-search hr-search--compact' : 'main-header-center hr-search d-none d-lg-block'}
        >
            <input
                className="form-control hr-search__input"
                placeholder="ابحث باسم الطالب أو بريده أو رقمه..."
                type="search"
                role="combobox"
                aria-expanded={open}
                aria-autocomplete="list"
                aria-controls={panelId}
                autoComplete="off"
                aria-label="بحث"
                value={term}
                onChange={handleChange}
                onFocus={() => term.trim().length >= MIN_LENGTH && results.length > 0 && setOpen(true)}
                onKeyDown={handleKeyDown}
            />
            {compact ? (
                <button type="button" className="btn btn-primary d-inline-flex align-items-center" aria-label="بحث">
                    <svg xmlns="http://www.w3.org/2000/svg" className="hr-search__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" />
                    </svg>
                </button>
            ) : (
                <>
                    <button className="btn hr-search__btn" type="button" aria-label="بحث">
                        <svg xmlns="http://www.w3.org/2000/svg" className="hr-search__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                            <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" />
                        </svg>
                    </button>
                    <span className="hr-search__underline" aria-hidden="true"></span>
                </>
            )}
            <div className="hr-search__panel" id={panelId} role="listbox" aria-label="نتائج البحث" hidden={!open}>
                {loading && (
                    <div className="hr-search__loading"><span></span><span></span><span></span></div>
                )}
                {!loading && error && (
                    <p className="hr-search__note hr-search__note--error">تعذّر تحميل النتائج، حاول مرة أخرى</p>
                )}
                {!loading && !error && open && results.length === 0 && (
                    <p className="hr-search__note">لا توجد نتائج مطابقة</p>
                )}
                {!loading && !error && results.map((result, index) => {
                    const meta = [result.email, result.phone].filter(Boolean).join(' · ');
                    return (
                        <button
                            key={result.url || index}
                            type="button"
                            id={`${panelId}-item-${index}`}
                            className={`hr-search__item${index === activeIndex ? ' is-active' : ''}`}
                            role="option"
                            onClick={() => goToResult(result)}
                        >
                            {result.photo_url ? (
                                <img className="hr-search__avatar" src={result.photo_url} alt="" />
                            ) : (
                                <span className="hr-search__avatar hr-search__avatar--letter">
                                    {(result.name || '?').trim().charAt(0)}
                                </span>
                            )}
                            <span className="hr-search__body">
                                <span className="hr-search__title">{result.name}</span>
                                {meta && <span className="hr-search__meta">{meta}</span>}
                            </span>
                        </button>
                    );
                })}
            </div>
        </div>
    );
}
