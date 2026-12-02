# AGENTS.md — Contexte Projet .decodex (Décliqueur)

Application web interactive sous couverture d'intranet scolaire (.Decode), conçue et développée en binôme avec assistance IA.
Le jeu dissimule un clicker inversé descendant de 999 999 à 0 clic, corrompant progressivement l'interface en 4 phases.

## 🛠️ Stack & Architecture
- **Serveur & API** : PHP 8.2 Apache (`index.php`, `game.php`, `auth_gate.php`, `admin_gate.php`, `includes/sidebar.php`, endpoints JSON stricts dans `api/`).
- **Base de données** : PostgreSQL 16 (`sql/init.sql`, `DATABASE_URL` / auto-init dans `config/database.php`, tables `users`, `game_progress`, `scores`, `csrf_tokens`, persistance via volume Docker ou Railway).
- **Frontend** : HTML5 sémantique, CSS3 avec 100 % des couleurs en variables `:root` préfixées (`css/`), Vanilla JavaScript ES6+.
- **Audio & Moteur** : Synthétiseur procédural Web Audio API sans dépendance externe (`js/glitch.js`).
- **Authentification** : Hybride Firebase Auth (Google Sign-In `@ecole-decode.fr`) et portail admin protégé (`adminconnexion.html`, `admin_gate.php`, `auth_gate.php`, `.htaccess`, `password_verify`, CSRF).

## 🔒 Règles & Conventions Critiques
1. **Validation serveur obligatoire** : Toute écriture en base (clics, scores, auth) et tout accès aux vues protégées (`game.php` via `requireAuth()`, `settings.html`/`achievements.html` via `auth_gate.php`, `admin.html`/`users.html` via `admin_gate.php`) passent par PHP + `PDO` / requêtes préparées, sans contournement `localStorage`.
2. **Exclusion & reset classement** : Les scores `admin` sont exclus côté serveur et client (`save_score.php`, `get_leaderboard.php`, `js/game.js`, `js/leaderboard.js`), et la purge DB depuis `admin.html` transmet le token CSRF à `reset_leaderboard.php`.
3. **Sanctuarisation de lisibilité** : Le compteur de clics et les contrôles critiques restent cliquables et protégés des corruptions visuelles.
4. **Conteneurisation & Cloud** : L'environnement local se lance avec `docker compose up --build` (port 8080) et se déploie sur Railway.app (`Dockerfile`, `docker-entrypoint.sh`, `railway.toml`).
5. **Intégrité des tests** : Les 44 cas mécaniques (`tests/test_game_mechanics.js`) et les 8 audits sécurité/RGPD (`tests/test_security_audit.js`) doivent passer à 100 % à chaque commit.

