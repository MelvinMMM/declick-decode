# 🎓 .decodex (Décliqueur) — Application Web Subversive

> **Projet Fil Rouge · 3A DW : Coder à l'ère de l'IA**  
> **Auteurs :** Flavie Sallé--Maixent et Melvin Mateta  
> **Livrable académique officiel :** Application complète, dossier de conception, journal de bord et revue critique.

---

## 🌟 Présentation du Projet

**.decodex (Décliqueur)** est une application web interactive conçue sous la couverture rigoureuse de l'intranet scolaire de l'école .Decode.  
À la première ouverture, l'interface imite fidèlement un portail étudiant classique (statistiques d'absences, notes, calendrier, rendus de devoirs). Dès que l'utilisateur clique, l'intranet révèle sa véritable nature : un **clicker inversé narratif** descendant de **999 999** clics jusqu'à **0**, corrompant progressivement l'interface en 4 phases visuelles, sonores et structurelles.

### 🎮 Mécaniques Clés
- **Clicker Inversé (999 999 ➔ 0) :** Décompte par clics souris, pavé tactile ou barre d'espace avec cooldown matériel anti-spam (40 ms).
- **Corruption Progressive en 4 Phases :** Tremblements typographiques (P1), disparition de cartes (P2), effondrement de la grille CSS (P3), inversion totale et ambiance sombre & rouge (P4).
- **5 Mini-Jeux Arcade & Puzzle Procéduraux :**
  1. *Évasion du Kernel* (Platformer 2D rétro style MIO, lasers mouvants, plateformes fragiles)
  2. *Labyrinthe du Pare-feu* (Générateur DFS Recursive Backtracker haute densité 21x21 à 29x29 avec traqueurs sentinelles et fil d'Ariane)
  3. *Faux CAPTCHA Corrompu* (Détection d'humanité glitchée avec permutations dynamiques)
  4. *Mémoire du Kernel* (Simon audio procédural Web Audio API pur sans fichier externe)
  5. *Démineur Express* (Grille cybernétique avec chronomètre d'urgence)
- **3 Niveaux de Difficulté Automatiques :** Facile (999k - 700k), Moyen (699k - 400k), Difficile (< 400k).
- **Système de Points Clandestins & Pouvoirs :** Mini-boutique clandestine via *« Mes documents »* (dérogations de présence, failles sombres & rouges x5, purge de logs).
- **Calendrier Intranet Interactif (Semaine 49) :** Emploi du temps réel du 30 novembre au 5 décembre 2026 (`js/sidebar.js`), interactif uniquement au clic sur les jours de la semaine.
- **Portail d'Administration des Joueurs :** Page de supervision anglophone dédiée (`users.html`) et console admin (`admin.html`), accessibles uniquement après saisie du mot de passe administrateur unique sur `adminconnexion.html` (verrouillage serveur `admin_gate.php` + `.htaccess`). Les scores administrateurs sont exclus du classement général, et le bouton de réinitialisation BDD purge la table `scores` avec validation CSRF.
- **Double Fin Scénarisée :** Fin Catastrophique Ultime (au clic 0) et Fin Zen Contemplative (< 10 clics avec contemplation).

---

## 📑 Dossier des Livrables Officiels (Section 6 du CDC)

Conformément au cahier des charges de l'évaluation, l'ensemble des pièces documentaires obligatoires est centralisé dans le dossier [MD/](file:///c:/Users/melvi/Documents/DECODE3eme/Ingénierie_Prompt_IA/Project_IA/MD/) :

| Livrable | Fichier | Description & Contenu |
| :--- | :--- | :--- |
| **Dossier de Conception** | [MD/SPEC.md](file:///c:/Users/melvi/Documents/DECODE3eme/Ingénierie_Prompt_IA/Project_IA/MD/SPEC.md) | Spécification finale, Version Minimale Livrable (VML), périmètre exclu, comparaison avec la note manuscrite Séance 1 et MCD/MLD. |
| **Journal de Prompts** | [MD/Journal.md](file:///c:/Users/melvi/Documents/DECODE3eme/Ingénierie_Prompt_IA/Project_IA/MD/Journal.md) | Traçabilité des 23 prompts significatifs, analyse critique des échecs, arbitrages humains et recueil des 5 prompts réutilisables paramétrés. |
| **Revue Critique de Code** | [MD/REVUE_CRITIQUE.md](file:///c:/Users/melvi/Documents/DECODE3eme/Ingénierie_Prompt_IA/Project_IA/MD/REVUE_CRITIQUE.md) | Auto-évaluation honnête sur la checklist CDC, matrice de risques hiérarchisée et justification ligne par ligne. |
| **Cahier de Recette & Tests** | [MD/TESTS.md](file:///c:/Users/melvi/Documents/DECODE3eme/Ingénierie_Prompt_IA/Project_IA/MD/TESTS.md) | Les 10 cas de vérification fondamentaux écrits avant le code et protocole d'automatisation. |
| **Contexte Projet IA** | [AGENTS.md](file:///c:/Users/melvi/Documents/DECODE3eme/Ingénierie_Prompt_IA/Project_IA/AGENTS.md) | Directives d'architecture, règles strictes et conventions d'ingénierie prompt (à la racine). |
| **Guide d'Installation** | [MD/SETUP.md](file:///c:/Users/melvi/Documents/DECODE3eme/Ingénierie_Prompt_IA/Project_IA/MD/SETUP.md) | Procédure d'installation pas-à-pas et configuration Firebase. |
| **Roadmap Release V1** | [MD/ROADMAP_V1.md](file:///c:/Users/melvi/Documents/DECODE3eme/Ingénierie_Prompt_IA/Project_IA/MD/ROADMAP_V1.md) | Feuille de route des évolutions de production (nettoyage démo, mot de passe unique admin, verrouillage URL, calendrier). |
| **Prompt Initial** | [MD/PROMPT_INITIAL.md](file:///c:/Users/melvi/Documents/DECODE3eme/Ingénierie_Prompt_IA/Project_IA/MD/PROMPT_INITIAL.md) | Archive historique du prompt initial rédigé au lancement du projet. |

---

## 🚀 Démarrage Rapide (En une seule commande)

### Option A · Environnement Conteneurisé Complet (Docker Compose)

L'application démarre sur n'importe quelle machine vierge équipée de Docker Desktop :

```bash
docker compose up --build
```

- **Accès à l'application :** `http://localhost:8080/` (ou `http://localhost:8080/index.php`)
- **Connexion Administrateur :** `http://localhost:8080/adminconnexion.html`
- **Portail de gestion des utilisateurs :** `http://localhost:8080/users.html` *(redirige vers `adminconnexion.html` sans session admin)*
- **Panneau Super-Admin :** `http://localhost:8080/admin.html` *(redirige vers `adminconnexion.html` sans session admin)*
- **Volume persistant :** Les données des comptes, sessions et classements sont conservées dans le volume Docker `postgres_data`.

Pour arrêter le serveur : `docker compose down`.

### Option B · Déploiement Cloud (Railway.app)

Le dépôt inclut une configuration prête pour **Railway.app** (`Dockerfile`, `docker-entrypoint.sh`, `railway.toml`) :
- Écoute dynamique sur la variable d'environnement `$PORT` fournie par Railway.
- Connexion automatique à PostgreSQL via `DATABASE_URL` (avec auto-initialisation du schéma [sql/init.sql](file:///c:/Users/melvi/Documents/DECODE3eme/Ingénierie_Prompt_IA/Project_IA/sql/init.sql) au démarrage si la table `users` n'existe pas encore dans [config/database.php](file:///c:/Users/melvi/Documents/DECODE3eme/Ingénierie_Prompt_IA/Project_IA/config/database.php)).
- Ajouter le domaine généré (`.up.railway.app`) dans **Firebase Console > Authentication > Paramètres > Domaines autorisés**.

### Option C · Serveur PHP Local + PostgreSQL

Pour exécuter localement sans Docker, servez la racine avec Apache/PHP 8.2 (`.htaccess` actif) ou configurez une base PostgreSQL locale via `.env` / `DATABASE_URL` et accédez à `index.php` (les pages protégées redirigent automatiquement vers `index.php` sans session PHP valide).

---

## 🧪 Suite de Tests Automatisés (44 + 8 Validés)

Pour prouver la robustesse du système au-delà du clic au hasard (Section 6.1 du CDC), l'application intègre deux suites de validation automatisées couvrant la logique métier et la sécurité :

```bash
node tests/test_game_mechanics.js
node tests/test_security_audit.js
```

**Résultats :** `44/44 tests mécaniques` et `8/8 tests sécurité & RGPD` validés avec succès (100 %) :
- Algorithmes de tri et de score composite du classement
- Cooldown matériel anti-bot (40 ms) et tampon de batching
- Isolement strict du pas de clic (Étudiants = 1 clic, Admin isolé)
- Génération procédurale DFS du labyrinthe et solvabilité mathématique BFS
- Synthèse sonore procédurale Web Audio API (GlitchAudio)
- CRUD complet des utilisateurs et persistance PostgreSQL / localStorage
- Verrouillage serveur de toutes les vues protégées : `admin_gate.php` pour `admin.html`/`users.html`, `requireAuth()` sur `game.php` et `auth_gate.php` + `.htaccess` pour `dashboard.html`, `settings.html`, `achievements.html` ; bcrypt `password_verify()`, CSRF, XSS et anti-brute-force
- Sanctuarisation permanente de la lisibilité et protection z-index (1 000 100)

---

## 🛡️ Sécurité & Bonnes Pratiques

- **Zéro accès anonyme par URL :** Aucune page applicative (`game.php`, `dashboard.html`, `settings.html`, `achievements.html`, `admin.html`, `users.html`) n'est servie sans session PHP authentifiée (redirection HTTP 302 immédiate vers `index.php` ou `adminconnexion.html`) et suppression des repli `localStorage` côté `js/auth.js`.
- **Requêtes préparées PDO :** Zéro injection SQL possible sur les endpoints PHP (`api/`).
- **Échappement XSS systématique :** Filtrage `htmlspecialchars()` côté backend et usage exclusif de `textContent` pour l'injection des données joueurs.
- **Protection CSRF & Sessions Sécurisées :** Validation de jetons de session sur toutes les requêtes mutantes (y compris `reset_leaderboard.php` depuis `admin.html`).
- **Exclusion des scores administrateurs :** Les comptes `admin` sont exclus de `save_score.php` et filtrés en SQL (`WHERE u.role <> 'admin'`) dans `get_leaderboard.php`.
- **Zéro Secret en Dur :** Gestion des configurations sensibles via variables d'environnement (`.env` / Railway Variables).
- **Code Propre :** Zéro commentaire de code résiduel, zéro TODO, zéro bouton mort, et extraction de 100 % des couleurs CSS en variables `:root` préfixées.

---

## 🛠️ Stack Technique

- **Frontend :** HTML5 Sémantique, CSS3 (Variables dynamiques, Animations GPU, Scanlines CRT), Vanilla JavaScript ES6+ (Architecture événementielle modulaire).
- **Moteur Audio :** Synthétiseur procédural Web Audio API pur sans fichier audio externe.
- **Backend :** PHP 8.2 Apache (Endpoints JSON normalisés).
- **Base de Données :** PostgreSQL 16 (Tables `users`, `game_progress`, `scores`).
- **Authentification :** Hybride Firebase Auth (Google Sign-In `@ecole-decode.fr`) et console admin protégée par mot de passe unique haché (bcrypt `password_verify()` + `admin_gate.php`).
- **Conteneurisation :** Docker & Docker Compose multi-services.

---

## 🗂️ Architecture Principale

```text
Project_IA/
├── index.php             # Authentification étudiante Google Sign-In (@ecole-decode.fr)
├── adminconnexion.html   # Connexion administrateur par mot de passe unique
├── admin_gate.php        # Garde-barrière PHP serveur protégeant admin.html et users.html
├── auth_gate.php         # Garde-barrière PHP serveur protégeant dashboard.html, settings.html et achievements.html
├── .htaccess             # Réécriture Apache vers admin_gate.php / auth_gate.php et en-têtes de sécurité
├── game.php              # Plateau de jeu / Dashboard authentifié (protégé par requireAuth())
├── dashboard.html        # Interface principale et calendrier Semaine 49 (protégée par auth_gate.php)
├── admin.html            # Console Super-Admin (protégée par admin_gate.php)
├── users.html            # Gestion utilisateurs anglophone (protégée par admin_gate.php)
├── achievements.html     # Galerie des trophées (protégée par auth_gate.php)
├── settings.html         # Paramètres audio, accessibilité et thème (protégée par auth_gate.php)
├── Dockerfile            # Image PHP 8.2 Apache pour Docker / Railway.app
├── docker-entrypoint.sh  # Configuration dynamique du port d'écoute Apache ($PORT)
├── railway.toml          # Manifeste de déploiement Railway.app
├── api/                  # Endpoints JSON PHP (session, admin_login, users, progress, scores, reset_leaderboard)
├── config/               # Connexion PDO PostgreSQL (DATABASE_URL + auto-init) et session / CSRF
├── js/                   # Moteur de jeu, Glitch Engine, Web Audio API, 5 mini-jeux, calendrier
├── css/                  # Thèmes clair/sombre, animations et variables CSS :root préfixées
├── sql/                  # Schéma relationnel PostgreSQL (init.sql)
├── MD/                   # Dossier des livrables Markdown (SPEC, Journal, REVUE_CRITIQUE, TESTS, ROADMAP_V1, SETUP)
└── tests/                # Suites automatisées (44 tests mécaniques + 8 audits sécurité/RGPD)
```
