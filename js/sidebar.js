
(function () {
    function initMobileControls() {
        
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

        if (sidebar) {
            sidebar.querySelectorAll('.nav-item').forEach((item) => {
                item.addEventListener('click', () => {
                    if (window.innerWidth <= 768) {
                        closeSidebar();
                    }
                });
            });
        }

        if (sidebarLogoutBtn && logoutBtn) {
            sidebarLogoutBtn.addEventListener('click', (e) => {
                e.preventDefault();
                logoutBtn.click();
            });
        }

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && document.body.classList.contains('sidebar-open')) {
                closeSidebar();
            }
        });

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

    const ThemeManager = {
        STORAGE_KEY: 'decodex_theme',

        init() {
            let saved = null;
            try { saved = localStorage.getItem(this.STORAGE_KEY); } catch (_) { }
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
                    } catch (_) { }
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
                try { localStorage.setItem(this.STORAGE_KEY, isDark ? 'dark' : 'light'); } catch (_) { }
            }
            this.updateUi(isDark);
        },

        toggle() {
            const next = this.getTheme() === 'dark' ? 'light' : 'dark';
            this.applyTheme(next, true);
            return next;
        },

        updateUi(isDark) {
            const label = isDark ? 'Passer en thème clair' : 'Passer en thème sombre';
            const sunSvg = '<svg class="header-icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line></svg>';
            const moonSvg = '<svg class="header-icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>';

            document.querySelectorAll('.btn-theme-toggle, #btn-theme-toggle').forEach((btn) => {
                if (btn.classList.contains('sidebar-action-btn')) {
                    btn.innerHTML = (isDark ? sunSvg : moonSvg) + ' <span>Thème</span>';
                } else {
                    btn.innerHTML = isDark ? sunSvg : moonSvg;
                }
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
