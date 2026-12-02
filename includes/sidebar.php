<?php
declare(strict_types=1);

function resolveSidebarUser(array $options = []): array {
    $email = (string) ($options['email'] ?? ($_SESSION['email'] ?? ''));
    $displayName = (string) ($options['displayName'] ?? ($_SESSION['username'] ?? ''));
    if ($displayName === '' && $email !== '') {
        $displayName = ucwords(str_replace(['.', '_', '-'], ' ', explode('@', $email)[0]));
    }
    $isAdmin = array_key_exists('isAdmin', $options)
        ? (bool) $options['isAdmin']
        : (($_SESSION['role'] ?? '') === 'admin');
    $roleLabel = (string) ($options['roleLabel'] ?? ($isAdmin ? 'Administrateur 🛡️' : 'Étudiant'));

    return [
        'displayName' => $displayName,
        'roleLabel' => $roleLabel,
        'isAdmin' => $isAdmin,
    ];
}

function renderSidebar(string $activePage = 'game', array $options = []): string {
    $user = resolveSidebarUser($options);
    $safeDisplayName = htmlspecialchars($user['displayName'], ENT_QUOTES, 'UTF-8');
    $safeRoleLabel = htmlspecialchars($user['roleLabel'], ENT_QUOTES, 'UTF-8');
    $adminDisplay = $user['isAdmin'] ? 'flex' : 'none';

    $navClass = static fn(string $page): string => $activePage === $page ? 'nav-item active' : 'nav-item';

    ob_start();
    ?>
        <aside class="sidebar">
            <div class="sidebar-header-row">
                <div class="sidebar-logo">
                    <img src="img/Decodelogo.svg" alt=".decodex" class="sidebar-logo-img">
                </div>
                <button class="sidebar-close-btn" id="btn-sidebar-close" aria-label="Fermer le menu" type="button">&times;</button>
            </div>

            <div class="sidebar-year-select">
                <div class="year-left">
                    <svg class="nav-icon-svg" style="width:15px;height:15px;margin-right:4px;" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                        <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                        <line x1="16" y1="2" x2="16" y2="6"></line>
                        <line x1="8" y1="2" x2="8" y2="6"></line>
                        <line x1="3" y1="10" x2="21" y2="10"></line>
                    </svg>
                    <span class="year-val">2026-2027</span>
                </div>
                <span class="chevron">˅</span>
            </div>

            <nav class="sidebar-nav">
                <div class="nav-section">
                    <span class="nav-section-title">PRINCIPALE</span>

                    <a href="game.php" class="<?= $navClass('game') ?>">
                        <svg class="nav-icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                            <rect x="3" y="3" width="7" height="9" rx="2"></rect>
                            <rect x="14" y="3" width="7" height="5" rx="2"></rect>
                            <rect x="3" y="16" width="7" height="5" rx="2"></rect>
                            <rect x="14" y="12" width="7" height="9" rx="2"></rect>
                        </svg>
                        Dashboard
                    </a>

                    <div class="nav-item nav-item-static">
                        <svg class="nav-icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                            <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                            <circle cx="9" cy="7" r="4"></circle>
                            <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
                            <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
                        </svg>
                        Parrainage
                    </div>

                    <?php if (!($user['isAdmin'] && $activePage !== 'game')): ?>
                    <div class="nav-item nav-item-documents" id="nav-btn-documents" role="button" tabindex="0" title="Consulter mes documents & dérogations clandestines" style="cursor:pointer;">
                        <svg class="nav-icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                            <polyline points="14 2 14 8 20 8"></polyline>
                            <line x1="16" y1="13" x2="8" y2="13"></line>
                            <line x1="16" y1="17" x2="8" y2="17"></line>
                        </svg>
                        <span>Mes documents</span>
                        <span class="nav-points-badge" id="nav-derogation-points">0 pt</span>
                    </div>
                    <?php endif; ?>

                    <a href="settings.html" class="<?= $navClass('settings') ?>">
                        <svg class="nav-icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                            <circle cx="12" cy="12" r="3"></circle>
                            <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path>
                        </svg>
                        Paramètres
                    </a>

                    <a href="achievements.html" class="<?= $navClass('achievements') ?>">
                        <svg class="nav-icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                            <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"></path>
                            <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"></path>
                            <path d="M4 22h16"></path>
                            <path d="M10 14.66V17c0 .55-.45 1-1 1H8c-.55 0-1 .45-1 1v1h10v-1c0-.55-.45-1-1-1h-1c-.55 0-1-.45-1-1v-2.34"></path>
                            <path d="M6 4h12v6a6 6 0 0 1-12 0V4z"></path>
                        </svg>
                        Succès & Trophées
                    </a>

                    <a href="admin.html" class="<?= $navClass('admin') ?>" id="nav-admin-link" style="display:<?= $adminDisplay ?>;">
                        <svg class="nav-icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
                        </svg>
                        Administration
                    </a>

                    <a href="users.html" class="<?= $navClass('users') ?>" id="nav-users-link" style="display:<?= $adminDisplay ?>;">
                        <svg class="nav-icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                            <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                            <circle cx="9" cy="7" r="4"></circle>
                            <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
                            <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
                        </svg>
                        Gestion Joueurs
                    </a>
                </div>

                <div class="nav-section">
                    <span class="nav-section-title">CALENDRIER</span>

                    <div class="nav-item nav-item-static">
                        <svg class="nav-icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                            <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                            <line x1="16" y1="2" x2="16" y2="6"></line>
                            <line x1="8" y1="2" x2="8" y2="6"></line>
                            <line x1="3" y1="10" x2="21" y2="10"></line>
                        </svg>
                        Mon calendrier
                    </div>

                    <div class="nav-item nav-item-static">
                        <svg class="nav-icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                            <rect x="3" y="4" width="18" height="18" rx="2"></rect>
                            <line x1="16" y1="2" x2="16" y2="6"></line>
                            <line x1="8" y1="2" x2="8" y2="6"></line>
                            <line x1="3" y1="10" x2="21" y2="10"></line>
                            <line x1="8" y1="14" x2="16" y2="14"></line>
                            <line x1="8" y1="18" x2="12" y2="18"></line>
                        </svg>
                        Calendrier synoptique
                    </div>
                </div>

                <div class="nav-section">
                    <span class="nav-section-title">PÉDAGOGIE</span>

                    <div class="nav-item nav-item-static">
                        <svg class="nav-icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                            <polyline points="14 2 14 8 20 8"></polyline>
                            <path d="m9 15 2 2 4-4"></path>
                        </svg>
                        Relevé de notes
                    </div>

                    <div class="nav-item nav-item-static">
                        <svg class="nav-icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                            <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"></path>
                            <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"></path>
                        </svg>
                        Maquette pédagogique
                    </div>

                    <div class="nav-item nav-item-static">
                        <svg class="nav-icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                            <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                            <circle cx="9" cy="7" r="4"></circle>
                        </svg>
                        Ma classe
                    </div>

                    <div class="nav-item nav-item-static">
                        <svg class="nav-icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                            <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path>
                            <polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline>
                            <line x1="12" y1="22.08" x2="12" y2="12"></line>
                        </svg>
                        Mes modules
                    </div>

                    <div class="nav-item nav-item-static">
                        <svg class="nav-icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                            <circle cx="12" cy="12" r="10"></circle>
                            <polyline points="12 6 12 12 16 14"></polyline>
                        </svg>
                        Absences et retards
                    </div>
                </div>
            </nav>

            <div class="sidebar-watermark">
                <img src="img/logo.svg" alt="" class="watermark-img">
            </div>

            <div class="sidebar-mobile-user">
                <div class="sidebar-user-info">
                    <div class="sidebar-user-name" id="sidebar-user-name"><?= $safeDisplayName ?></div>
                    <div class="sidebar-user-role" id="sidebar-user-role"><?= $safeRoleLabel ?></div>
                </div>
                <div class="sidebar-user-actions">
                    <button class="sidebar-action-btn btn-theme-toggle" id="btn-sidebar-theme" title="Basculer thème sombre/clair" type="button">🌙 Thème</button>
                    <button class="sidebar-action-btn btn-music-toggle" id="btn-sidebar-music" title="Couper le son" type="button">🔊 Son</button>
                    <button id="sidebar-logout-btn" class="sidebar-logout-btn" title="Se déconnecter" type="button">🚪 Déconnexion</button>
                </div>
            </div>
        </aside>
    <?php
    return (string) ob_get_clean();
}
