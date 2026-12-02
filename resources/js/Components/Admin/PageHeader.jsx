import { Link } from '@inertiajs/react';

export default function PageHeader({ breadcrumbs = [], title, subtitle, actions }) {
    return (
        <div className="page-header-premium mb-4">
            {breadcrumbs.length > 0 && (
                <nav className="page-breadcrumb mb-2" aria-label="breadcrumb">
                    <ol className="breadcrumb mb-0">
                        {breadcrumbs.map((crumb, i) => (
                            i === breadcrumbs.length - 1 ? (
                                <li className="breadcrumb-item active" aria-current="page" key={i}>{crumb.label}</li>
                            ) : (
                                <li className="breadcrumb-item" key={i}>
                                    {crumb.inertia ? (
                                        <Link href={crumb.url}>{crumb.label}</Link>
                                    ) : crumb.url ? (
                                        <a href={crumb.url}>{crumb.label}</a>
                                    ) : crumb.label}
                                </li>
                            )
                        ))}
                    </ol>
                </nav>
            )}
            <div className="d-md-flex d-block align-items-start justify-content-between gap-3">
                <div>
                    <h4 className="page-title fw-bold fs-22 mb-1">{title}</h4>
                    {subtitle && <p className="text-muted fs-13 mb-0">{subtitle}</p>}
                </div>
                {actions && <div className="action-card flex-shrink-0">{actions}</div>}
            </div>
        </div>
    );
}
