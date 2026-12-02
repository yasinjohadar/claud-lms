import { useEffect, useState } from 'react';
import { isDarkMode, setThemeMode, isSidebarCollapsed, setSidebarCollapsed } from '../../lib/layoutPrefs';

// Minimal port of admin/layouts/switcher.blade.php — the original offcanvas panel
// had ~10 sections (RTL/LTR direction, horizontal nav, menu-interaction styles,
// color pickers, background images…) none of which fit this admin's fixed
// Arabic-RTL vertical layout, and some (LTR, horizontal nav) would actively break
// it. Keeping only the two toggles that are meaningful here: theme mode (already
// duplicated on the header's moon/sun icon — kept in sync via shared layoutPrefs)
// and sidebar collapse.
export default function Switcher() {
    const [dark, setDark] = useState(false);
    const [collapsed, setCollapsed] = useState(false);

    useEffect(() => {
        function sync() {
            setDark(isDarkMode());
            setCollapsed(isSidebarCollapsed());
        }
        sync();
        const el = document.getElementById('switcher-canvas');
        el?.addEventListener('show.bs.offcanvas', sync);
        return () => el?.removeEventListener('show.bs.offcanvas', sync);
    }, []);

    function chooseTheme(mode) {
        setThemeMode(mode);
        setDark(mode === 'dark');
    }

    function chooseSidebar(nextCollapsed) {
        setSidebarCollapsed(nextCollapsed);
        setCollapsed(nextCollapsed);
    }

    function resetAll() {
        chooseTheme('light');
        chooseSidebar(false);
    }

    return (
        <div className="offcanvas offcanvas-end theme-switcher-premium" tabIndex="-1" id="switcher-canvas" aria-labelledby="offcanvasRightLabel">
            <div className="offcanvas-header theme-switcher-premium__header">
                <div>
                    <h5 className="offcanvas-title mb-0" id="offcanvasRightLabel">
                        <i className="ri-palette-line me-2"></i>إعدادات العرض
                    </h5>
                    <p className="theme-switcher-premium__subtitle mb-0">خصّص مظهر لوحة التحكم</p>
                </div>
                <button type="button" className="btn-close" data-bs-dismiss="offcanvas" aria-label="إغلاق"></button>
            </div>
            <div className="offcanvas-body theme-switcher-premium__body">
                <div className="switcher-section">
                    <p className="switcher-style-head">وضع لون السمة</p>
                    <div className="row switcher-style gx-2">
                        <div className="col-6">
                            <div className="form-check switch-select switch-chip">
                                <input className="form-check-input" type="radio" name="theme-style" id="switcher-light-theme" checked={!dark} onChange={() => chooseTheme('light')} />
                                <label className="form-check-label" htmlFor="switcher-light-theme">
                                    <i className="ri-sun-line me-1"></i> فاتح
                                </label>
                            </div>
                        </div>
                        <div className="col-6">
                            <div className="form-check switch-select switch-chip">
                                <input className="form-check-input" type="radio" name="theme-style" id="switcher-dark-theme" checked={dark} onChange={() => chooseTheme('dark')} />
                                <label className="form-check-label" htmlFor="switcher-dark-theme">
                                    <i className="ri-moon-line me-1"></i> داكن
                                </label>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="switcher-section sidemenu-layout-styles">
                    <p className="switcher-style-head">القائمة الجانبية</p>
                    <div className="row switcher-style gx-2">
                        <div className="col-6">
                            <div className="form-check switch-select switch-chip">
                                <input className="form-check-input" type="radio" name="sidemenu-layout-styles" id="switcher-default-menu" checked={!collapsed} onChange={() => chooseSidebar(false)} />
                                <label className="form-check-label" htmlFor="switcher-default-menu">افتراضي</label>
                            </div>
                        </div>
                        <div className="col-6">
                            <div className="form-check switch-select switch-chip">
                                <input className="form-check-input" type="radio" name="sidemenu-layout-styles" id="switcher-closed-menu" checked={collapsed} onChange={() => chooseSidebar(true)} />
                                <label className="form-check-label" htmlFor="switcher-closed-menu">مغلقة</label>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="theme-switcher-premium__footer">
                    <button type="button" className="btn theme-switcher-premium__reset w-100" onClick={resetAll}>
                        <i className="ri-restart-line me-1"></i> إعادة ضبط
                    </button>
                </div>
            </div>
        </div>
    );
}
