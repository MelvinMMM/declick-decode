<?php
require_once __DIR__ . '/config/session.php';
requireAuth();

$sessionEmail = (string) ($_SESSION['email'] ?? '');
$sessionDisplayName = (string) ($_SESSION['username'] ?? '');
if ($sessionDisplayName === '' && $sessionEmail !== '') {
    $sessionDisplayName = ucwords(str_replace(['.', '_', '-'], ' ', explode('@', $sessionEmail)[0]));
}
$sessionRole = (string) ($_SESSION['role'] ?? 'student');
$isSessionAdmin = $sessionRole === 'admin';
$sessionRoleLabel = $isSessionAdmin ? 'Administrateur 🛡️' : 'Étudiant';
$safeDisplayName = htmlspecialchars($sessionDisplayName, ENT_QUOTES, 'UTF-8');
$safeRoleLabel = htmlspecialchars($sessionRoleLabel, ENT_QUOTES, 'UTF-8');
?>
<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Dashboard - .decodex</title>
    <link rel="stylesheet" href="css/style.css">
    <link rel="stylesheet" href="css/dashboard.css">
    <link rel="stylesheet" href="css/game.css">
    <script>
        (function() {
            try {
                const s = localStorage.getItem('decodex_theme');
                const isDark = s ? (s === 'dark') : (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
                if (isDark) document.documentElement.setAttribute('data-theme', 'dark');
            } catch (e) {}
        })();
    </script>
</head>
<body>
    
    <div id="endgame-fullscreen-red-overlay" class="endgame-fullscreen-red-overlay" aria-hidden="true"></div>
    
    <div class="sidebar-backdrop" id="sidebar-backdrop"></div>
    <div class="dashboard-layout">
        
        <aside class="sidebar">
            <div class="sidebar-header-row">
                <div class="sidebar-logo">
                    <img src="img/Decodelogo.svg" alt=".decodex" class="sidebar-logo-img">
                </div>
                <button class="sidebar-close-btn" id="btn-sidebar-close" aria-label="Fermer le menu" type="button">&times;</button>
            </div>

            <div class="sidebar-year-select">
                <div class="year-left">
                    <svg class="nav-icon-svg" style="width:15px;height:15px;margin-right:4px;" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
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
                    
                    <a href="dashboard.html" class="nav-item active">
                        <svg class="nav-icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                            <rect x="3" y="3" width="7" height="9" rx="2"></rect>
                            <rect x="14" y="3" width="7" height="5" rx="2"></rect>
                            <rect x="3" y="16" width="7" height="5" rx="2"></rect>
                            <rect x="14" y="12" width="7" height="9" rx="2"></rect>
                        </svg>
                        Dashboard
                    </a>

                    <div class="nav-item nav-item-static">
                        <svg class="nav-icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                            <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                            <circle cx="9" cy="7" r="4"></circle>
                            <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
                            <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
                        </svg>
                        Parrainage
                    </div>

                    <div class="nav-item nav-item-documents" id="nav-btn-documents" role="button" tabindex="0" title="Consulter mes documents & dérogations clandestines" style="cursor:pointer;">
                        <svg class="nav-icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                            <polyline points="14 2 14 8 20 8"></polyline>
                            <line x1="16" y1="13" x2="8" y2="13"></line>
                            <line x1="16" y1="17" x2="8" y2="17"></line>
                        </svg>
                        <span>Mes documents</span>
                        <span class="nav-points-badge" id="nav-derogation-points">0 pt</span>
                    </div>

                    <a href="settings.html" class="nav-item">
                        <svg class="nav-icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                            <circle cx="12" cy="12" r="3"></circle>
                            <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path>
                        </svg>
                        Paramètres
                    </a>

                    <a href="achievements.html" class="nav-item">
                        <svg class="nav-icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                            <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"></path>
                            <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"></path>
                            <path d="M4 22h16"></path>
                            <path d="M10 14.66V17c0 .55-.45 1-1 1H8c-.55 0-1 .45-1 1v1h10v-1c0-.55-.45-1-1-1h-1c-.55 0-1-.45-1-1v-2.34"></path>
                            <path d="M6 4h12v6a6 6 0 0 1-12 0V4z"></path>
                        </svg>
                        Succès & Trophées
                    </a>

                    <a href="admin.html" class="nav-item" id="nav-admin-link" style="display:none;">
                        <svg class="nav-icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                            <circle cx="12" cy="12" r="3"></circle>
                            <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path>
                        </svg>
                        Administration
                    </a>
                </div>

                <div class="nav-section">
                    <span class="nav-section-title">CALENDRIER</span>
                    
                    <div class="nav-item nav-item-static">
                        <svg class="nav-icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                            <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                            <line x1="16" y1="2" x2="16" y2="6"></line>
                            <line x1="8" y1="2" x2="8" y2="6"></line>
                            <line x1="3" y1="10" x2="21" y2="10"></line>
                        </svg>
                        Mon calendrier
                    </div>

                    <div class="nav-item nav-item-static">
                        <svg class="nav-icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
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
                        <svg class="nav-icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                            <polyline points="14 2 14 8 20 8"></polyline>
                            <path d="m9 15 2 2 4-4"></path>
                        </svg>
                        Relevé de notes
                    </div>

                    <div class="nav-item nav-item-static">
                        <svg class="nav-icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                            <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"></path>
                            <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"></path>
                        </svg>
                        Maquette pédagogique
                    </div>

                    <div class="nav-item nav-item-static">
                        <svg class="nav-icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                            <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                            <circle cx="9" cy="7" r="4"></circle>
                        </svg>
                        Ma classe
                    </div>

                    <div class="nav-item nav-item-static">
                        <svg class="nav-icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                            <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path>
                            <polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline>
                            <line x1="12" y1="22.08" x2="12" y2="12"></line>
                        </svg>
                        Mes modules
                    </div>

                    <div class="nav-item nav-item-static">
                        <svg class="nav-icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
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

        <div class="workspace">
            
            <header class="navbar">
                <div class="navbar-left">
                    <button class="mobile-sidebar-toggle" id="btn-sidebar-toggle" aria-label="Ouvrir le menu" type="button">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                            <rect x="3" y="3" width="18" height="18" rx="2.5"></rect>
                            <line x1="9" y1="3" x2="9" y2="21"></line>
                        </svg>
                    </button>
                    <span class="breadcrumb desktop-only"><svg class="header-icon-svg" style="width:16px;height:16px;vertical-align:-2px;margin-right:2px;" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path><polyline points="9 22 9 12 15 12 15 22"></polyline></svg> &gt;</span>
                </div>
                <div class="navbar-right">
                    
                    <div class="search-bar">
                        <span class="search-icon"><svg class="search-icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg></span>
                        <input type="text" placeholder="Rechercher..." readonly class="search-input">
                        <kbd class="search-kbd">Ctrl K</kbd>
                    </div>

                    <button class="mobile-icon-btn mobile-search-btn" id="btn-mobile-search" title="Rechercher" aria-label="Rechercher" type="button">
                        <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                            <circle cx="11" cy="11" r="8"></circle>
                            <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                        </svg>
                    </button>

                    <div class="year-badge-nav">2026-2027</div>

                    <button class="nav-icon-btn btn-theme-toggle" id="btn-theme-toggle" title="Basculer en mode sombre/clair" aria-label="Basculer en mode sombre/clair" type="button"><svg class="header-icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg></button>
                    <button class="nav-icon-btn btn-music-toggle desktop-only" id="btn-music-toggle" title="Couper le son du jeu (Touche M)" aria-label="Couper le son du jeu (Touche M)" type="button"><svg class="header-icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07"></path></svg></button>
                    <a href="settings.html" class="nav-icon-btn desktop-only" title="Paramètres du jeu (Son & Trophées)" style="text-decoration:none;display:inline-flex;align-items:center;justify-content:center;"><svg class="header-icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg></a>
                    <a href="achievements.html" class="nav-icon-btn desktop-only" title="Succès & Trophées" style="text-decoration:none;display:inline-flex;align-items:center;justify-content:center;"><svg class="header-icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"></path><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"></path><path d="M4 22h16"></path><path d="M10 14.66V17c0 .55-.45 1-1 1H8c-.55 0-1 .45-1 1v1h10v-1c0-.55-.45-1-1-1h-1c-.55 0-1-.45-1-1v-2.34"></path><path d="M6 4h12v6a6 6 0 0 1-12 0V4z"></path></svg></a>
                    
                    <div class="notification-bell-wrap">
                        <button class="mobile-bell-btn" title="Notifications" type="button" aria-label="Notifications">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
                                <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path>
                                <path d="M13.73 21a2 2 0 0 1-3.46 0"></path>
                            </svg>
                        </button>
                        <span class="mobile-bell-badge">2</span>
                    </div>

                    <a href="admin.html" class="btn-logout" id="admin-header-btn" title="Panneau d'administration" style="display:none;text-decoration:none;font-size:13px;font-weight:600;align-items:center;padding:5px 10px;border-radius:6px;background:rgba(108,99,255,0.1);color:#6C63FF;">⚙️ Admin</a>
                    <button id="btn-leaderboard-nav" class="btn-logout" title="Classement" style="display:none;" onclick="window.LeaderboardModule && window.LeaderboardModule.show()">🏆</button>

                    <div class="user-profile-header">
                        <div class="user-info" id="user-info">
                            <div class="user-name" id="user-name"><?= $safeDisplayName ?></div>
                            <div class="user-role" id="user-role"><?= $safeRoleLabel ?></div>
                        </div>
                        <button id="logout-btn" class="btn-logout-session" title="Se déconnecter de sa session (progression sauvegardée)"><svg class="header-icon-svg" style="width:15px;height:15px;vertical-align:-2px;margin-right:6px;" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" y1="12" x2="9" y2="12"></line></svg> Déconnexion</button>
                    </div>
                </div>
            </header>

            <main class="main-content">
                <div class="content-grid">
                    
                    <div class="main-column">
                        
                        <div class="system-incident-banner hidden" id="system-incident-banner" data-glitch="banner">
                            <span class="incident-icon" id="incident-banner-icon" data-glitch="icon">🚨</span>
                            <span class="incident-text" id="incident-banner-text" data-glitch="text"><strong>INCIDENT SYSTÈME EN COURS :</strong> Anomalie critique détectée sur l'intranet .decodex. Intégrité compromise suite à une interaction non autorisée.</span>
                            <span class="incident-tag" id="incident-banner-tag" data-glitch="tag">ERREUR 0x8F94</span>
                        </div>

                        <div class="stats-row">
                            
                            <div class="stat-card parrainage-card" id="card-parrainage">
                                <div class="parrainage-header">
                                    <div class="parrainage-title-row">
                                        <span class="euro-icon" id="parrainage-icon">€</span>
                                        <span class="stat-label" id="parrainage-title">Parrainage <span class="coopt-sub">(5 coopt.)</span></span>
                                    </div>
                                    <div class="parrainage-breakdown" id="parrainage-breakdown">
                                        <span class="breakdown-tag lab">300,00 € Lab</span>
                                        <span class="breakdown-tag bde">300,00 € BDE</span>
                                    </div>
                                </div>
                                <div class="parrainage-amount-wrap" style="position: relative; z-index: 1001;">
                                    <span class="stat-value text-dark" id="parrainage-value" style="position: relative; z-index: 1002;">1 000,00 €</span>
                                    <span class="stat-value text-primary hidden" id="clicks-count" style="position: relative; z-index: 1002;">999 999</span>
                                </div>
                                <div class="parrainage-footer" id="parrainage-footer">
                                    dont 600,00 € déjà alloué
                                </div>
                            </div>

                            <div class="stat-card">
                                <div class="stat-label">Retards <span class="info-circle">ⓘ</span></div>
                                <div class="stat-value text-amber">1/5</div>
                            </div>

                            <div class="stat-card">
                                <div class="stat-label">Absences injustifiées</div>
                                <div class="stat-value text-red">10/10</div>
                            </div>

                            <div class="stat-card">
                                <div class="stat-label">Malus <span class="info-circle">ⓘ</span></div>
                                <div class="stat-value text-dark" id="malus-display">-1,0</div>
                            </div>
                        </div>

                        <section class="content-section rendus-section">
                            <div class="section-header flex-between" style="display:flex; justify-content:space-between; align-items:center; margin-bottom:16px;">
                                <h2 style="margin:0; font-size:18px; font-weight:700; display:flex; align-items:center; gap:8px;">
                                    <span style="color:#6366f1;">🕒</span> Prochains rendus
                                </h2>
                                <span class="badge-pill" style="background:#eef2ff; color:#6366f1; font-weight:700; font-size:13px; padding:3px 10px; border-radius:999px;">6</span>
                            </div>
                            <div class="rendus-list">
                                
                                <div class="rendu-card">
                                    <div class="rendu-tags">
                                        <span class="tag tag-amber">TP</span>
                                        <span class="tag tag-cyan">CONTRÔLE CONTINU</span>
                                    </div>
                                    <div class="rendu-main-row">
                                        <div class="rendu-text-wrap">
                                            <div class="rendu-title">Contrôle 1 - DM controllers</div>
                                            <div class="rendu-subtitle">Back-End : Programmation Orientée Objet (PHP Avancé)</div>
                                        </div>
                                        <div class="rendu-meta-right">
                                            <div class="rendu-datetime">
                                                <div class="rendu-date">22 nov.</div>
                                                <div class="rendu-time">23:59</div>
                                            </div>
                                            <div class="rendu-chevron">&gt;</div>
                                        </div>
                                    </div>
                                </div>

                                <div class="rendu-card">
                                    <div class="rendu-tags">
                                        <span class="tag tag-lavender">TEST DE CONNAISSANCES</span>
                                        <span class="tag tag-cyan">CONTRÔLE CONTINU</span>
                                    </div>
                                    <div class="rendu-main-row">
                                        <div class="rendu-text-wrap">
                                            <div class="rendu-title">QCM</div>
                                            <div class="rendu-subtitle">Conteneurisation (Docker)</div>
                                        </div>
                                        <div class="rendu-meta-right">
                                            <div class="rendu-datetime">
                                                <div class="rendu-date">02 déc.</div>
                                                <div class="rendu-time">01:00</div>
                                            </div>
                                            <div class="rendu-chevron">&gt;</div>
                                        </div>
                                    </div>
                                </div>

                                <div class="rendu-card">
                                    <div class="rendu-tags">
                                        <span class="tag tag-amber">TP</span>
                                        <span class="tag tag-pink">PARTIEL</span>
                                    </div>
                                    <div class="rendu-main-row">
                                        <div class="rendu-text-wrap">
                                            <div class="rendu-title">Vibe Coding to the max</div>
                                            <div class="rendu-subtitle">Coder à l'ère de l'IA : Ingénierie Prompt & IA pour les développeurs</div>
                                        </div>
                                        <div class="rendu-meta-right">
                                            <div class="rendu-datetime">
                                                <div class="rendu-date">02 déc.</div>
                                                <div class="rendu-time">23:42</div>
                                            </div>
                                            <div class="rendu-chevron">&gt;</div>
                                        </div>
                                    </div>
                                </div>

                                <div class="rendu-card">
                                    <div class="rendu-tags">
                                        <span class="tag tag-purple">PROJET</span>
                                        <span class="tag tag-pink">PARTIEL</span>
                                    </div>
                                    <div class="rendu-main-row">
                                        <div class="rendu-text-wrap">
                                            <div class="rendu-title">TP final</div>
                                            <div class="rendu-subtitle">Conteneurisation (Docker)</div>
                                        </div>
                                        <div class="rendu-meta-right">
                                            <div class="rendu-datetime">
                                                <div class="rendu-date">09 déc.</div>
                                                <div class="rendu-time">12:53</div>
                                            </div>
                                            <div class="rendu-chevron">&gt;</div>
                                        </div>
                                    </div>
                                </div>

                                <div class="rendu-card">
                                    <div class="rendu-tags">
                                        <span class="tag tag-purple">PROJET</span>
                                        <span class="tag tag-pink">PARTIEL</span>
                                    </div>
                                    <div class="rendu-main-row">
                                        <div class="rendu-text-wrap">
                                            <div class="rendu-title">Rendu projet final Git</div>
                                            <div class="rendu-subtitle">Conteneurisation (Docker)</div>
                                        </div>
                                        <div class="rendu-meta-right">
                                            <div class="rendu-datetime">
                                                <div class="rendu-date">19 janv.</div>
                                                <div class="rendu-time">23:41</div>
                                            </div>
                                            <div class="rendu-chevron">&gt;</div>
                                        </div>
                                    </div>
                                </div>

                                <div class="rendu-card">
                                    <div class="rendu-tags">
                                        <span class="tag tag-amber">TP</span>
                                        <span class="tag tag-cyan">CONTRÔLE CONTINU</span>
                                    </div>
                                    <div class="rendu-main-row">
                                        <div class="rendu-text-wrap">
                                            <div class="rendu-title">Appel d'offres et choix du prestataire</div>
                                            <div class="rendu-subtitle">Audit de projet, Rédaction de cahier des charges et Appel d'offre</div>
                                        </div>
                                        <div class="rendu-meta-right">
                                            <div class="rendu-datetime">
                                                <div class="rendu-date text-red">05 nov.</div>
                                                <div class="rendu-time">19:00</div>
                                            </div>
                                            <div class="rendu-chevron">&gt;</div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </section>

                        <section class="content-section notes-section">
                            <div class="section-header">
                                <h2>📊 Notes publiées ces 30 derniers jours</h2>
                            </div>
                            <div class="empty-state">
                                <span class="tag tag-green">En attente</span>
                                <span>Aucune note publiée ce mois-ci.</span>
                            </div>
                        </section>

                        <section class="content-section absences-section">
                            <div class="section-header flex-between">
                                <h2>Vos 5 dernières absences</h2>
                                <span class="badge-subtle" style="font-size:12px;color:var(--text-gray);font-weight:500;">Période en cours</span>
                            </div>
                            <div class="empty-state bg-light-orange">
                                Aucune absence récente.
                            </div>
                        </section>
                    </div>

                    <div class="calendar-column">
                        
                        <section class="calendar-widget">
                            <div class="calendar-header">
                                <h3 class="calendar-month-title" id="calendar-month-title">Décembre 2026</h3>
                                <div class="calendar-period-badge" style="font-size:11px;padding:3px 8px;background:rgba(108,99,255,0.08);border-radius:12px;color:var(--primary);font-weight:600;">Semaine 49</div>
                            </div>

                            <div class="calendar-week-row">
                                <div class="cal-day-col" data-date="2026-11-30" data-day="30" data-month="Novembre 2026">
                                    <span class="cal-day-name">lun.</span>
                                    <span class="cal-day-num">30</span>
                                </div>
                                <div class="cal-day-col active-today is-real-today" data-date="2026-12-01" data-day="1" data-month="Décembre 2026">
                                    <span class="cal-day-name">mar.</span>
                                    <span class="cal-day-num today-circle">1</span>
                                </div>
                                <div class="cal-day-col" data-date="2026-12-02" data-day="2" data-month="Décembre 2026">
                                    <span class="cal-day-name">mer.</span>
                                    <span class="cal-day-num">2</span>
                                </div>
                                <div class="cal-day-col" data-date="2026-12-03" data-day="3" data-month="Décembre 2026">
                                    <span class="cal-day-name">jeu.</span>
                                    <span class="cal-day-num">3</span>
                                </div>
                                <div class="cal-day-col" data-date="2026-12-04" data-day="4" data-month="Décembre 2026">
                                    <span class="cal-day-name">ven.</span>
                                    <span class="cal-day-num">4</span>
                                </div>
                                <div class="cal-day-col cal-day-muted" data-date="2026-12-05" data-day="5" data-month="Décembre 2026">
                                    <span class="cal-day-name">sam.</span>
                                    <span class="cal-day-num">5</span>
                                </div>
                            </div>

                            <div class="calendar-empty-box hidden" id="calendar-empty-box">
                                <svg class="calendar-empty-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                                    <rect x="3" y="4" width="18" height="18" rx="2.5"></rect>
                                    <line x1="16" y1="2" x2="16" y2="6"></line>
                                    <line x1="8" y1="2" x2="8" y2="6"></line>
                                    <line x1="3" y1="10" x2="21" y2="10"></line>
                                    <line x1="4" y1="20" x2="20" y2="4"></line>
                                </svg>
                            </div>

                            <div class="schedule-section" id="calendar-schedule-section">
                                <div class="schedule-block">
                                    <div class="schedule-time">9H00 - 12H45</div>
                                    <div class="schedule-card">
                                        <div class="schedule-title">Modélisation relationnelle &amp; Optimisation SQL</div>
                                        <div class="schedule-meta-tag">3A - DW</div>
                                        <div class="schedule-teacher">avec DOMINGUES Thomas</div>
                                        <div class="schedule-room"><span class="pin-icon">📍</span> Salle 5</div>
                                    </div>
                                </div>

                                <div class="schedule-block">
                                    <div class="schedule-time">13H45 - 17H30</div>
                                    <div class="schedule-card">
                                        <div class="schedule-title">Projet semestriel (RNCP)</div>
                                        <div class="schedule-meta-tag">3A - DW</div>
                                        <div class="schedule-teacher">avec MARQUES BERNARDO Karl</div>
                                        <div class="schedule-room"><span class="pin-icon">📍</span> Salle 5</div>
                                    </div>
                                </div>
                            </div>
                        </section>

                        <section class="ranking-widget">
                            <div class="ranking-header">
                                <div class="ranking-header-title">
                                    <svg class="trophy-icon" viewBox="0 0 24 24" fill="none" stroke="#F59E0B" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                                        <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/>
                                        <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/>
                                        <path d="M4 22h16"/>
                                        <path d="M10 14.66V17c0 .55-.45 1-1 1H8c-.55 0-1 .45-1 1v1h10v-1c0-.55-.45-1-1-1h-1c-.55 0-1-.45-1-1v-2.34"/>
                                        <path d="M6 4h12v6a6 6 0 0 1-12 0V4z" fill="#FFFBEB"/>
                                    </svg>
                                    <h2>Classement Général</h2>
                                </div>
                            </div>

                            <div class="ranking-list">
                                <div class="empty-state text-gray" style="text-align: center; padding: 24px 12px; font-size: 13px; color: #94a3b8; font-style: italic;">
                                    Aucun score dans le classement général pour le moment.
                                </div>
                            </div>

                            <div class="ranking-footer">
                                <div class="ranking-footer-left">
                                    <svg viewBox="0 0 24 24" fill="none" stroke="#6C63FF" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="info-svg">
                                        <circle cx="12" cy="12" r="10"/>
                                        <line x1="12" y1="16" x2="12" y2="12"/>
                                        <line x1="12" y1="8" x2="12.01" y2="8"/>
                                    </svg>
                                    <span>Votre position globale :</span>
                                </div>
                                <div class="ranking-footer-right">-</div>
                            </div>
                        </section>
                    </div>
                </div>
            </main>
        </div>
    </div>

    <div id="keyboard-modal" class="modal-overlay hidden">
        <div class="modal-box" id="keyboard-modal-box">
            <div class="modal-header">
                <span class="modal-icon">🔒</span>
                <h2>Validation administrative</h2>
            </div>
            <p class="modal-instruction">Veuillez taper exactement :</p>
            <div class="modal-target" id="modal-target-text"></div>
            <div class="modal-input-wrap">
                <input type="text" id="keyboard-input" class="modal-input" autocomplete="off" spellcheck="false">
            </div>
            <div class="modal-timer-bar"><div class="modal-timer-fill" id="modal-timer-fill"></div></div>
            <div class="modal-error hidden" id="modal-error">Erreur – malus appliqué !</div>
        </div>
    </div>

    <div id="leaderboard-modal" class="modal-overlay hidden">
        <div class="modal-box leaderboard-box">
            <div class="modal-header">
                <span class="modal-icon">🏆</span>
                <h2>Classement Général</h2>
            </div>
            <div id="leaderboard-content"></div>
            <button class="modal-btn" id="btn-close-leaderboard">Fermer</button>
        </div>
    </div>

    <div id="absence-overlay" class="absence-overlay hidden">
        <div class="absence-card">
            <div class="absence-icon">⚠️</div>
            <h2>Absence signalée</h2>
            <p id="absence-message">Votre absence du <strong>06/10/2026</strong> en <strong>Prompt Engineering</strong> a été enregistrée.</p>
            <p class="absence-sub">Veuillez justifier votre absence dans les 48h.</p>
            <button class="modal-btn" id="btn-dismiss-absence">J'ai compris</button>
        </div>
    </div>

    <div id="ending-screen" class="ending-overlay hidden">
        <div class="ending-content" id="ending-content"></div>
    </div>

    <div id="faille-temporaire-hud" class="faille-hud hidden" role="region" aria-label="Faille Temporaire Active">
        <div class="faille-hud-glow"></div>
        <div class="faille-hud-inner">
            <div class="faille-hud-top">
                <span class="faille-pulse-badge">🔴 FAILLE TEMPORAIRE OUVERTE</span>
                <span class="faille-boost-badge">SURCHARGE CLICS x5</span>
                <span class="faille-time-badge" id="faille-timer-text">15s</span>
            </div>
            <div class="faille-progress-track">
                <div class="faille-progress-bar" id="faille-progress-bar"></div>
            </div>
            <div class="faille-hud-desc">Atmosphère sombre & rouge active. Les clics sont démultipliés tant que la brèche résiste !</div>
        </div>
    </div>

    <div id="derogation-modal" class="modal-overlay hidden" role="dialog" aria-modal="true" aria-labelledby="derogation-title">
        <div class="modal-box derogation-box">
            <button type="button" class="derogation-close-btn" id="btn-derogation-close" aria-label="Fermer le dossier">×</button>
            <div class="derogation-stamp">CONFIDENTIEL // CLANDESTIN</div>
            <div class="modal-header derogation-header">
                <span class="modal-icon">📜</span>
                <div>
                    <h2 id="derogation-title">MES DOCUMENTS : DÉROGATIONS CLANDESTINES</h2>
                    <span class="derogation-subtitle">MINI-BOUTIQUE DE COMPÉTENCES & DISPENSES SYSTÈME</span>
                </div>
            </div>
            <p class="derogation-lore">
                Un paquet de données non autorisé s'est infiltré dans le protocole de scolarité .decodex. 
                Ces documents confidentiels vous permettent d'activer des compétences clandestines pour altérer le flux du système.
            </p>

            <div class="derogation-wallet-hud" id="derogation-wallet-hud">
                <div class="wallet-badge-container">
                    <span class="wallet-icon">🪙</span>
                    <span class="wallet-label">POINTS CLANDESTINS :</span>
                    <span class="wallet-points-value" id="derogation-points-display">0</span>
                    <span class="wallet-pts-suffix">PTS</span>
                </div>
                <div class="wallet-progress-container" title="Progression vers le prochain point (1 point tous les 100 clics)">
                    <div class="wallet-progress-bar-bg">
                        <div class="wallet-progress-bar-fill" id="derogation-points-bar" style="width: 0%;"></div>
                    </div>
                    <span class="wallet-progress-text" id="derogation-progress-text">0 / 100 clics (+1 pt)</span>
                </div>
            </div>

            <div class="derogation-options">
                <button type="button" class="derogation-btn derogation-btn-primary" id="btn-derogation-clicks">
                    <span class="btn-emoji">✍️</span>
                    <span class="btn-text">
                        <strong>Signer la dérogation de présence</strong>
                        <small>Injecte une dispense clandestine (+2 000 clics immédiats)</small>
                    </span>
                    <span class="derogation-cost-tag">10 PTS</span>
                    <span class="derogation-badge-action ready" id="derogation-badge-clicks">⚡ ACHETER (10 pts)</span>
                </button>
                <button type="button" class="derogation-btn derogation-btn-rift" id="btn-derogation-rift">
                    <span class="btn-emoji">⚡</span>
                    <span class="btn-text">
                        <strong>Ouvrir une faille temporaire (Sombre & Rouge)</strong>
                        <small>Déclenche une brèche rouge de 15s avec multi-clics x5</small>
                    </span>
                    <span class="derogation-cost-tag">50 PTS</span>
                    <span class="derogation-badge-action ready" id="derogation-badge-rift">⚡ ACHETER (50 pts)</span>
                </button>
                <button type="button" class="derogation-btn derogation-btn-cancel" id="btn-derogation-clean">
                    <span class="btn-emoji">🛡️</span>
                    <span class="btn-text">
                        <strong>Purger les logs d'alerte</strong>
                        <small>Efface les traces du système (-1 malus s'il y en a)</small>
                    </span>
                    <span class="derogation-cost-tag">100 PTS</span>
                    <span class="derogation-badge-action ready" id="derogation-badge-clean">⚡ ACHETER (100 pts)</span>
                </button>
            </div>
            <div class="derogation-footer">
                <button type="button" class="derogation-btn-dismiss" id="btn-derogation-dismiss">Fermer le dossier</button>
            </div>
        </div>
    </div>

    <div id="satan-event-overlay" class="satan-overlay hidden" style="display: none;" role="dialog" aria-modal="true" aria-labelledby="satan-title">
        <div class="satan-backdrop"></div>

        <div class="infernal-chasm-wrap">
            <div class="infernal-chasm-cleft left"></div>
            <div class="infernal-chasm-cleft right"></div>
            <div class="infernal-magma-pool">
                <div class="infernal-magma-stream"></div>
                <div class="infernal-fire-bursts">
                    <span class="flame-tongue f1"></span>
                    <span class="flame-tongue f2"></span>
                    <span class="flame-tongue f3"></span>
                    <span class="flame-tongue f4"></span>
                    <span class="flame-tongue f5"></span>
                </div>
            </div>
        </div>

        <div class="satan-stage">
            
            <div class="satan-pentagram-glow">⛧</div>

            <div class="satan-avatar-wrap">
                <svg class="satan-svg" viewBox="0 0 320 320" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <defs>
                        
                        <filter id="gore-aura" x="-20%" y="-20%" width="140%" height="140%">
                            <feDropShadow dx="0" dy="0" stdDeviation="5" flood-color="#ff0022" flood-opacity="0.85" />
                        </filter>
                        <radialGradient id="fleshCharred" cx="50%" cy="40%" r="65%">
                            <stop offset="0%" stop-color="#4a0d13" />
                            <stop offset="45%" stop-color="#240407" />
                            <stop offset="85%" stop-color="#120103" />
                            <stop offset="100%" stop-color="#050001" />
                        </radialGradient>
                        <radialGradient id="muscleGore" cx="45%" cy="35%" r="70%">
                            <stop offset="0%" stop-color="#dc2626" />
                            <stop offset="40%" stop-color="#991b1b" />
                            <stop offset="75%" stop-color="#5a080e" />
                            <stop offset="100%" stop-color="#260205" />
                        </radialGradient>
                        <linearGradient id="hornObsidian" x1="0%" y1="0%" x2="100%" y2="100%">
                            <stop offset="0%" stop-color="#2b0a0a" />
                            <stop offset="25%" stop-color="#5c1a1a" />
                            <stop offset="50%" stop-color="#1f0707" />
                            <stop offset="75%" stop-color="#3d1010" />
                            <stop offset="100%" stop-color="#0a0202" />
                        </linearGradient>
                        <linearGradient id="hornRidge" x1="0%" y1="0%" x2="0%" y2="100%">
                            <stop offset="0%" stop-color="#ea580c" stop-opacity="0.9" />
                            <stop offset="60%" stop-color="#991b1b" stop-opacity="0.7" />
                            <stop offset="100%" stop-color="#450a0a" stop-opacity="0.2" />
                        </linearGradient>
                        <linearGradient id="fangVisceral" x1="0%" y1="0%" x2="0%" y2="100%">
                            <stop offset="0%" stop-color="#fffbeb" />
                            <stop offset="40%" stop-color="#fef3c7" />
                            <stop offset="65%" stop-color="#dc2626" />
                            <stop offset="100%" stop-color="#7f1d1d" />
                        </linearGradient>
                        <radialGradient id="eyeIrisGore" cx="50%" cy="50%" r="50%">
                            <stop offset="0%" stop-color="#fef08a" />
                            <stop offset="35%" stop-color="#f59e0b" />
                            <stop offset="70%" stop-color="#dc2626" />
                            <stop offset="100%" stop-color="#450a0a" />
                        </radialGradient>
                        <radialGradient id="heartCoreGlow" cx="50%" cy="50%" r="50%">
                            <stop offset="0%" stop-color="#ffedd5" />
                            <stop offset="25%" stop-color="#ea580c" />
                            <stop offset="65%" stop-color="#dc2626" />
                            <stop offset="100%" stop-color="#450a0a" />
                        </radialGradient>
                    </defs>

                    <g class="satan-wings" filter="url(#gore-aura)">
                        
                        <path d="M160 210 C140 160 90 85 45 65 C30 58 18 72 20 90 C22 108 8 125 10 145 C12 165 35 178 50 170 C65 162 70 195 90 205 C110 215 140 215 160 210 Z" fill="url(#fleshCharred)" stroke="#7f1d1d" stroke-width="2.5"/>
                        <path d="M45 65 C65 105 100 150 160 210 M20 90 C50 120 90 160 160 210 M10 145 C45 160 85 180 160 210" stroke="#b91c1c" stroke-width="2" stroke-linecap="round" opacity="0.85"/>
                        <path d="M45 65 L36 54 L44 68 Z" fill="#fef3c7" stroke="#7f1d1d" stroke-width="1.5" />
                        <ellipse cx="65" cy="120" rx="6" ry="12" fill="#080102" stroke="#991b1b" stroke-width="1" transform="rotate(-15 65 120)"/>
                        <ellipse cx="85" cy="155" rx="5" ry="9" fill="#080102" stroke="#991b1b" stroke-width="1" transform="rotate(10 85 155)"/>

                        <path d="M160 210 C180 160 230 85 275 65 C290 58 302 72 300 90 C298 108 312 125 310 145 C308 165 285 178 270 170 C255 162 250 195 230 205 C210 215 180 215 160 210 Z" fill="url(#fleshCharred)" stroke="#7f1d1d" stroke-width="2.5"/>
                        <path d="M275 65 C255 105 220 150 160 210 M300 90 C270 120 230 160 160 210 M310 145 C275 160 235 180 160 210" stroke="#b91c1c" stroke-width="2" stroke-linecap="round" opacity="0.85"/>
                        <path d="M275 65 L284 54 L276 68 Z" fill="#fef3c7" stroke="#7f1d1d" stroke-width="1.5" />
                        <ellipse cx="255" cy="120" rx="6" ry="12" fill="#080102" stroke="#991b1b" stroke-width="1" transform="rotate(15 255 120)"/>
                        <ellipse cx="235" cy="155" rx="5" ry="9" fill="#080102" stroke="#991b1b" stroke-width="1" transform="rotate(-10 235 155)"/>
                    </g>

                    <g class="satan-body">
                        
                        <path d="M110 220 C85 240 60 260 45 310 L275 310 C260 260 235 240 210 220 C185 235 135 235 110 220 Z" fill="url(#fleshCharred)" stroke="#991b1b" stroke-width="2.5"/>
                        <path d="M95 245 C75 270 65 295 55 310 L105 310 C100 280 102 260 95 245 Z" fill="url(#muscleGore)" opacity="0.9"/>
                        <path d="M225 245 C245 270 255 295 265 310 L215 310 C220 280 218 260 225 245 Z" fill="url(#muscleGore)" opacity="0.9"/>

                        <circle class="satan-core" cx="160" cy="275" r="18" fill="url(#heartCoreGlow)"/>
                        <circle cx="160" cy="275" r="8" fill="#fff" opacity="0.85" filter="drop-shadow(0 0 10px #ff0022)"/>

                        <path d="M158 235 L162 235 L162 310 L158 310 Z" fill="#78350f" stroke="#b45309" stroke-width="1"/>
                        <path d="M158 248 C140 248 122 254 115 265 C125 265 145 258 158 255 Z" fill="#d97706" stroke="#451a03" stroke-width="1.2"/>
                        <path d="M158 262 C135 262 118 270 110 282 C122 280 142 272 158 269 Z" fill="#d97706" stroke="#451a03" stroke-width="1.2"/>
                        <path d="M158 276 C138 276 122 285 116 298 C126 295 144 286 158 283 Z" fill="#d97706" stroke="#451a03" stroke-width="1.2"/>
                        <path d="M162 248 C180 248 198 254 205 265 C195 265 175 258 162 255 Z" fill="#d97706" stroke="#451a03" stroke-width="1.2"/>
                        <path d="M162 262 C185 262 202 270 210 282 C198 280 178 272 162 269 Z" fill="#d97706" stroke="#451a03" stroke-width="1.2"/>
                        <path d="M162 276 C182 276 198 285 204 298 C194 295 176 286 162 283 Z" fill="#d97706" stroke="#451a03" stroke-width="1.2"/>

                        <path class="cursed-vein" d="M135 210 Q145 230 130 250 M145 205 Q152 220 148 238 M185 210 Q175 230 190 250 M175 205 Q168 220 172 238" stroke="#ef4444" stroke-width="1.5" stroke-linecap="round" fill="none"/>
                    </g>

                    <g class="satan-horns" filter="url(#gore-aura)">
                        
                        <path d="M125 105 C110 65 75 25 35 30 C15 32 10 55 25 75 C45 100 65 125 55 155 C75 140 95 125 125 105 Z" fill="url(#hornObsidian)" stroke="#ef4444" stroke-width="2"/>
                        <path d="M40 38 Q55 55 70 50 M32 55 Q50 72 65 68 M35 75 Q58 92 75 88 M48 98 Q70 115 85 110 M55 120 Q80 132 98 122" stroke="url(#hornRidge)" stroke-width="2" fill="none"/>
                        <path d="M35 30 Q25 45 28 60" stroke="#ff0022" stroke-width="2" fill="none"/>
                        <circle class="blood-drip d1" cx="28" cy="62" r="3" fill="#ff0022"/>
                        <circle class="blood-drip d2" cx="55" cy="158" r="3.5" fill="#ff0022"/>

                        <path d="M195 105 C210 65 245 25 285 30 C305 32 310 55 295 75 C275 100 255 125 265 155 C245 140 225 125 195 105 Z" fill="url(#hornObsidian)" stroke="#ef4444" stroke-width="2"/>
                        <path d="M280 38 Q265 55 250 50 M288 55 Q270 72 255 68 M285 75 Q262 92 245 88 M272 98 Q250 115 235 110 M265 120 Q240 132 222 122" stroke="url(#hornRidge)" stroke-width="2" fill="none"/>
                        <path d="M285 30 Q295 45 292 60" stroke="#ff0022" stroke-width="2" fill="none"/>
                        <circle class="blood-drip d3" cx="292" cy="62" r="3" fill="#ff0022"/>
                        <circle class="blood-drip d1" cx="265" cy="158" r="3.5" fill="#ff0022"/>
                    </g>

                    <g class="satan-head">
                        <path d="M160 85 C120 85 105 105 105 138 C105 170 125 195 135 225 C145 235 175 235 185 225 C195 195 215 170 215 138 C215 105 200 85 160 85 Z" fill="url(#fleshCharred)" stroke="#b91c1c" stroke-width="2.5"/>
                        <path d="M115 130 C110 150 118 175 128 190 C125 170 120 150 125 135 Z" fill="url(#muscleGore)"/>
                        <path d="M205 130 C210 150 202 175 192 190 C195 170 200 150 195 135 Z" fill="url(#muscleGore)"/>

                        <path d="M118 122 C135 115 150 125 160 128 C170 125 185 115 202 122 C192 130 175 132 160 134 C145 132 128 130 118 122 Z" fill="#1c0406" stroke="#7f1d1d" stroke-width="2"/>

                        <g class="satan-scar-pentagram" stroke="#ff0033" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" filter="drop-shadow(0 0 4px #ff0022)">
                            <path d="M160 92 L165 108 L148 98 L172 98 L155 108 Z" fill="rgba(255, 0, 50, 0.25)"/>
                            <circle cx="160" cy="101" r="11" fill="none" stroke="#dc2626" stroke-width="1" stroke-dasharray="2 1"/>
                            <path d="M160 110 Q158 118 160 126" stroke="#ff0022" stroke-width="1.6" fill="none"/>
                            <circle cx="160" cy="126" r="1.8" fill="#ff0022"/>
                        </g>

                        <path d="M156 150 L158 158 L155 160 L159 160 L160 152 L161 160 L165 160 L162 158 L164 150 Z" fill="#050001" stroke="#450a0a" stroke-width="1"/>

                        <ellipse cx="138" cy="138" rx="12" ry="8" fill="#050001" stroke="#500" stroke-width="1.5"/>
                        <ellipse class="satan-eye left" cx="138" cy="138" rx="8" ry="5.5" fill="url(#eyeIrisGore)" stroke="#ff0000" stroke-width="1.2" filter="drop-shadow(0 0 6px #ff4500)"/>
                        <ellipse class="satan-pupil left" cx="138" cy="138" rx="2" ry="5" fill="#180002"/>
                        <path d="M138 144 Q135 158 132 172" stroke="#ff0022" stroke-width="1.8" stroke-linecap="round" fill="none"/>
                        <circle class="blood-drip d1" cx="132" cy="173" r="2.2" fill="#ff0022"/>

                        <ellipse cx="182" cy="138" rx="12" ry="8" fill="#050001" stroke="#500" stroke-width="1.5"/>
                        <ellipse class="satan-eye right" cx="182" cy="138" rx="8" ry="5.5" fill="url(#eyeIrisGore)" stroke="#ff0000" stroke-width="1.2" filter="drop-shadow(0 0 6px #ff4500)"/>
                        <ellipse class="satan-pupil right" cx="182" cy="138" rx="2" ry="5" fill="#180002"/>
                        <path d="M182 144 Q185 158 188 172" stroke="#ff0022" stroke-width="1.8" stroke-linecap="round" fill="none"/>
                        <circle class="blood-drip d2" cx="188" cy="173" r="2.2" fill="#ff0022"/>

                        <g class="satan-mouth">
                            <path d="M125 168 C135 160 185 160 195 168 C202 188 195 212 160 216 C125 212 118 188 125 168 Z" fill="#0c0102" stroke="#b91c1c" stroke-width="2.5"/>
                            <ellipse cx="160" cy="188" rx="25" ry="14" fill="#3b0206"/>
                            <ellipse cx="160" cy="188" rx="14" ry="7" fill="#050001"/>

                            <path d="M128 172 Q130 185 129 198" stroke="#dc2626" stroke-width="2" stroke-linecap="round"/>
                            <path d="M132 175 Q135 188 133 202" stroke="#991b1b" stroke-width="1.4"/>
                            <path d="M192 172 Q190 185 191 198" stroke="#dc2626" stroke-width="2" stroke-linecap="round"/>
                            <path d="M188 175 Q185 188 187 202" stroke="#991b1b" stroke-width="1.4"/>

                            <path d="M126 168 Q160 162 194 168" stroke="#7f1d1d" stroke-width="3" fill="none"/>
                            <polygon points="134,167 140,186 144,167" fill="url(#fangVisceral)" stroke="#7f1d1d" stroke-width="1"/>
                            <polygon points="144,167 148,179 152,167" fill="url(#fangVisceral)"/>
                            <polygon points="152,166 156,177 160,166" fill="url(#fangVisceral)"/>
                            <polygon points="160,166 164,177 168,166" fill="url(#fangVisceral)"/>
                            <polygon points="168,167 172,179 176,167" fill="url(#fangVisceral)"/>
                            <polygon points="176,167 180,186 186,167" fill="url(#fangVisceral)" stroke="#7f1d1d" stroke-width="1"/>

                            <path d="M130 206 Q160 215 190 206" stroke="#7f1d1d" stroke-width="3" fill="none"/>
                            <polygon points="136,204 142,189 146,204" fill="url(#fangVisceral)" stroke="#7f1d1d" stroke-width="0.8"/>
                            <polygon points="148,206 153,194 158,206" fill="url(#fangVisceral)"/>
                            <polygon points="162,206 167,194 172,206" fill="url(#fangVisceral)"/>
                            <polygon points="174,204 178,189 184,204" fill="url(#fangVisceral)" stroke="#7f1d1d" stroke-width="0.8"/>

                            <path d="M142 186 Q140 198 141 210" stroke="#ff0022" stroke-width="1.8" fill="none"/>
                            <circle class="blood-drip d1" cx="141" cy="214" r="2.5" fill="#ff0022"/>
                            <path d="M180 186 Q182 198 181 210" stroke="#ff0022" stroke-width="1.8" fill="none"/>
                            <circle class="blood-drip d2" cx="181" cy="214" r="2.5" fill="#ff0022"/>
                            <path d="M160 216 L160 228" stroke="#ff0022" stroke-width="2.5" stroke-linecap="round"/>
                            <circle class="blood-drip d3" cx="160" cy="232" r="3.2" fill="#ff0022"/>
                        </g>
                    </g>
                </svg>
            </div>

            <div class="satan-dialogue-card">
                <div class="satan-header-tag">
                    <span class="rune">⛧</span>
                    <span>AVÈNEMENT DU SEIGNEUR DES ABÎMES // PALIER 666 666</span>
                    <span class="rune">⛧</span>
                </div>
                <h1 id="satan-title" class="satan-laugh-headline">« MOUAHAHAHAHAHA ! »</h1>
                <p class="satan-lore-speech">
                    La chair se déchire, les os craquent et le soufre bouillonne sous vos pieds... Vous avez osé consumer les clics sacrés jusqu'au chiffre de la Bête. Les entrailles de l'enfer réclament leur tribut de sang !
                </p>
                <div class="satan-sub-stat">
                    <span>PACTES SACRIFICIELS CONSUMÉS</span> &bull; <strong>666 666 CLICS RESTANTS</strong>
                </div>
                <button type="button" class="satan-banish-btn" id="btn-satan-dismiss" onclick="if (window.GameState && typeof window.GameState.dismissSatan === 'function') { window.GameState.dismissSatan(event); } else { const o = document.getElementById('satan-event-overlay'); if (o) { o.classList.add('hidden'); o.style.display = 'none'; document.body.classList.remove('satan-event-active'); } }" onpointerdown="event.stopPropagation();" title="Cliquer plusieurs fois pour frapper Satan et le pulvériser dans une explosion cataclysmique">
                    <span>💥</span> FRAPPER ET BANNIR SATAN (5 COUPS RESTANTS)
                </button>
            </div>
        </div>
    </div>

    <div id="midway-cinematic-banner" class="midway-cinematic-overlay hidden" role="dialog" aria-modal="true">
        <div class="midway-cinematic-card">
            <div class="midway-badge">⚠️ POINT DE BASCULE CRITIQUE : 50% DU DÉCLIQUEUR ⚠️</div>
            <h1 class="midway-headline">PHÉNOMÈNE DE MI-PARCOURS</h1>
            <p class="midway-subline">
                Le noyau central de l'intranet .decodex s'est scindé. Exactement 500 000 clics ont été absorbés par le système.
                Les défenses logicielles sont rompues.
            </p>
            <div class="midway-metric-pill">500 000 CLICS RESTANTS</div>
            <button type="button" class="midway-confirm-btn" id="btn-midway-dismiss">Continuer l'effondrement</button>
        </div>
    </div>

    <div id="catastrophic-error-modal" class="catastrophic-modal hidden" role="dialog" aria-modal="true" aria-labelledby="catastrophic-title">
        <div class="catastrophic-backdrop"></div>
        <div class="catastrophic-dialog">
            <div class="catastrophic-hazard-tape top">
                <span>⚠️ DANGER CRITIQUE // EFFONDREMENT IMMINENT // CODE D'ERREUR 0xDEAD0001 ⚠️</span>
            </div>
            <div class="catastrophic-header">
                <div class="catastrophic-icon-pulse">☢️</div>
                <div class="catastrophic-titles">
                    <span class="catastrophic-badge">RUPTURE DE SÉCURITÉ NIVEAU 5</span>
                    <h1 id="catastrophic-title" class="catastrophic-main-title">ALERTE CATASTROPHIQUE ABSOLUE</h1>
                </div>
                <div class="catastrophic-icon-pulse">☠️</div>
            </div>
            
            <div class="catastrophic-body">
                <div class="catastrophic-counter-alert">
                    <span class="pulse-dot"></span>
                    <span>COMPTEUR DU PORTAIL : <strong id="catastrophic-counter-badge">1 DERNIER CLIC RESTANT</strong></span>
                </div>

                <div class="catastrophic-warning-box">
                    <p class="catastrophic-lead">
                        <strong>ATTENTION JOUEUR :</strong> Le système <code>.decodex</code> a atteint son seuil de rupture terminal.
                    </p>
                    <p class="catastrophic-text">
                        Il ne reste plus qu'<strong>1 tout dernier clic</strong> avant l'anéantissement total et irréversible de l'intranet.
                        Tous les modules scolaires, notes, plannings et protocoles de l'école vont s'effondrer.
                    </p>
                    <div class="catastrophic-question">
                        ÊTES-VOUS ABSOLUMENT SÛR DE VOULOIR DÉTRUIRE LE SYSTÈME ?
                    </div>
                </div>
            </div>

            <div class="catastrophic-actions">
                <button type="button" id="btn-catastrophic-hesitate" class="catastrophic-btn-hesitate">
                    <span>🛡️</span> HÉSITER ET LAISSER LE SYSTÈME SUSPENDU (1 CLIC)
                </button>
                <button type="button" id="btn-catastrophic-confirm" class="catastrophic-btn-destroy">
                    <span>🔥</span> OUI, DÉTRUIRE LE SYSTÈME (CONSOMMER LE DERNIER CLIC)
                </button>
            </div>
            <div class="catastrophic-hazard-tape bottom">
                <span>⚠️ AUCUNE ANNULATION POSSIBLE : CE CLIC ACTIVERAPROMPTEMENT L'EFFONDREMENT ⚠️</span>
            </div>
        </div>
    </div>

    <div id="code-challenge-modal" class="modal-overlay hidden" role="dialog" aria-modal="true" aria-labelledby="code-challenge-title">
        <div class="code-challenge-box">
            <div class="code-challenge-header">
                <div class="code-header-left">
                    <span class="code-pulse-dot"></span>
                    <span id="code-challenge-badge" class="code-badge">⚡ ALGORITHME DE RÉPARATION</span>
                    <h2 id="code-challenge-title" class="code-title">Défi de Programmation</h2>
                </div>
                <div class="code-reward-badge" id="code-challenge-points">+10 PTS</div>
            </div>

            <div class="code-challenge-body">
                <p id="code-challenge-desc" class="code-instruction">Instructions du défi...</p>

                <div class="code-lang-selector">
                    <span class="code-lang-label">Choisis ton langage :</span>
                    <div class="code-tabs">
                        <button type="button" id="tab-code-js" class="code-tab active">
                            <span>🟨</span> JavaScript (ES6)
                        </button>
                        <button type="button" id="tab-code-php" class="code-tab">
                            <span>🐘</span> PHP (8.2)
                        </button>
                    </div>
                    <span class="code-indicator-tag" id="code-lang-indicator">JAVASCRIPT ES6</span>
                </div>

                <div class="code-editor-wrapper">
                    <div class="editor-header-bar">
                        <span>terminal_repair.decodex</span>
                        <span class="editor-subtext">Tape ton code ci-dessous puis valide</span>
                    </div>
                    <textarea id="code-challenge-editor" class="code-editor-textarea" spellcheck="false" autocomplete="off" autocapitalize="off"></textarea>
                </div>

                <div class="code-console-wrapper">
                    <div class="console-label">Console de tests unitaires :</div>
                    <div id="code-challenge-console" class="code-console-output waiting">En attente d'exécution...</div>
                </div>
            </div>

            <div class="code-challenge-actions">
                <button type="button" id="btn-abandon-code-challenge" class="btn-challenge-abandon">
                    <span>🏳️</span> Abandonner (+1 000 clics de malus)
                </button>
                <button type="button" id="btn-run-code-challenge" class="btn-challenge-submit">
                    <span>⚡</span> Exécuter & Valider
                </button>
            </div>
        </div>
    </div>

    <div id="platformer-modal" class="modal-overlay hidden" role="dialog" aria-modal="true" aria-labelledby="platformer-badge">
        <div class="platformer-box">
            <div class="platformer-header">
                <div class="plat-header-left">
                    <span class="plat-dot"></span>
                    <span id="platformer-badge" class="plat-badge">⚡ ÉVASION DU KERNEL (30s)</span>
                </div>
                <div class="plat-timer-wrap">
                    <span class="plat-timer-label">TEMPS RESTANT :</span>
                    <strong id="platformer-timer-text" class="plat-timer-val">30.0s</strong>
                </div>
            </div>

            <div class="plat-timer-track">
                <div id="platformer-timer-fill" class="plat-timer-bar"></div>
            </div>

            <div class="platformer-viewport">
                <canvas id="platformer-canvas" width="560" height="280"></canvas>
            </div>

            <div class="platformer-instructions desktop-only">
                <span>Contrôles : <strong>Flèches</strong> ou <strong>ZQSD/WASD</strong> pour courir • <strong>Espace / Haut</strong> pour sauter</span>
            </div>

            <div class="platformer-touch-controls">
                <div class="plat-touch-row">
                    <button type="button" id="plat-touch-left" class="plat-touch-btn" aria-label="Gauche">◀</button>
                    <button type="button" id="plat-touch-right" class="plat-touch-btn" aria-label="Droite">▶</button>
                </div>
                <button type="button" id="plat-touch-jump" class="plat-touch-btn jump" aria-label="Saut">▲ SAUT</button>
            </div>

            <div class="platformer-actions">
                <button type="button" id="btn-abandon-platformer" class="btn-challenge-abandon">
                    <span>🏳️</span> Abandonner l'évasion (+1 000 clics de malus)
                </button>
            </div>
        </div>
    </div>

    <div id="maze-modal" class="modal-overlay hidden" role="dialog" aria-modal="true" aria-labelledby="maze-badge">
        <div class="platformer-box maze-box">
            <div class="platformer-header">
                <div class="plat-header-left">
                    <span class="plat-dot"></span>
                    <span id="maze-badge" class="plat-badge">⚡ LABYRINTHE DU PARE-FEU</span>
                </div>
                <div class="plat-timer-wrap">
                    <span class="plat-timer-label">TEMPS RESTANT :</span>
                    <strong id="maze-timer-text" class="plat-timer-val">30.0s</strong>
                </div>
            </div>
            <div class="plat-timer-track">
                <div id="maze-timer-fill" class="plat-timer-bar"></div>
            </div>
            <div class="platformer-viewport">
                <canvas id="maze-canvas" width="500" height="500"></canvas>
            </div>
            <div class="platformer-instructions desktop-only">
                <span>Contrôles : <strong>Flèches</strong> ou <strong>ZQSD</strong> pour déplacer le paquet vert vers la sortie cyan</span>
            </div>
            <div class="maze-touch-controls">
                <button type="button" class="plat-touch-btn" id="maze-btn-up" aria-label="Haut">▲</button>
                <div class="plat-touch-row">
                    <button type="button" class="plat-touch-btn" id="maze-btn-left" aria-label="Gauche">◀</button>
                    <button type="button" class="plat-touch-btn" id="maze-btn-down" aria-label="Bas">▼</button>
                    <button type="button" class="plat-touch-btn" id="maze-btn-right" aria-label="Droite">▶</button>
                </div>
            </div>
            <div class="platformer-actions">
                <button type="button" id="btn-abandon-maze" class="btn-challenge-abandon">
                    <span>🏳️</span> Abandonner le labyrinthe (+1 000 clics de malus)
                </button>
            </div>
        </div>
    </div>

    <div id="captcha-modal" class="modal-overlay hidden" role="dialog" aria-modal="true" aria-labelledby="captcha-badge">
        <div class="platformer-box captcha-box">
            <div class="platformer-header">
                <div class="plat-header-left">
                    <span class="plat-dot"></span>
                    <span id="captcha-badge" class="plat-badge">🤖 VÉRIFICATION D'HUMANITÉ .DECODEX</span>
                </div>
                <div class="plat-timer-wrap">
                    <span class="plat-timer-label">TEMPS RESTANT :</span>
                    <strong id="captcha-timer-text" class="plat-timer-val">20.0s</strong>
                </div>
            </div>
            <div class="plat-timer-track">
                <div id="captcha-timer-fill" class="plat-timer-bar"></div>
            </div>
            <div class="captcha-body">
                <p id="captcha-instruction" class="captcha-instruction">Sélectionnez toutes les tuiles contenant un serveur sain avant corruption du flux.</p>
                <div id="captcha-grid" class="captcha-grid"></div>
                <div id="captcha-feedback" class="captcha-feedback hidden"></div>
            </div>
            <div class="captcha-actions">
                <button type="button" id="btn-abandon-captcha" class="btn-challenge-abandon">
                    <span>🏳️</span> Abandonner (+1 000 clics de malus)
                </button>
                <button type="button" id="btn-submit-captcha" class="btn-challenge-submit">
                    <span>⚡</span> Valider la vérification
                </button>
            </div>
        </div>
    </div>

    <div id="simon-modal" class="modal-overlay hidden" role="dialog" aria-modal="true" aria-labelledby="simon-badge">
        <div class="platformer-box simon-box">
            <div class="platformer-header">
                <div class="plat-header-left">
                    <span class="plat-dot"></span>
                    <span id="simon-badge" class="plat-badge">🧠 MÉMOIRE DU KERNEL (SÉQUENCEUR)</span>
                </div>
                <div class="simon-step-wrap">
                    <span class="plat-timer-label">PROGRESSION :</span>
                    <strong id="simon-step-text" class="plat-timer-val">0 / 3</strong>
                </div>
            </div>
            <div class="simon-body">
                <div id="simon-status" class="simon-status">OBSERVEZ LA SÉQUENCE LUMINEUSE...</div>
                <div class="simon-pads-grid">
                    <button type="button" class="simon-pad pad-cyan" data-pad="0" id="simon-pad-0">
                        <span class="simon-pad-label">CANAL A</span>
                    </button>
                    <button type="button" class="simon-pad pad-green" data-pad="1" id="simon-pad-1">
                        <span class="simon-pad-label">CANAL B</span>
                    </button>
                    <button type="button" class="simon-pad pad-yellow" data-pad="2" id="simon-pad-2">
                        <span class="simon-pad-label">CANAL C</span>
                    </button>
                    <button type="button" class="simon-pad pad-magenta" data-pad="3" id="simon-pad-3">
                        <span class="simon-pad-label">CANAL D</span>
                    </button>
                </div>
            </div>
            <div class="platformer-actions">
                <button type="button" id="btn-abandon-simon" class="btn-challenge-abandon">
                    <span>🏳️</span> Abandonner la séquence (+1 000 clics de malus)
                </button>
            </div>
        </div>
    </div>

    <div id="minesweeper-modal" class="modal-overlay hidden" role="dialog" aria-modal="true" aria-labelledby="minesweeper-badge">
        <div class="platformer-box minesweeper-box">
            <div class="platformer-header">
                <div class="plat-header-left">
                    <span class="plat-dot"></span>
                    <span id="minesweeper-badge" class="plat-badge">💣 DÉMINEUR EXPRESS (NETSWEEPER)</span>
                </div>
                <div class="minesweeper-stats-wrap">
                    <span class="mine-count-pill">💣 <span id="minesweeper-mines-left">03</span></span>
                    <span class="plat-timer-wrap">⏱️ <strong id="minesweeper-timer-text" class="plat-timer-val">30.0s</strong></span>
                </div>
            </div>
            <div class="plat-timer-track">
                <div id="minesweeper-timer-fill" class="plat-timer-bar"></div>
            </div>
            <div class="minesweeper-controls-bar">
                <button type="button" id="minesweeper-mode-toggle" class="btn-mode-toggle">
                    <span id="mode-toggle-icon">🔍</span> Mode : <strong id="mode-toggle-label">Révéler</strong>
                </button>
                <span class="minesweeper-hint">Clic gauche = Révéler • Clic droit = Drapeau</span>
            </div>
            <div class="minesweeper-viewport">
                <div id="minesweeper-grid" class="minesweeper-grid"></div>
            </div>
            <div class="platformer-actions">
                <button type="button" id="btn-abandon-minesweeper" class="btn-challenge-abandon">
                    <span>🏳️</span> Abandonner le déminage (+1 000 clics de malus)
                </button>
            </div>
        </div>
    </div>


    <div id="toast-container"></div>

    <script src="js/api.js"></script>
    <script src="js/users.js"></script>
    <script src="js/sidebar.js" defer></script>
    <script src="js/leaderboard.js" defer></script>
    <script src="js/glitch.js" defer></script>
    <script src="js/minigames.js" defer></script>
    <script src="js/game.js" defer></script>
    <script type="module" src="js/auth.js"></script>
</body>
</html>
