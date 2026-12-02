import { useEffect } from 'react';
import Header from './Header';
import Sidebar from './Sidebar';
import Footer from './Footer';
import OffcanvasNotifications from './OffcanvasNotifications';
import Switcher from './Switcher';
import ToastHost from '../../Components/Admin/ToastHost';
import GlobalConfirmModal from '../../Components/Admin/GlobalConfirmModal';
import { toggleSidebarCollapsed } from '../../lib/layoutPrefs';

// Ports defaultmenu.min.js's toggleSidemenu() into React state instead of direct
// DOM attribute juggling. Below 992px this is the mobile open/close overlay branch
// (lines 618-648 in the reference script). At >=992px the reference script only
// acts when a `data-vertical-style` was previously chosen from the theme switcher
// (stored in localStorage) — with none set (the default), its switch matches
// nothing and the button is a no-op. We default desktop to the theme's "closed"
// vertical style (full show/hide, see styles.css `[data-vertical-style=closed]`)
// so the toggle always does something out of the box.
function toggleSidebar() {
    const html = document.documentElement;

    if (window.innerWidth < 992) {
        if (html.getAttribute('data-toggled') === 'open') {
            html.removeAttribute('data-toggled');
            document.getElementById('responsive-overlay')?.classList.remove('active');
        } else {
            html.setAttribute('data-toggled', 'open');
            document.getElementById('responsive-overlay')?.classList.add('active');
        }
        return;
    }

    toggleSidebarCollapsed();
}

export default function AdminLayout({ children }) {
    useEffect(() => {
        const html = document.documentElement;

        function closeOnOverlay() {
            html.removeAttribute('data-toggled');
            document.getElementById('responsive-overlay')?.classList.remove('active');
        }

        function handleResize() {
            // `.app-sidebar { display: none }` for the desktop-collapsed state isn't
            // media-queried, so crossing the breakpoint either way must clear
            // whichever toggled state belongs to the side we're leaving — otherwise
            // the sidebar can get stuck hidden with no matching toggle to reopen it.
            html.removeAttribute('data-toggled');
            document.getElementById('responsive-overlay')?.classList.remove('active');
        }

        const overlay = document.getElementById('responsive-overlay');
        overlay?.addEventListener('click', closeOnOverlay);
        window.addEventListener('resize', handleResize);

        return () => {
            overlay?.removeEventListener('click', closeOnOverlay);
            window.removeEventListener('resize', handleResize);
            html.removeAttribute('data-toggled');
        };
    }, []);

    return (
        <div className="page">
            <Header onToggleSidebar={toggleSidebar} />
            <OffcanvasNotifications />
            <Switcher />
            <Sidebar />
            <div id="responsive-overlay"></div>

            {children}

            <Footer />

            <ToastHost />
            <GlobalConfirmModal />
        </div>
    );
}
