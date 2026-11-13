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

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initMobileControls);
    } else {
        initMobileControls();
    }
})();
