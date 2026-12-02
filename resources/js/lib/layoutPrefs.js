// Shared DOM-attribute-based layout preferences (theme mode, sidebar collapse) —
// mirrors admin/layouts/theme-init.blade.php's dark-mode logic and the "closed"
// vertical-style branch of defaultmenu.min.js's toggleSidemenu(). Used by both
// the header's quick-toggle buttons and the Switcher panel so they stay in sync.

export function isDarkMode() {
    return document.documentElement.getAttribute('data-theme-mode') === 'dark';
}

export function setThemeMode(mode) {
    const html = document.documentElement;
    if (mode === 'dark') {
        html.setAttribute('data-theme-mode', 'dark');
        html.setAttribute('data-header-styles', 'dark');
        html.setAttribute('data-menu-styles', 'dark');
        localStorage.setItem('valexdarktheme', 'true');
        localStorage.setItem('valexMenu', 'dark');
        localStorage.setItem('valexHeader', 'dark');
    } else {
        html.setAttribute('data-theme-mode', 'light');
        html.setAttribute('data-header-styles', 'light');
        html.setAttribute('data-menu-styles', 'light');
        localStorage.removeItem('valexdarktheme');
        localStorage.removeItem('valexMenu');
        localStorage.removeItem('valexHeader');
    }
}

export function toggleThemeMode() {
    setThemeMode(isDarkMode() ? 'light' : 'dark');
}

export function isSidebarCollapsed() {
    return document.documentElement.getAttribute('data-toggled') === 'close-menu-close';
}

export function setSidebarCollapsed(collapsed) {
    const html = document.documentElement;
    html.setAttribute('data-vertical-style', 'closed');
    if (collapsed) {
        html.setAttribute('data-toggled', 'close-menu-close');
    } else {
        html.removeAttribute('data-toggled');
    }
}

export function toggleSidebarCollapsed() {
    setSidebarCollapsed(!isSidebarCollapsed());
}
