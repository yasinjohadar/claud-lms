import { router } from '@inertiajs/react';

// Consumes Laravel's paginator ->toArray() shape ({ links: [{url,label,active}] }).
export default function Pagination({ meta, only = [] }) {
    if (!meta || !meta.links || meta.last_page <= 1) return null;

    function go(url) {
        if (!url) return;
        router.get(url, {}, { preserveState: true, preserveScroll: true, only });
    }

    return (
        <nav>
            <ul className="pagination mb-0 flex-wrap">
                {meta.links.map((link, i) => (
                    <li key={i} className={`page-item ${link.active ? 'active' : ''} ${!link.url ? 'disabled' : ''}`}>
                        <button
                            type="button"
                            className="page-link"
                            disabled={!link.url}
                            onClick={() => go(link.url)}
                            dangerouslySetInnerHTML={{ __html: link.label }}
                        />
                    </li>
                ))}
            </ul>
        </nav>
    );
}
