<?php
require_once __DIR__ . '/config/session.php';
require_once __DIR__ . '/config/database.php';
requireAuth();
$csrfToken = generateCsrfToken();
$username = htmlspecialchars($_SESSION['username'], ENT_QUOTES, 'UTF-8');
?>
<!DOCTYPE html>
<html lang="fr" id="html-root">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Decodex · Dashboard</title>
    <link rel="stylesheet" href="/assets/css/dashboard.css">
    <link rel="stylesheet" href="/assets/css/game.css">
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet">
</head>
<body id="game-body">

<div class="app-layout" id="app-layout">

    <aside class="sidebar" id="sidebar">
        <div class="sidebar-brand">
            <div class="brand-logo"><img src="/assets/img/Decodelogo.svg" alt=".decodex" style="height: 26px; max-width: 130px; display: block;"></div>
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
            <div class="sidebar-watermark" style="position: absolute; bottom: -15px; left: -20px; width: 220px; pointer-events: none; opacity: 0.8;"><img src="/assets/img/logo.svg" alt="" style="width: 100%; height: auto; display: block;"></div>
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
                <button class="icon-btn" id="btn-settings">&#9881;</button>
                <button class="icon-btn" id="btn-notifs">&#128276;<span class="notif-badge">3</span></button>
                <div class="user-menu" id="user-menu">
                    <div class="user-avatar" id="user-avatar"><?= strtoupper(substr($username, 0, 1)) ?></div>
                    <div class="user-info">
                        <span class="user-name" id="user-name-display"><?= $username ?></span>
                        <span class="user-role">Étudiant</span>
                    </div>
                    <div class="user-dropdown" id="user-dropdown">
                        <button class="dropdown-item" id="btn-leaderboard">&#127941; Classement</button>
                        <button class="dropdown-item" id="btn-logout">&#128682; Se déconnecter</button>
                    </div>
                </div>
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

<div id="toast-container"></div>

<script>
    const CSRF_TOKEN = <?= json_encode($csrfToken) ?>;
    const USERNAME   = <?= json_encode($username) ?>;
</script>
<script src="/assets/js/game.js" defer></script>
<script src="/assets/js/glitch.js" defer></script>
<script src="/assets/js/leaderboard.js" defer></script>
</body>
</html>
