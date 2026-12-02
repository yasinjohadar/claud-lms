import { usePage } from '@inertiajs/react';
import HeaderSearch from '../../Components/Admin/HeaderSearch';
import { toggleThemeMode } from '../../lib/layoutPrefs';

function toggleFullscreen(e) {
    const open = e.currentTarget.querySelector('.full-screen-open');
    const close = e.currentTarget.querySelector('.full-screen-close');

    if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen?.();
        open.classList.add('d-none');
        close.classList.remove('d-none');
        close.classList.add('d-block');
    } else {
        document.exitFullscreen?.();
        close.classList.add('d-none');
        close.classList.remove('d-block');
        open.classList.remove('d-none');
    }
}

export default function Header({ onToggleSidebar }) {
    const { auth } = usePage().props;
    const user = auth?.user;

    return (
        <header className="app-header">
            <div className="main-header-container container-fluid">
                <div className="header-content-left">
                    <div className="header-element">
                        <div className="horizontal-logo">
                            <a href="/" className="header-logo">
                                <svg className="desktop-logo" width="120" height="40" viewBox="0 0 120 40" xmlns="http://www.w3.org/2000/svg">
                                    <rect width="120" height="40" fill="#4f46e5" rx="4" />
                                    <text x="60" y="25" fontFamily="Arial, sans-serif" fontSize="16" fontWeight="bold" fill="white" textAnchor="middle">لوحة التحكم</text>
                                </svg>
                                <svg className="toggle-logo" width="40" height="40" viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg">
                                    <rect width="40" height="40" fill="#4f46e5" rx="4" />
                                    <text x="20" y="25" fontFamily="Arial, sans-serif" fontSize="12" fontWeight="bold" fill="white" textAnchor="middle">LD</text>
                                </svg>
                                <svg className="desktop-white" width="120" height="40" viewBox="0 0 120 40" xmlns="http://www.w3.org/2000/svg">
                                    <rect width="120" height="40" fill="#ffffff" rx="4" />
                                    <text x="60" y="25" fontFamily="Arial, sans-serif" fontSize="16" fontWeight="bold" fill="#1f2937" textAnchor="middle">لوحة التحكم</text>
                                </svg>
                                <svg className="toggle-white" width="40" height="40" viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg">
                                    <rect width="40" height="40" fill="#ffffff" rx="4" />
                                    <text x="20" y="25" fontFamily="Arial, sans-serif" fontSize="12" fontWeight="bold" fill="#1f2937" textAnchor="middle">LD</text>
                                </svg>
                            </a>
                        </div>
                    </div>

                    <div className="header-element">
                        <a
                            aria-label="طيّ الشريط الجانبي"
                            className="sidemenu-toggle header-link hr-navtoggle"
                            href="javascript:void(0);"
                            onClick={(e) => { e.preventDefault(); onToggleSidebar(); }}
                        >
                            <span className="hr-navtoggle__box" aria-hidden="true">
                                <span className="hr-navtoggle__bar"></span>
                                <span className="hr-navtoggle__bar"></span>
                                <span className="hr-navtoggle__bar"></span>
                            </span>
                        </a>
                        <HeaderSearch id="hr-search-panel" />
                    </div>
                </div>

                <div className="header-content-right">
                    <div className="header-element Search-element d-block d-lg-none">
                        <a href="javascript:void(0);" className="header-link dropdown-toggle" data-bs-auto-close="outside" data-bs-toggle="dropdown">
                            <svg xmlns="http://www.w3.org/2000/svg" className="header-link-icon hr-hicon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" /></svg>
                        </a>
                        <ul className="main-header-dropdown dropdown-menu dropdown-menu-end Search-element-dropdown" data-popper-placement="none">
                            <li>
                                <HeaderSearch id="hr-search-panel-mobile" compact />
                            </li>
                        </ul>
                    </div>

                    <div className="header-element header-theme-mode">
                        <a href="javascript:void(0);" className="header-link layout-setting" onClick={(e) => { e.preventDefault(); toggleThemeMode(); }}>
                            <span className="light-layout">
                                <svg xmlns="http://www.w3.org/2000/svg" className="header-link-icon hr-hicon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" d="M21.752 15.002A9.72 9.72 0 0 1 18 15.75c-5.385 0-9.75-4.365-9.75-9.75 0-1.33.266-2.597.748-3.752A9.753 9.753 0 0 0 3 11.25C3 16.635 7.365 21 12.75 21a9.753 9.753 0 0 0 9.002-5.998Z" /></svg>
                            </span>
                            <span className="dark-layout">
                                <svg xmlns="http://www.w3.org/2000/svg" className="header-link-icon hr-hicon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" d="M12 3v2.25m6.364.386-1.591 1.591M21 12h-2.25m-.386 6.364-1.591-1.591M12 18.75V21m-4.773-4.227-1.591 1.591M5.25 12H3m4.227-4.773L5.636 5.636M15.75 12a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0Z" /></svg>
                            </span>
                        </a>
                    </div>

                    <div className="header-element messages-dropdown">
                        <a href="javascript:void(0);" className="header-link dropdown-toggle" data-bs-auto-close="outside" data-bs-toggle="dropdown">
                            <svg xmlns="http://www.w3.org/2000/svg" className="header-link-icon hr-hicon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 0 1-2.25 2.25h-15a2.25 2.25 0 0 1-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0 0 19.5 4.5h-15a2.25 2.25 0 0 0-2.25 2.25m19.5 0v.243a2.25 2.25 0 0 1-1.07 1.916l-7.5 4.615a2.25 2.25 0 0 1-2.36 0L3.32 8.91a2.25 2.25 0 0 1-1.07-1.916V6.75" /></svg>
                            <span className="pulse-danger"></span>
                        </a>
                        <div className="main-header-dropdown dropdown-menu dropdown-menu-end main-header-message" data-popper-placement="none">
                            <div className="menu-header-content bg-primary text-fixed-white">
                                <div className="d-flex align-items-center justify-content-between">
                                    <h6 className="mb-0 fs-15 fw-semibold text-fixed-white">الرسائل</h6>
                                    <span className="badge rounded-pill bg-warning pt-1 text-fixed-black">تحديد الكل كمقروء</span>
                                </div>
                                <p className="dropdown-title-text subtext mb-0 text-fixed-white op-6 pb-0 fs-12">لديك 0 رسائل جديدة</p>
                            </div>
                            <div><hr className="dropdown-divider" /></div>
                            <ul className="list-unstyled mb-0">
                                <li className="dropdown-item text-center py-3">
                                    <p className="text-muted mb-0">لا توجد رسائل جديدة</p>
                                </li>
                            </ul>
                            <div className="text-center dropdown-footer">
                                <a href="javascript:void(0);" className="text-primary fs-13">عرض الكل</a>
                            </div>
                        </div>
                    </div>

                    <div className="header-element notifications-dropdown main-header-notification">
                        <a href="javascript:void(0);" className="header-link dropdown-toggle" data-bs-toggle="dropdown" data-bs-auto-close="outside" aria-expanded="false">
                            <svg xmlns="http://www.w3.org/2000/svg" className="header-link-icon hr-hicon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" d="M14.857 17.082a23.848 23.848 0 0 0 5.454-1.31A8.967 8.967 0 0 1 18 9.75V9A6 6 0 0 0 6 9v.75a8.967 8.967 0 0 1-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 0 1-5.714 0m5.714 0a3 3 0 1 1-5.714 0" /></svg>
                            <span className="pulse-success"></span>
                        </a>
                        <div className="main-header-dropdown dropdown-menu dropdown-menu-end main-header-message" data-popper-placement="none">
                            <div className="menu-header-content bg-primary text-fixed-white">
                                <div className="d-flex align-items-center justify-content-between">
                                    <h6 className="mb-0 fs-15 fw-semibold text-fixed-white">الإشعارات</h6>
                                    <span className="badge rounded-pill bg-warning pt-1 text-fixed-black">تحديد الكل كمقروء</span>
                                </div>
                                <p className="dropdown-title-text subtext mb-0 text-fixed-white op-6 pb-0 fs-12">لديك 0 إشعارات جديدة</p>
                            </div>
                            <div><hr className="dropdown-divider" /></div>
                            <ul className="list-unstyled mb-0">
                                <li className="dropdown-item text-center py-3">
                                    <p className="text-muted mb-0">لا توجد إشعارات جديدة</p>
                                </li>
                            </ul>
                            <div className="text-center dropdown-footer">
                                <a href="javascript:void(0);" className="text-primary fs-13">عرض الكل</a>
                            </div>
                        </div>
                    </div>

                    <div className="header-element header-fullscreen">
                        <a href="javascript:void(0);" className="header-link" onClick={toggleFullscreen}>
                            <svg xmlns="http://www.w3.org/2000/svg" className="full-screen-open full-screen-icon header-link-icon hr-hicon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" d="M3.75 3.75v4.5m0-4.5h4.5m-4.5 0L9 9M3.75 20.25v-4.5m0 4.5h4.5m-4.5 0L9 15M20.25 3.75h-4.5m4.5 0v4.5m0-4.5L15 9m5.25 11.25h-4.5m4.5 0v-4.5m0 4.5L15 15" /></svg>
                            <svg xmlns="http://www.w3.org/2000/svg" className="full-screen-close full-screen-icon header-link-icon hr-hicon d-none" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" d="M9 9V4.5M9 9H4.5M9 9 3.75 3.75M9 15v4.5M9 15H4.5M9 15l-5.25 5.25M15 9h4.5M15 9V4.5M15 9l5.25-5.25M15 15h4.5M15 15v4.5m0-4.5 5.25 5.25" /></svg>
                        </a>
                    </div>

                    <div className="header-element header-sidebar">
                        <a href="javascript:void(0);" className="header-link" data-bs-toggle="offcanvas" data-bs-target="#header-sidebar">
                            <svg xmlns="http://www.w3.org/2000/svg" className="header-link-icon hr-hicon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6A2.25 2.25 0 0 1 6 3.75h2.25A2.25 2.25 0 0 1 10.5 6v2.25a2.25 2.25 0 0 1-2.25 2.25H6a2.25 2.25 0 0 1-2.25-2.25V6ZM3.75 15.75A2.25 2.25 0 0 1 6 13.5h2.25a2.25 2.25 0 0 1 2.25 2.25V18a2.25 2.25 0 0 1-2.25 2.25H6A2.25 2.25 0 0 1 3.75 18v-2.25ZM13.5 6a2.25 2.25 0 0 1 2.25-2.25H18A2.25 2.25 0 0 1 20.25 6v2.25A2.25 2.25 0 0 1 18 10.5h-2.25a2.25 2.25 0 0 1-2.25-2.25V6ZM13.5 15.75a2.25 2.25 0 0 1 2.25-2.25H18a2.25 2.25 0 0 1 2.25 2.25V18A2.25 2.25 0 0 1 18 20.25h-2.25A2.25 2.25 0 0 1 13.5 18v-2.25Z" /></svg>
                        </a>
                    </div>

                    <div className="header-element headerProfile-dropdown">
                        <a href="javascript:void(0);" className="header-link dropdown-toggle" id="mainHeaderProfile" data-bs-toggle="dropdown" data-bs-auto-close="outside" aria-expanded="false">
                            {user?.photo ? (
                                <img src={`/storage/${user.photo}`} alt="صورة المستخدم" width="37" height="37" className="rounded-circle" />
                            ) : (
                                <svg width="37" height="37" viewBox="0 0 37 37" xmlns="http://www.w3.org/2000/svg" className="rounded-circle">
                                    <circle cx="18.5" cy="18.5" r="18.5" fill="#4f46e5" />
                                    <text x="18.5" y="24" fontFamily="Arial, sans-serif" fontSize="14" fontWeight="bold" fill="white" textAnchor="middle">
                                        {(user?.name || '?').toUpperCase().charAt(0)}
                                    </text>
                                </svg>
                            )}
                        </a>
                        <ul className="main-header-dropdown dropdown-menu pt-0 header-profile-dropdown dropdown-menu-end main-profile-menu" aria-labelledby="mainHeaderProfile">
                            <li>
                                <div className="main-header-profile bg-primary menu-header-content text-fixed-white">
                                    <div className="my-auto">
                                        <h6 className="mb-0 lh-1 text-fixed-white">{user?.name}</h6>
                                        <span className="fs-11 op-7 lh-1">{user?.email}</span>
                                        {user?.username && (<><br /><span className="fs-11 op-7 lh-1">@{user.username}</span></>)}
                                    </div>
                                </div>
                            </li>
                            <li>
                                <a className="dropdown-item d-flex" href={route('profile.edit')}>
                                    <i className="bx bx-user-circle fs-18 me-2 op-7"></i>الملف الشخصي
                                </a>
                            </li>
                            <li>
                                <a className="dropdown-item d-flex border-block-end" href={route('profile.edit')}>
                                    <i className="bx bx-cog fs-18 me-2 op-7"></i>عرض الملف الشخصي
                                </a>
                            </li>
                            <li>
                                <a
                                    className="dropdown-item d-flex"
                                    href={route('logout')}
                                    onClick={(e) => { e.preventDefault(); document.getElementById('logout-form').submit(); }}
                                >
                                    <i className="bx bx-log-out fs-18 me-2 op-7"></i>تسجيل الخروج
                                </a>
                                <form id="logout-form" action={route('logout')} method="POST" className="d-none">
                                    <input type="hidden" name="_token" value={document.querySelector('meta[name="csrf-token"]')?.content} />
                                </form>
                            </li>
                        </ul>
                    </div>

                    <div className="header-element">
                        <a href="javascript:void(0);" className="header-link switcher-icon" data-bs-toggle="offcanvas" data-bs-target="#switcher-canvas">
                            <svg xmlns="http://www.w3.org/2000/svg" className="header-link-icon hr-hicon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" d="M10.5 6h9.75M10.5 6a1.5 1.5 0 1 1-3 0m3 0a1.5 1.5 0 1 0-3 0M3.75 6H7.5m3 12h9.75m-9.75 0a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m-3.75 0H7.5m9-6h3.75m-3.75 0a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m-9.75 0h9.75" /></svg>
                        </a>
                    </div>
                </div>
            </div>
        </header>
    );
}
