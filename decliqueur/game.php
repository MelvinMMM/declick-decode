<?php
require_once __DIR__ . '/config/session.php';
require_once __DIR__ . '/config/database.php';
requireAuth();
$csrfToken = generateCsrfToken();
$username = htmlspecialchars($_SESSION['username'] ?? '', ENT_QUOTES, 'UTF-8');
$userRole = htmlspecialchars($_SESSION['role'] ?? 'user', ENT_QUOTES, 'UTF-8');
$isAdmin = ($userRole === 'admin' || str_contains(strtolower($_SESSION['email'] ?? ''), 'admin'));
?>
<!DOCTYPE html>
<html lang="fr" id="html-root">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Decodex · Dashboard</title>
    <link rel="stylesheet" href="/decliqueur/assets/css/dashboard.css">
    <link rel="stylesheet" href="/decliqueur/assets/css/game.css">
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet">
</head>
<body id="game-body">

<div class="app-layout" id="app-layout">

    <aside class="sidebar" id="sidebar">
        <div class="sidebar-brand">
            <div class="brand-logo"><img src="/decliqueur/assets/img/decode-logo.svg" alt=".decodex" style="height: 26px; max-width: 130px; display: block;"></div>
        </div>
        <nav class="sidebar-nav">
            <div class="nav-section-label">PRINCIPALE</div>
            <a href="#" class="nav-item active" data-glitch>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>
                Dashboard
            </a>
            <a href="#" class="nav-item" data-glitch>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
                Parrainage
            </a>
            <div class="nav-section-label">CALENDRIER</div>
            <a href="#" class="nav-item" data-glitch>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
                Mon calendrier
            </a>
            <a href="#" class="nav-item" data-glitch>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
                Calendrier synoptique
            </a>
            <div class="nav-section-label">PÉDAGOGIE</div>
            <a href="#" class="nav-item nav-item-documents" id="nav-btn-documents" title="Consulter mes documents & dérogations clandestines">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14,2 14,8 20,8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>
                <span>Mes documents</span>
                <span class="nav-points-badge" id="nav-derogation-points">0 pt</span>
            </a>
            <a href="#" class="nav-item" data-glitch>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14,2 14,8 20,8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>
                Relevé de notes
            </a>
            <a href="#" class="nav-item" data-glitch>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>
                Maquette pédagogique
            </a>
            <a href="#" class="nav-item" data-glitch>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/></svg>
                Mes classes
            </a>
            <a href="#" class="nav-item" data-glitch>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>
                Mes modules
            </a>
            <a href="#" class="nav-item" data-glitch>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
                Absences et retards
            </a>
        </nav>
        <div class="sidebar-bottom" style="border-top: none; padding: 0;">
            <div class="sidebar-watermark" style="position: absolute; bottom: -15px; left: -20px; width: 220px; pointer-events: none; opacity: 0.8;"><img src="/decliqueur/assets/img/logo.svg" alt="" style="width: 100%; height: auto; display: block;"></div>
        </div>
    </aside>

    <div class="main-wrapper" id="main-wrapper">
        <header class="topbar" id="topbar">
            <div class="topbar-left">
                <nav class="breadcrumb">
                    <span class="bc-home">&#8962;</span>
                    <span class="bc-sep">&rsaquo;</span>
                    <span class="bc-current">Dashboard</span>
                </nav>
            </div>
            <div class="topbar-right">
                <button class="icon-btn" id="btn-music-toggle" title="Musique d'ambiance (Touche M)">🔊</button>
                <button class="icon-btn" id="btn-settings">&#9881;</button>
                <button class="icon-btn" id="btn-notifs">&#128276;<span class="notif-badge">3</span></button>
                <div class="user-menu" id="user-menu">
                    <div class="user-avatar" id="user-avatar"><?= strtoupper(substr($username ?: 'U', 0, 1)) ?></div>
                    <div class="user-info">
                        <span class="user-name" id="user-name-display"><?= $username ?></span>
                        <span class="user-role"><?= $isAdmin ? 'Administrateur 🛡️' : 'Étudiant' ?></span>
                    </div>
                    <div class="user-dropdown" id="user-dropdown">
                        <button class="dropdown-item" id="btn-leaderboard">&#127941; Classement</button>
                        <button class="dropdown-item" id="btn-logout">&#128682; Se déconnecter</button>
                    </div>
                </div>
                <?php if ($isAdmin): ?>
                <button id="btn-admin-direct-logout" class="btn-logout-admin-visible" style="display:inline-flex;margin-left:8px;padding:6px 12px;background:rgba(239,68,68,0.15);color:#ef4444;border:1px solid rgba(239,68,68,0.3);border-radius:6px;cursor:pointer;font-weight:600;font-size:12px;" title="Se déconnecter de la partie">🚪 Déconnexion</button>
                <?php endif; ?>
            </div>
        </header>

        <main class="dashboard-content" id="dashboard-content">
            <div class="stats-grid" id="stats-grid">
                <div class="stat-card" id="card-retards">
                    <div class="stat-label">Retards <span class="info-icon">&#9432;</span></div>
                    <div class="stat-value orange">1/5</div>
                </div>
                <div class="stat-card" id="card-absences">
                    <div class="stat-label">Absences injustifiées</div>
                    <div class="stat-value red">22/10</div>
                </div>
                <div class="stat-card" id="card-malus">
                    <div class="stat-label">Malus <span class="info-icon">&#9432;</span></div>
                    <div class="stat-value red" id="malus-display">-2,2</div>
                </div>
                <div class="stat-card" id="card-parrainage">
                    <div class="stat-label">&#128177; Parrainage <span class="parrainage-sub">(4 coop.)</span></div>
                    <div class="stat-value parrainage">
                        <span class="big-amount">800,00 €</span>
                        <div class="parrainage-detail">
                            <span class="detail-lab">300,00 € Lab</span>
                            <span class="detail-bde">300,00 € BDE</span>
                        </div>
                    </div>
                    <div class="parrainage-note">dont 600,00 € déjà alloué</div>
                </div>
            </div>

            <div class="content-grid" id="content-grid">
                <div class="content-left">
                    <div class="section-card" id="section-rendus">
                        <div class="section-header">
                            <div class="section-title">
                                <span class="section-icon">&#8987;</span>
                                Prochains rendus
                            </div>
                            <span class="badge-count">2</span>
                        </div>
                        <div class="rendu-item">
                            <div class="rendu-tags">
                                <span class="tag tag-tp">TP</span>
                                <span class="tag tag-cc">CONTRÔLE CONTINU</span>
                            </div>
                            <div class="rendu-title">Audit client</div>
                            <div class="rendu-desc">Audit de projet, Rédaction de cahier des charges et Appel d'offre</div>
                            <div class="rendu-date">01 oct.<br><small>13:00</small></div>
                        </div>
                        <div class="rendu-item">
                            <div class="rendu-tags">
                                <span class="tag tag-tp">TP</span>
                                <span class="tag tag-partiel">PARTIEL</span>
                            </div>
                            <div class="rendu-title">Vibe Coding to the max</div>
                            <div class="rendu-desc">Coder à l'ère de l'IA : Ingénierie Prompt & IA pour les développeurs</div>
                            <div class="rendu-date">02 déc.<br><small>23:42</small></div>
                        </div>
                    </div>

                    <div class="section-card" id="section-notes">
                        <div class="section-header">
                            <div class="section-title">
                                <span class="section-icon">&#127942;</span>
                                Notes publiées ces 30 derniers jours
                            </div>
                        </div>
                        <div class="empty-state">En attente</div>
                    </div>

                    <div class="section-card" id="section-absences">
                        <div class="section-header">
                            <div class="section-title">Vos 5 dernières absences</div>
                        </div>
                        <table class="absences-table">
                            <thead>
                                <tr><th>Date</th><th>Module</th><th>Statut</th></tr>
                            </thead>
                            <tbody>
                                <tr><td>02/10/2026</td><td>Docker & CI/CD</td><td><span class="status-badge injustifiee">Injustifiée</span></td></tr>
                                <tr><td>28/09/2026</td><td>Prompt Engineering</td><td><span class="status-badge justifiee">Justifiée</span></td></tr>
                                <tr><td>25/09/2026</td><td>Dev Web Avancé</td><td><span class="status-badge injustifiee">Injustifiée</span></td></tr>
                                <tr><td>20/09/2026</td><td>UX Design</td><td><span class="status-badge attente">En attente</span></td></tr>
                                <tr><td>15/09/2026</td><td>Base de données</td><td><span class="status-badge injustifiee">Injustifiée</span></td></tr>
                            </tbody>
                        </table>
                    </div>
                </div>

                <div class="content-right">
                    <div class="section-card calendar-card" id="section-calendar">
                        <div class="calendar-header">
                            <h3>Octobre 2026</h3>
                            <div class="calendar-nav">
                                <button class="cal-nav-btn">&lsaquo;</button>
                                <button class="cal-nav-btn">&rsaquo;</button>
                            </div>
                        </div>
                        <div class="calendar-grid">
                            <div class="cal-day-header">lun.</div>
                            <div class="cal-day-header">mar.</div>
                            <div class="cal-day-header">mer.</div>
                            <div class="cal-day-header">jeu.</div>
                            <div class="cal-day-header">ven.</div>
                            <div class="cal-day-header">sam.</div>
                            <div class="cal-day">5</div>
                            <div class="cal-day today">6</div>
                            <div class="cal-day">7</div>
                            <div class="cal-day">8</div>
                            <div class="cal-day">9</div>
                            <div class="cal-day">10</div>
                            <div class="cal-day">12</div>
                            <div class="cal-day">13</div>
                            <div class="cal-day">14</div>
                            <div class="cal-day">15</div>
                            <div class="cal-day">16</div>
                            <div class="cal-day">17</div>
                            <div class="cal-day">19</div>
                            <div class="cal-day">20</div>
                            <div class="cal-day">21</div>
                            <div class="cal-day">22</div>
                            <div class="cal-day">23</div>
                            <div class="cal-day">24</div>
                        </div>
                        <div class="agenda-items">
                            <div class="agenda-block">
                                <div class="agenda-time">9H00 – 12H45</div>
                                <div class="agenda-event">
                                    <div class="event-title">Coder à l'ère de l'IA : Ingénierie Prompt & IA pour les développeurs</div>
                                    <div class="event-meta"><span class="event-tag">3A – DW</span></div>
                                    <div class="event-meta">avec Aloës marcellin</div>
                                    <div class="event-meta">&#128205; Salle 3</div>
                                </div>
                            </div>
                            <div class="agenda-block">
                                <div class="agenda-time">13H45 – 17H30</div>
                                <div class="agenda-event">
                                    <div class="event-title">Conteneurisation (Docker)</div>
                                    <div class="event-meta"><span class="event-tag">3A – DW</span></div>
                                    <div class="event-meta">avec Aloës marcellin</div>
                                    <div class="event-meta">&#128205; Salle 3</div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- Classement Général Widget (Exact match Image 1 & dashboard.html) -->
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

