// decodex - Mobile Navigation & Calendar Interactivity
(function () {
    function initMobileControls() {
        // --- 1. Sidebar Drawer Controls ---
        const toggleBtn = document.getElementById('btn-sidebar-toggle');
        const closeBtn = document.getElementById('btn-sidebar-close');
        const backdrop = document.getElementById('sidebar-backdrop');
        const sidebar = document.querySelector('.sidebar');
        const sidebarLogoutBtn = document.getElementById('sidebar-logout-btn');
        const logoutBtn = document.getElementById('logout-btn');

        function openSidebar() {
            document.body.classList.add('sidebar-open');
        }

        function closeSidebar() {
            document.body.classList.remove('sidebar-open');
        }

        if (toggleBtn) {
            toggleBtn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                if (document.body.classList.contains('sidebar-open')) {
                    closeSidebar();
                } else {
                    openSidebar();
                }
            });
        }

        if (closeBtn) {
            closeBtn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                closeSidebar();
            });
        }

        if (backdrop) {
            backdrop.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                closeSidebar();
            });
        }

        // Close drawer when clicking any nav-item on mobile
        if (sidebar) {
            sidebar.querySelectorAll('.nav-item').forEach((item) => {
                item.addEventListener('click', () => {
                    if (window.innerWidth <= 768) {
                        closeSidebar();
                    }
                });
            });
        }

        // Delegate mobile logout button in sidebar to main logout button
        if (sidebarLogoutBtn && logoutBtn) {
            sidebarLogoutBtn.addEventListener('click', (e) => {
                e.preventDefault();
                logoutBtn.click();
            });
        }

        // Close on Escape key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && document.body.classList.contains('sidebar-open')) {
                closeSidebar();
            }
        });

        // --- 2. Calendar Day Switching ---
        const dayCols = document.querySelectorAll('.cal-day-col');
        const emptyBox = document.getElementById('calendar-empty-box');
        const scheduleSection = document.getElementById('calendar-schedule-section');

        if (dayCols.length > 0) {
            dayCols.forEach((col) => {
                col.addEventListener('click', (e) => {
                    e.stopPropagation();
                    dayCols.forEach((c) => {
                        c.classList.remove('active-today');
                        const num = c.querySelector('.cal-day-num');
                        if (num) num.classList.remove('today-circle');
                    });

                    col.classList.add('active-today');
                    const num = col.querySelector('.cal-day-num');
                    if (num) num.classList.add('today-circle');

                    const dayVal = col.getAttribute('data-day') || (num ? num.textContent.trim() : '');

                    // Mercredi 11 has scheduled courses; others show empty state
                    if (dayVal === '11') {
                        if (emptyBox) emptyBox.classList.add('hidden');
                        if (scheduleSection) scheduleSection.classList.remove('hidden');
                    } else {
                        if (emptyBox) emptyBox.classList.remove('hidden');
                        if (scheduleSection) scheduleSection.classList.add('hidden');
                    }
                });
            });
        }

        // --- 3. Sync User Profile in Sidebar ---
        function syncSidebarUser() {
            const userNameEl = document.getElementById('user-name');
            const userRoleEl = document.getElementById('user-role');
            const sidebarUserName = document.getElementById('sidebar-user-name');
            const sidebarUserRole = document.getElementById('sidebar-user-role');

            if (userNameEl && sidebarUserName) {
                sidebarUserName.textContent = userNameEl.textContent || 'Najat Ahriche';
            }
            if (userRoleEl && sidebarUserRole) {
                sidebarUserRole.textContent = userRoleEl.textContent || 'Étudiant';
            }
        }

        syncSidebarUser();
        const observer = new MutationObserver(syncSidebarUser);
        const userInfo = document.getElementById('user-info');
        if (userInfo) {
            observer.observe(userInfo, { childList: true, subtree: true, characterData: true });
        }
    }

    // --- 4. Gestionnaire Universel de Thème Sombre/Clair (.decodex ThemeManager) ---
    const ThemeManager = {
        STORAGE_KEY: 'decodex_theme',

        init() {
            let saved = null;
            try { saved = localStorage.getItem(this.STORAGE_KEY); } catch (_) {}
            const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
            const currentTheme = saved || (prefersDark ? 'dark' : 'light');
            this.applyTheme(currentTheme, false);

            document.querySelectorAll('.btn-theme-toggle, #btn-theme-toggle, #toggle-theme-switch').forEach((el) => {
                el.addEventListener('click', (e) => {
                    if (el.tagName === 'INPUT' && el.type === 'checkbox') {
                        this.applyTheme(el.checked ? 'dark' : 'light', true);
                    } else {
                        e.preventDefault();
                        e.stopPropagation();
                        this.toggle();
                    }
                });
            });

            if (window.matchMedia) {
                window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
                    try {
                        if (!localStorage.getItem(this.STORAGE_KEY)) {
                            this.applyTheme(e.matches ? 'dark' : 'light', false);
                        }
                    } catch (_) {}
                });
            }
        },

        getTheme() {
            return document.documentElement.getAttribute('data-theme') || (document.body && document.body.classList.contains('dark-theme') ? 'dark' : 'light');
        },

        applyTheme(theme, save = true) {
            const isDark = (theme === 'dark');
            document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light');
            if (document.body) {
                document.body.classList.toggle('dark-theme', isDark);
            }
            if (save) {
                try { localStorage.setItem(this.STORAGE_KEY, isDark ? 'dark' : 'light'); } catch (_) {}
            }
            this.updateUi(isDark);
        },

        toggle() {
            const next = this.getTheme() === 'dark' ? 'light' : 'dark';
            this.applyTheme(next, true);
            return next;
        },

        updateUi(isDark) {
            const icon = isDark ? '☀️' : '🌙';
            const label = isDark ? 'Passer en thème clair' : 'Passer en thème sombre';
            document.querySelectorAll('.btn-theme-toggle, #btn-theme-toggle').forEach((btn) => {
                btn.textContent = icon;
                btn.setAttribute('title', label);
                btn.setAttribute('aria-label', label);
            });
            const themeSwitch = document.getElementById('toggle-theme-switch');
            if (themeSwitch) {
                themeSwitch.checked = isDark;
            }
        }
    };

    window.ThemeManager = ThemeManager;
    ThemeManager.init();

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initMobileControls);
    } else {
        initMobileControls();
    }
})();
