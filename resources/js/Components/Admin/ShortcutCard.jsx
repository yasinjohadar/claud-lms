import { Link } from '@inertiajs/react';

export default function ShortcutCard({ url, title, description, icon, icon_color = 'primary', badge, col = 'col-lg-2 col-md-4 col-sm-6' }) {
    return (
        <div className={col}>
            <Link href={url} className={`shortcut-card shortcut-card--${icon_color} text-decoration-none`}>
                <span className="shortcut-card__shine" aria-hidden="true"></span>
                <span className="shortcut-card__accent" aria-hidden="true"></span>
                <span className="shortcut-card__icon-wrap">
                    <span className="shortcut-card__icon-ring" aria-hidden="true"></span>
                    <span className={`shortcut-card__icon shortcut-card__icon--${icon_color}`}>
                        <i className={icon}></i>
                    </span>
                </span>
                <div className="shortcut-card__title">{title}</div>
                <div className="shortcut-card__desc">{description}</div>
                {badge && <span className="shortcut-card__badge">{badge}</span>}
                <span className="shortcut-card__arrow" aria-hidden="true"><i className="ri-arrow-left-s-line"></i></span>
            </Link>
        </div>
    );
}