<div id="counter-display" class="counter-hud hidden">
    <div class="counter-inner">
        <span class="counter-label">SYSTÈME</span>
        <span class="counter-value" id="counter-value">999 999</span>
    </div>
</div>

<div id="keyboard-modal" class="modal-overlay hidden">
    <div class="modal-box" id="keyboard-modal-box">
        <div class="modal-header">
            <span class="modal-icon">&#128274;</span>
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
            <span class="modal-icon">&#127941;</span>
            <h2>Classement</h2>
        </div>
        <div id="leaderboard-content"></div>
        <button class="btn-primary" id="btn-close-leaderboard">Fermer</button>
    </div>
</div>

<div id="absence-overlay" class="absence-overlay hidden">
    <div class="absence-card">
        <div class="absence-icon">&#9888;</div>
        <h2>Absence signalée</h2>
        <p id="absence-message">Votre absence du <strong>06/10/2026</strong> en <strong>Prompt Engineering</strong> a été enregistrée.</p>
        <p class="absence-sub">Veuillez justifier votre absence dans les 48h.</p>
        <button class="btn-primary" id="btn-dismiss-absence">J'ai compris</button>
    </div>
</div>

<div id="ending-screen" class="ending-overlay hidden">
    <div class="ending-content" id="ending-content"></div>
