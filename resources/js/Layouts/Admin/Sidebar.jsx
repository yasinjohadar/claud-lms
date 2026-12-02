import { Link } from '@inertiajs/react';
import SidebarMenu from './SidebarMenu';
import { menu } from './menuConfig';
import useSimpleBar from '../../hooks/useSimpleBar';

export default function Sidebar() {
    const scrollRef = useSimpleBar();

    return (
        <aside className="app-sidebar sticky sidebar-premium" id="sidebar">
            <div className="main-sidebar-header">
                <Link href={route('admin.dashboard')} className="header-logo">
                    <svg className="desktop-logo" width="120" height="40" viewBox="0 0 120 40" xmlns="http://www.w3.org/2000/svg">
                        <text x="60" y="26" fontFamily="Arial, sans-serif" fontSize="16" fontWeight="700" fill="#1e293b" textAnchor="middle">لوحة التحكم</text>
                    </svg>
                    <svg className="toggle-logo" width="40" height="40" viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg">
                        <text x="20" y="25" fontFamily="Arial, sans-serif" fontSize="12" fontWeight="700" fill="#2563eb" textAnchor="middle">LD</text>
                    </svg>
                    <svg className="desktop-white" width="120" height="40" viewBox="0 0 120 40" xmlns="http://www.w3.org/2000/svg">
                        <text x="60" y="26" fontFamily="Arial, sans-serif" fontSize="16" fontWeight="700" fill="#f8fafc" textAnchor="middle">لوحة التحكم</text>
                    </svg>
                    <svg className="toggle-white" width="40" height="40" viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg">
                        <text x="20" y="25" fontFamily="Arial, sans-serif" fontSize="12" fontWeight="700" fill="#f8fafc" textAnchor="middle">LD</text>
                    </svg>
                </Link>
            </div>

            <div className="main-sidebar" id="sidebar-scroll" ref={scrollRef}>
                <nav className="main-menu-container nav nav-pills flex-column sub-open">
                    <div className="slide-left" id="slide-left">
                        <svg xmlns="http://www.w3.org/2000/svg" fill="#7b8191" width="24" height="24" viewBox="0 0 24 24"><path d="M13.293 6.293 7.586 12l5.707 5.707 1.414-1.414L10.414 12l4.293-4.293z"></path></svg>
                    </div>
                    <SidebarMenu items={menu} />
                    <div className="slide-right" id="slide-right">
                        <svg xmlns="http://www.w3.org/2000/svg" fill="#7b8191" width="24" height="24" viewBox="0 0 24 24"><path d="M10.707 17.707 16.414 12l-5.707-5.707-1.414 1.414L13.586 12l-4.293 4.293z"></path></svg>
                    </div>
                </nav>
            </div>
        </aside>
    );
}
