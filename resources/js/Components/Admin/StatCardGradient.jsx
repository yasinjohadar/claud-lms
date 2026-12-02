export default function StatCardGradient({ variant = 'purple', icon, label, value, hint, col = 'col-sm-6 col-xl-3' }) {
    return (
        <div className={col}>
            <div className={`stat-card-gradient stat-card-gradient--${variant}`}>
                <span className="stat-card-gradient__shine" aria-hidden="true"></span>
                <span className="stat-card-gradient__mesh" aria-hidden="true"></span>
                <span className="stat-card-gradient__bubble stat-card-gradient__bubble--1" aria-hidden="true"></span>
                <span className="stat-card-gradient__bubble stat-card-gradient__bubble--2" aria-hidden="true"></span>
                <span className="stat-card-gradient__bubble stat-card-gradient__bubble--3" aria-hidden="true"></span>
                <span className="stat-card-gradient__glow" aria-hidden="true"></span>
                <div className="stat-card-gradient__icon-wrap">
                    <span className="stat-card-gradient__icon-ring" aria-hidden="true"></span>
                    <div className="stat-card-gradient__icon"><i className={icon}></i></div>
                </div>
                <div className="stat-card-gradient__body">
                    <div className="stat-card-gradient__label">{label}</div>
                    <div className="stat-card-gradient__value">{value}</div>
                    {hint && <div className="stat-card-gradient__hint">{hint}</div>}
                </div>
            </div>
        </div>
    );
}
