import { useMemo, useState } from 'react';

// React port of admin/pages/roles/partials/permissions-form.blade.php — the
// select-all/group-toggle/search/counter logic is plain component state here
// instead of direct DOM manipulation.
export default function PermissionsForm({ groups, selected, onChange }) {
    const [search, setSearch] = useState('');
    const [openGroups, setOpenGroups] = useState(() => new Set([Object.keys(groups)[0]]));

    const groupEntries = Object.entries(groups);
    const totalPerms = groupEntries.reduce((sum, [, g]) => sum + Object.keys(g.permissions || {}).length, 0);
    const selectedSet = useMemo(() => new Set(selected), [selected]);

    const query = search.trim().toLowerCase();
    function matches(name, label) {
        if (!query) return true;
        return name.toLowerCase().includes(query) || label.toLowerCase().includes(query);
    }

    function toggleGroupOpen(groupKey) {
        setOpenGroups((prev) => {
            const next = new Set(prev);
            next.has(groupKey) ? next.delete(groupKey) : next.add(groupKey);
            return next;
        });
    }

    function setAll(checked) {
        const visibleNames = groupEntries.flatMap(([, g]) =>
            Object.entries(g.permissions || {}).filter(([name, label]) => matches(name, label)).map(([name]) => name),
        );
        onChange(checked
            ? Array.from(new Set([...selected, ...visibleNames]))
            : selected.filter((name) => !visibleNames.includes(name)));
    }

    function toggleOne(name, checked) {
        onChange(checked ? [...selected, name] : selected.filter((n) => n !== name));
    }

    function toggleGroup(groupKey, permissions, checked) {
        const names = Object.entries(permissions).filter(([name, label]) => matches(name, label)).map(([name]) => name);
        onChange(checked
            ? Array.from(new Set([...selected, ...names]))
            : selected.filter((n) => !names.includes(n)));
    }

    return (
        <div className="permissions-form mb-0">
            <div className="permissions-panel">
                <div className="perm-toolbar">
                    <div>
                        <label className="form-label fw-bold mb-1 fs-15">
                            <i className="ri-lock-unlock-line me-1 text-primary"></i> الصلاحيات
                        </label>
                        <div className="text-muted fs-12">حدّد الصلاحيات الممنوحة لهذا الدور</div>
                    </div>
                    <div className="d-flex flex-wrap align-items-center gap-2">
                        <span className="perm-counter">{selected.length} / {totalPerms}</span>
                        <button type="button" className="btn btn-sm btn-outline-primary perm-action-btn" onClick={() => setAll(true)}>
                            <i className="ri-checkbox-multiple-line me-1"></i> تحديد الكل
                        </button>
                        <button type="button" className="btn btn-sm btn-outline-secondary perm-action-btn" onClick={() => setAll(false)}>
                            <i className="ri-close-circle-line me-1"></i> إلغاء الكل
                        </button>
                    </div>
                </div>

                <div className="mb-3 perm-search-wrap">
                    <i className="ri-search-line"></i>
                    <input
                        type="search" className="form-control" placeholder="بحث في الصلاحيات..."
                        autoComplete="off" value={search} onChange={(e) => setSearch(e.target.value)}
                    />
                </div>

                <div className="accordion permission-accordion">
                    {groupEntries.map(([groupKey, group]) => {
                        const permissions = group.permissions || {};
                        const entries = Object.entries(permissions);
                        const visibleEntries = entries.filter(([name, label]) => matches(name, label));
                        if (query && visibleEntries.length === 0) return null;

                        const groupSelected = entries.filter(([name]) => selectedSet.has(name));
                        const allSelected = entries.length > 0 && groupSelected.length === entries.length;
                        const indeterminate = !allSelected && groupSelected.length > 0;
                        const isOpen = openGroups.has(groupKey);

                        return (
                            <div className="accordion-item permission-group" key={groupKey}>
                                <h2 className="accordion-header">
                                    <button
                                        className={`accordion-button ${isOpen ? '' : 'collapsed'}`}
                                        type="button"
                                        onClick={() => toggleGroupOpen(groupKey)}
                                    >
                                        <i className="ri-folder-shield-line me-2 opacity-75"></i>
                                        <span className="fw-semibold">{group.label}</span>
                                        <span className="badge bg-primary-transparent text-primary ms-2">{entries.length}</span>
                                    </button>
                                </h2>
                                <div className={`accordion-collapse collapse ${isOpen ? 'show' : ''}`}>
                                    <div className="accordion-body pt-2">
                                        <div className="form-check group-toggle-row mb-0">
                                            <input
                                                className="form-check-input perm-group-toggle" type="checkbox"
                                                checked={allSelected}
                                                ref={(el) => { if (el) el.indeterminate = indeterminate; }}
                                                onChange={(e) => toggleGroup(groupKey, permissions, e.target.checked)}
                                            />
                                            <label className="form-check-label fw-semibold">
                                                تحديد كل صلاحيات «{group.label}»
                                            </label>
                                        </div>
                                        <div className="row g-2">
                                            {visibleEntries.map(([name, label]) => (
                                                <div className="col-md-6 col-lg-4 perm-item" key={name}>
                                                    <div
                                                        className="form-check permission-check-card p-2"
                                                        onClick={(e) => {
                                                            if (e.target.tagName === 'INPUT') return;
                                                            toggleOne(name, !selectedSet.has(name));
                                                        }}
                                                    >
                                                        <input
                                                            className="form-check-input perm-checkbox" type="checkbox"
                                                            checked={selectedSet.has(name)}
                                                            onChange={(e) => toggleOne(name, e.target.checked)}
                                                        />
                                                        <label className="form-check-label w-100">
                                                            <span className="d-block fw-medium fs-13">{label}</span>
                                                            <small>{name}</small>
                                                        </label>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}
