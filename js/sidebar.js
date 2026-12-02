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

        const docsBtn = document.getElementById('nav-btn-documents');
        if (docsBtn && !document.getElementById('derogation-modal')) {
            docsBtn.addEventListener('click', () => {
                window.location.href = 'game.php?trigger=derogation';
            });
        }

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && document.body.classList.contains('sidebar-open')) {
                closeSidebar();
            }
        });

        const CALENDAR_SCHEDULES = {
            '2026-11-30': {
                monthTitle: 'Novembre 2026',
                courses: [
                    {
                        time: '9H00 - 12H45',
                        title: 'Back-End : Programmation Orientée Objet (PHP Avancé)',
                        tag: '3A - DW',
                        teacher: 'avec TOUITOU Edenn',
                        room: 'Salle 5'
                    },
                    {
                        time: '13H45 - 17H30',
                        title: 'Conception de Frameworks SASS (HTML & CSS)',
                        tag: '3A - DW',
                        teacher: 'avec SOMBIÉ Edouard',
                        room: 'Salle 5'
                    }
                ]
            },
            '2026-12-01': {
                monthTitle: 'Décembre 2026',
                courses: [
                    {
                        time: '9H00 - 12H45',
                        title: 'Modélisation relationnelle & Optimisation SQL',
                        tag: '3A - DW',
                        teacher: 'avec DOMINGUES Thomas',
                        room: 'Salle 5'
                    },
                    {
                        time: '13H45 - 17H30',
                        title: 'Projet semestriel (RNCP)',
                        tag: '3A - DW',
                        teacher: 'avec MARQUES BERNARDO Karl',
                        room: 'Salle 5'
                    }
                ]
            },
            '2026-12-02': {
                monthTitle: 'Décembre 2026',
                courses: [
                    {
                        time: '9H00 - 12H45',
                        title: "Coder à l'ère de l'IA : Ingénierie Prompt & IA pour les développeurs",
                        tag: '3A - DW',
                        teacher: 'avec MARCELLIN Aloïs',
                        room: 'Salle 5'
                    },
                    {
                        time: '13H45 - 17H30',
                        title: 'Conteneurisation (Docker)',
                        tag: '3A - DW',
                        teacher: 'avec MARCELLIN Aloïs',
                        room: 'Salle 5'
                    },
                    {
                        time: '17H45 - 19H30',
                        title: 'Conteneurisation (Docker)',
                        tag: '3A - DW',
                        teacher: 'avec MARCELLIN Aloïs',
                        room: 'Salle 5'
                    }
                ]
            },
            '2026-12-03': {
                monthTitle: 'Décembre 2026',
                courses: [
                    {
                        time: '9H00 - 12H45',
                        title: 'Accessibilité RGAA',
                        tag: '3A - DW',
                        teacher: 'avec ROMAGNY Estelle',
                        room: 'Salle 5'
                    },
                    {
                        time: '13H45 - 17H30',
                        title: "Audit de projet, Rédaction de cahier des charges et Appel d'offre",
                        tag: '3A - DW',
                        teacher: 'avec GENDRE Marc-André',
                        room: 'Salle 5'
                    }
                ]
            },
            '2026-12-04': {
                monthTitle: 'Décembre 2026',
                courses: [
                    {
                        time: '9H00 - 12H45',
                        title: 'Algorithmique & Structures de données en Java',
                        tag: '3A - DW',
                        teacher: 'avec COICHOT Thomas',
                        room: 'Salle 5'
                    },
                    {
                        time: '13H45 - 17H30',
                        title: 'Modélisation relationnelle & Optimisation SQL',
                        tag: '3A - DW',
                        teacher: 'avec DOMINGUES Thomas',
                        room: 'Salle 5'
                    }
                ]
            },
            '2026-12-05': {
                monthTitle: 'Décembre 2026',
                courses: []
            }
        };

        const dayCols = document.querySelectorAll('.cal-day-col');
        const emptyBox = document.getElementById('calendar-empty-box');
        const scheduleSection = document.getElementById('calendar-schedule-section');
        const monthTitleEl = document.getElementById('calendar-month-title') || document.querySelector('.calendar-month-title');

        function renderCalendarSchedule(dateKey, fallbackMonth) {
            const entry = CALENDAR_SCHEDULES[dateKey];
            const courses = entry ? entry.courses : [];
            if (monthTitleEl) {
                monthTitleEl.textContent = (entry && entry.monthTitle) || fallbackMonth || 'Décembre 2026';
            }

            if (!scheduleSection || !emptyBox) return;

            if (courses.length === 0) {
                scheduleSection.classList.add('hidden');
                scheduleSection.innerHTML = '';
                emptyBox.classList.remove('hidden');
                return;
            }

            emptyBox.classList.add('hidden');
            scheduleSection.innerHTML = '';

            courses.forEach((course) => {
                const block = document.createElement('div');
                block.className = 'schedule-block';

                const timeEl = document.createElement('div');
                timeEl.className = 'schedule-time';
                timeEl.textContent = course.time;

                const cardEl = document.createElement('div');
                cardEl.className = 'schedule-card';

                const titleEl = document.createElement('div');
                titleEl.className = 'schedule-title';
                titleEl.textContent = course.title;

                const tagEl = document.createElement('div');
                tagEl.className = 'schedule-meta-tag';
                tagEl.textContent = course.tag;

                const teacherEl = document.createElement('div');
                teacherEl.className = 'schedule-teacher';
                teacherEl.textContent = course.teacher;

                const roomEl = document.createElement('div');
                roomEl.className = 'schedule-room';
                const pinEl = document.createElement('span');
                pinEl.className = 'pin-icon';
                pinEl.textContent = '📍';
                roomEl.appendChild(pinEl);
                roomEl.appendChild(document.createTextNode(' ' + course.room));

                cardEl.appendChild(titleEl);
                cardEl.appendChild(tagEl);
                cardEl.appendChild(teacherEl);
                cardEl.appendChild(roomEl);

                block.appendChild(timeEl);
                block.appendChild(cardEl);
                scheduleSection.appendChild(block);
            });

            scheduleSection.classList.remove('hidden');
        }

        function selectCalendarDay(col) {
            dayCols.forEach((c) => {
                c.classList.remove('active-today');
                const n = c.querySelector('.cal-day-num');
                if (n) n.classList.remove('today-circle');
            });

            col.classList.add('active-today');
            const num = col.querySelector('.cal-day-num');
            if (num) num.classList.add('today-circle');

            const dateKey = col.getAttribute('data-date') || '';
            const monthLabel = col.getAttribute('data-month') || 'Décembre 2026';
            renderCalendarSchedule(dateKey, monthLabel);
        }

        if (dayCols.length > 0) {
            const now = new Date();
            const pad = (n) => String(n).padStart(2, '0');
            const localDateKey = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;

            let defaultCol = null;
            dayCols.forEach((c) => {
                if (c.getAttribute('data-date') === localDateKey) {
                    defaultCol = c;
                }
            });

            if (defaultCol) {
                dayCols.forEach((c) => c.classList.remove('is-real-today'));
                defaultCol.classList.add('is-real-today');
                selectCalendarDay(defaultCol);
            } else {
                const initialCol = document.querySelector('.cal-day-col.active-today') || dayCols[1] || dayCols[0];
                if (initialCol) {
                    selectCalendarDay(initialCol);
                }
            }

            dayCols.forEach((col) => {
                col.addEventListener('click', (e) => {
                    e.stopPropagation();
                    selectCalendarDay(col);
                });
            });
        }

        function syncSidebarUser() {
            const userNameEl = document.getElementById('user-name');
            const userRoleEl = document.getElementById('user-role');
            const sidebarUserName = document.getElementById('sidebar-user-name');
            const sidebarUserRole = document.getElementById('sidebar-user-role');

            if (userNameEl && sidebarUserName) {
                sidebarUserName.textContent = userNameEl.textContent || 'Étudiant .Decode';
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

            this.bindControls();
            if (document.readyState === 'loading') {
                document.addEventListener('DOMContentLoaded', () => {
                    this.bindControls();
                    this.updateUi(this.getTheme() === 'dark');
                });
            }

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

        bindControls() {
            document.querySelectorAll('.btn-theme-toggle, #btn-theme-toggle, #toggle-theme-switch').forEach((el) => {
                if (el.dataset.themeBound === '1') return;
                el.dataset.themeBound = '1';
                if (el.tagName === 'INPUT' && el.type === 'checkbox') {
                    el.addEventListener('change', () => {
                        this.applyTheme(el.checked ? 'dark' : 'light', true);
                    });
                } else {
                    el.addEventListener('click', (e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        this.toggle();
                    });
                }
            });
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
            const themeStatusText = document.getElementById('theme-toggle-status-text');
            if (themeStatusText) {
                themeStatusText.textContent = isDark ? 'Sombre' : 'Clair';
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