</div>

<!-- HUD Faille Temporaire (Brèche Sombre et Rouge) -->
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

<!-- Modale Dérogation Clandestine (Document Confidentiel // Mini-Boutique de Compétences - Règle Melvin) -->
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

        <!-- Banque de Points Clandestins (Règle Melvin : 1 point tous les 100 clics) -->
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

<!-- Événement Visuel Palier 666 666 : Apparition de Satan & Entrailles des Enfers (Règle Melvin) -->
<div id="satan-event-overlay" class="satan-overlay hidden" style="display: none;" role="dialog" aria-modal="true" aria-labelledby="satan-title">
    <div class="satan-backdrop"></div>
    
    <!-- Fissure centrale & entrailles des enfers (Lave, magma et chaînes infernales) -->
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
        <!-- Halo et Pentagramme maudit rotatif -->
        <div class="satan-pentagram-glow">⛧</div>

        <!-- Avatar majestueux et terrifiant de Satan -->
        <div class="satan-avatar-wrap">
            <svg class="satan-svg" viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg">
                <!-- Ailes démoniaques déployées -->
                <path class="satan-wings" d="M100 90 C70 30, 20 40, 10 80 C0 120, 40 140, 90 120 Z M100 90 C130 30, 180 40, 190 80 C200 120, 160 140, 110 120 Z" fill="#450a0a" stroke="#dc2626" stroke-width="2.5"/>
                <path d="M25 75 Q60 90 90 110 M175 75 Q140 90 110 110" stroke="#ef4444" stroke-width="1.5" stroke-dasharray="3 3"/>
                
                <!-- Cornes majestueuses de Satan -->
                <path class="satan-horns" d="M72 82 C60 50, 42 32, 28 30 C32 46, 48 70, 68 88 Z" fill="#991b1b" stroke="#f87171" stroke-width="2"/>
                <path class="satan-horns" d="M128 82 C140 50, 158 32, 172 30 C168 46, 152 70, 132 88 Z" fill="#991b1b" stroke="#f87171" stroke-width="2"/>
                
                <!-- Tête démoniaque et buste -->
                <path class="satan-body" d="M78 140 C65 170, 50 195, 30 200 L170 200 C150 195, 135 170, 122 140 Z" fill="#2d0607" stroke="#b91c1c" stroke-width="2"/>
                <path class="satan-head" d="M100 68 C80 68, 68 84, 68 106 C68 128, 82 146, 100 146 C118 146, 132 128, 132 106 C132 84, 120 68, 100 68 Z" fill="#7f1d1d" stroke="#ef4444" stroke-width="2.5"/>
                <path d="M86 68 Q100 78 114 68" stroke="#fca5a5" stroke-width="2" fill="none"/>
                
                <!-- Yeux démoniaques embrasés -->
                <ellipse class="satan-eye left" cx="87" cy="100" rx="6.5" ry="4.5" fill="#fef08a" stroke="#dc2626" stroke-width="1.5"/>
                <ellipse class="satan-pupil left" cx="87" cy="100" rx="2" ry="4" fill="#7f1d1d"/>
                <ellipse class="satan-eye right" cx="113" cy="100" rx="6.5" ry="4.5" fill="#fef08a" stroke="#dc2626" stroke-width="1.5"/>
                <ellipse class="satan-pupil right" cx="113" cy="100" rx="2" ry="4" fill="#7f1d1d"/>
                
                <!-- Sourcils et traits d'expression maléfiques -->
                <path d="M78 93 Q87 97 95 95 M122 93 Q113 97 105 95" stroke="#1f0305" stroke-width="2.5" stroke-linecap="round"/>
                
                <!-- Rire machiavélique (Bouche ouverte et crocs démoniaques) -->
                <path class="satan-mouth" d="M85 118 Q100 138 115 118 Q100 124 85 118 Z" fill="#1c0406" stroke="#ef4444" stroke-width="2"/>
                <!-- Crocs acérés -->
                <polygon points="89,119 92,125 95,119" fill="#fff" />
                <polygon points="105,119 108,125 111,119" fill="#fff" />
                <polygon points="98,130 100,126 102,130" fill="#fff" />
            </svg>
        </div>

        <!-- Dialogue & Héraldique démoniaque -->
        <div class="satan-dialogue-card">
            <div class="satan-header-tag">
                <span class="rune">⛧</span>
                <span>AVÈNEMENT DU SEIGNEUR DES ABÎMES // PALIER 666 666</span>
                <span class="rune">⛧</span>
            </div>
            <h1 id="satan-title" class="satan-laugh-headline">« MOUAHAHAHAHAHA ! »</h1>
            <p class="satan-lore-speech">
                Les entrailles de l'enfer s'ouvrent sous vos pieds ! Vous avez osé consumer les clics sacrés jusqu'au chiffre de la Bête...
            </p>
            <div class="satan-sub-stat">
                <span>SEUIL DE LA GÉHENNE FRANCHI</span> &bull; <strong>666 666 CLICS RESTANTS</strong>
            </div>
            <button type="button" class="satan-banish-btn" id="btn-satan-dismiss" onclick="if (window.GameState && typeof window.GameState.dismissSatan === 'function') { window.GameState.dismissSatan(event); } else { const o = document.getElementById('satan-event-overlay'); if (o) { o.classList.add('hidden'); o.style.display = 'none'; document.body.classList.remove('satan-event-active'); } }" onpointerdown="event.stopPropagation();" title="Bannir Satan et refermer les entrailles des enfers">
                <span>🔥</span> LAISSER SATAN SE RETIRER DANS L'ABÎME
            </button>
        </div>
    </div>
</div>

<!-- Bannière Phénomène de Mi-Parcours (500 000 clics) -->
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

<!-- Énorme Message d'Erreur Catastrophique (Avant le dernier clic // 1 clic restant) -->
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
                    Il ne reste plus qu'un <strong>tout dernier clic</strong> avant l'anéantissement total et irréversible de l'intranet.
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
                <span>🔥</span> OUI, DÉTRUIRE LE SYSTÈME (DERNIER CLIC)
            </button>
        </div>
        <div class="catastrophic-hazard-tape bottom">
            <span>⚠️ AUCUNE ANNULATION POSSIBLE : CE CLIC ACTIVERAPROMPTEMENT L'EFFONDREMENT ⚠️</span>
        </div>
    </div>
</div>

<div id="toast-container"></div>

<script>
    const CSRF_TOKEN = <?= json_encode($csrfToken) ?>;
    const USERNAME   = <?= json_encode($username) ?>;
    const USER_ROLE  = <?= json_encode($userRole) ?>;
    const IS_ADMIN   = <?= json_encode($isAdmin) ?>;
</script>
<script src="/decliqueur/assets/js/api.js"></script>
<script src="/decliqueur/assets/js/users.js"></script>
<script src="/decliqueur/assets/js/leaderboard.js" defer></script>
<script src="/decliqueur/assets/js/glitch.js" defer></script>
<script src="/decliqueur/assets/js/game.js" defer></script>
</body>
</html>
