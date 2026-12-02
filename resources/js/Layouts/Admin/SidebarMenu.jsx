import { useState } from 'react';
import { Link, usePage } from '@inertiajs/react';

function matchesAny(patterns) {
    if (!patterns || !patterns.length) return false;
    return patterns.some((pattern) => route().current(pattern));
}

function isBranchActive(item) {
    if (item.match && matchesAny(item.match)) return true;
    if (item.children) return item.children.some(isBranchActive);
    return false;
}

function SidebarItem({ item, depth = 0, permissions }) {
    if (item.permission && !permissions.includes(item.permission)) {
        return null;
    }

    const active = isBranchActive(item);
    const hasChildren = Array.isArray(item.children) && item.children.length > 0;
    const [open, setOpen] = useState(active);

    if (!hasChildren) {
        const label = (
            <>
                {depth === 0 && item.icon && (
                    <span className={`side-menu__icon side-menu__icon--boxed ${item.iconClass || ''}`}>
                        <i className={item.icon}></i>
                    </span>
                )}
                <span className="side-menu__label">{item.label}</span>
            </>
        );

        return (
            <li className={`slide ${active ? 'active' : ''}`}>
                {item.inertia ? (
                    <Link href={item.route ? route(item.route) : '#'} className={`side-menu__item ${active ? 'active' : ''}`}>
                        {label}
                    </Link>
                ) : (
                    <a href={item.route ? route(item.route) : 'javascript:void(0);'} className={`side-menu__item ${active ? 'active' : ''}`}>
                        {label}
                    </a>
                )}
            </li>
        );
    }

    const visibleChildren = item.children.filter(
        (child) => !child.permission || permissions.includes(child.permission),
    );

    if (!visibleChildren.length) {
        return null;
    }

    return (
        <li className={`slide has-sub ${open || active ? 'open active' : ''}`}>
            <a
                href="javascript:void(0);"
                className={`side-menu__item ${active ? 'active' : ''}`}
                onClick={(e) => {
                    e.preventDefault();
                    setOpen((v) => !v);
                }}
            >
                {depth === 0 && item.icon && (
                    <span className={`side-menu__icon side-menu__icon--boxed ${item.iconClass || ''}`}>
                        <i className={item.icon}></i>
                    </span>
                )}
                <span className="side-menu__label">{item.label}</span>
                <i className="ri-arrow-left-s-line side-menu__angle"></i>
            </a>
            <ul className={`slide-menu child${depth + 1}`} style={{ display: open ? 'block' : 'none' }}>
                {visibleChildren.map((child, idx) => (
                    <SidebarItem key={idx} item={child} depth={depth + 1} permissions={permissions} />
                ))}
            </ul>
        </li>
    );
}

export default function SidebarMenu({ items }) {
    const { auth } = usePage().props;
    const permissions = auth?.permissions || [];

    return (
        <ul className="main-menu">
            {items.map((item, idx) => (
                <SidebarItem key={idx} item={item} depth={0} permissions={permissions} />
            ))}
        </ul>
    );
}
