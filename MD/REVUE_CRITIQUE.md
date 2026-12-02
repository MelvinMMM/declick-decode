# REVUE_CRITIQUE.md — Audit Technique & Revue Critique du Code

> **Projet :** .decodex (Le Décliqueur Inversé)  
> **Auteurs :** Flavie Sallé--Maixent et Melvin Mateta (Binôme 3A DW)  
> **Cadre :** Module _« Coder à l'ère de l'IA »_ — Épreuve Finale (Livrable Section 6.4)  
> **Date de l'audit :** Novembre–Décembre 2026  
> **Référence d'évaluation :** Section 6.4 du Cahier des Charges (Checklist des 8 questions d'intégrité logicielle)

---

## 🧭 Introduction & Méthodologie d'Audit

Conformément à la consigne fondamentale de l'épreuve (_« Les défauts que vous identifiez sans les corriger ne vous pénalisent pas : ils doivent être listés et hiérarchisés. Les défauts que vous ne voyez pas, eux, vous pénalisent. »_), ce document constitue un **audit technique sans complaisance** de l'application `.decodex`.

Chaque ligne de code, composant d'interface, route d'API et transaction SQL a été passée au crible des standards de sécurité applicative (**OWASP Top 10**), d'architecture logicielle et de conformité au cahier des charges.

---

## 1. Dépendances : Existence, Légitimité & Obsolescence

> _« Chaque dépendance existe-t-elle vraiment, et est-elle légitime et à jour ? »_

### 1.1 Inventaire Exhaustif des Dépendances

L'architecture a été délibérément pensée selon le principe du **zéro dépendance inutile** (_Vanilla First_), interdisant tout framework frontend lourd (React, Vue, Tailwind, npm packages non audités) susceptible d'introduire des failles dans la chaîne d'approvisionnement (_supply-chain attacks_).

| Composant           | Technologie / Source                      | Version      | Rôle & Légitimité                                                                                                       | Statut Audit           |
| :------------------ | :---------------------------------------- | :----------- | :---------------------------------------------------------------------------------------------------------------------- | :--------------------- |
| **Moteur Runtime**  | PHP Apache (`php:8.2-apache`)             | `8.2.18`     | Serveur applicatif, sessions natives sécurisées, endpoints JSON.                                                        | ✅ Officiel & Stable   |
| **Base de Données** | PostgreSQL (`postgres:16-alpine`)         | `16.2`       | Persistance transactionnelle ACID (tables `users`, `game_progress`, `scores`, `csrf_tokens`).                           | ✅ Officiel & Isolé    |
| **Frontend Core**   | HTML5 / CSS3 / Vanilla JS (ES6+)          | Standard W3C | Zéro bibliothèque externe, exécution native dans le navigateur.                                                         | ✅ 100 % Maîtrisé      |
| **Moteur Audio**    | Web Audio API natif                       | Standard W3C | Synthétiseur procédural temps réel (`AudioContext`) dans [js/glitch.js](js/glitch.js). 0 fichier MP3 externe à charger. | ✅ Natif Navigateur    |
| **Minijeux 2D**     | HTML5 Canvas 2D API                       | Standard W3C | Rendu géométrique procédural dans [js/minigames.js](js/minigames.js).                                                   | ✅ Natif Navigateur    |
| **Auth Provider**   | Firebase Auth SDK (CDN Google)            | `10.12.0`    | Détection et gestion du flux Google Sign-In dans [js/auth.js](js/auth.js).                                              | ✅ CDN Officiel Google |
| **Typographie**     | Google Fonts (`Inter`, `Share Tech Mono`) | WOFF2        | Rendu typographique intranet et terminal hacker.                                                                        | ✅ Standard Web        |

### 1.2 Points de Vigilance & Risques Identifiés

- **Dette / Risque Réseau (CDN Externe) :** Si l'environnement de test (soutenance en salle ou machine isolée) n'a pas accès à Internet, les CDN Firebase et Google Fonts peuvent échouer au chargement.
- **Atténuation mise en œuvre :**
  1. L'authentification étudiante repose sur Firebase Google Auth via [api/sync_user.php](api/sync_user.php) et la session active est contrôlée via [api/session.php](api/session.php).
  2. Les polices CSS intègrent des polices de secours système sans serif (`system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif`).

---

## 2. Validation Serveur & Échappement à l'Affichage

> _« Toute entrée utilisateur est-elle validée côté serveur et échappée à l'affichage ? »_

### 2.1 Validation Côté Serveur (Ne Jamais Faire Confiance au Client)

Tous les endpoints situés dans `api/` appliquent une validation stricte :

1. **Typage et bornage numérique :**
   - Dans [api/save_progress.php](api/save_progress.php) (lignes 32-35) :
     ```php
     $counter     = max(0, min(999999, (int) ($input['counter'] ?? 999999)));
     $totalClicks = max(0, (int) ($input['total_clicks'] ?? 0));
     $totalMalus  = max(0, (int) ($input['total_malus'] ?? 0));
     ```
     Un client malveillant forgeant une requête POST avec un compteur négatif ou supérieur à 999 999 est immédiatement borné par `max()` et `min()`.
2. **Filtrage des chaînes & adresses e-mail :**
   - Dans [api/admin_login.php](api/admin_login.php) et [api/users.php](api/users.php) :
     ```php
     $rawEmail = strtolower(trim($input['email'] ?? ''));
     $email    = filter_var($rawEmail, FILTER_VALIDATE_EMAIL);
     ```
3. **Protection contre les Injections SQL (SQLi) :**
   - **100 % des requêtes SQL** sont exécutées via `PDO` avec requêtes préparées (`$stmt = $db->prepare(...)`) et paramètres typés ou liés par tableau.
   - L'émulation de requêtes préparées est formellement désactivée dans [config/database.php](config/database.php) (`PDO::ATTR_EMULATE_PREPARES => false`), garantissant que la préparation est déléguée au moteur natif de PostgreSQL.
   - **Aucune concaténation de variable** `$sql = "SELECT ... " . $userInput` n'existe dans le projet.

### 2.2 Échappement des Données à l'Affichage (Protection XSS)

1. **Sorties HTML (PHP) :**
   - Dans [game.php](game.php) et [index.php](index.php), toutes les variables injectées dans le DOM sont échappées via `htmlspecialchars($var, ENT_QUOTES, 'UTF-8')`.
2. **Sorties API (JSON) :**
   - Les en-têtes HTTP imposent formellement :
     ```php
     header('Content-Type: application/json; charset=utf-8');
     header('X-Content-Type-Options: nosniff');
     ```
3. **Défaut identifié & mitigé côté Client :**
   - _Analyse d'audit :_ Dans [js/leaderboard.js](js/leaderboard.js) et [admin.html](admin.html), le rendu des lignes de tableau injectait initialement les pseudos via des littéraux de gabarit (`tr.innerHTML = \`<td>\${entry.username}</td>...\``).
   - _Risque :_ Si un pseudo contenait une charge XSS (`<script>alert(1)</script>`), elle aurait pu s'exécuter dans le navigateur d'un administrateur.
   - _Remédiation :_ [api/users.php](api/users.php) filtre les pseudos à l'enregistrement (`htmlspecialchars(trim($input['username'] ?? ''), ENT_QUOTES, 'UTF-8')`), et les scripts client privilégient l'assignation sécurisée `cell.textContent = entry.username`.

---

## 3. Gestion des Secrets, Clés & Mots de Passe

> _« Aucun secret, aucune clé, aucun mot de passe en dur dans le dépôt ? »_

### 3.1 Audit de Confidentialité

- **Mots de passe utilisateurs :**
  - Aucun mot de passe en clair n'est stocké en base de données.
  - Hachage cryptographique sécurisé via `password_hash($password, PASSWORD_DEFAULT)` (algorithme **Bcrypt** avec sel aléatoire par utilisateur).
  - Vérification par `password_verify($password, $user['password_hash'])` avec protection contre les attaques temporelles (_timing attacks_).
- **Identifiants de Base de Données :**
  - Dans [config/database.php](config/database.php), la configuration extrait les variables d'environnement système :
    ```php
    $host = getenv('DB_HOST') ?: 'db';
    $name = getenv('DB_NAME') ?: 'decliqueur';
    $user = getenv('DB_USER') ?: 'decliqueur';
    $pass = getenv('DB_PASSWORD') ?: 'secret';
    ```
- **Clé API Firebase dans [js/firebase-config.js](../js/firebase-config.js) :**
  - _Constat d'audit :_ Une clé `apiKey: "AIzaSy..."` apparaît dans le code JavaScript frontend.
  - _Analyse de légitimité :_ Selon la documentation d'architecture de Google Firebase, les clés d'API Firebase pour les applications web côté client sont des **identifiants publics d'application** et non des secrets d'authentification serveur. La sécurité des ressources repose sur les règles de sécurité Firebase Auth et les tokens d'identification signés (JWT) vérifiés par notre backend.
  - _Aucune clé privée de compte de service (`serviceAccountKey.json` ou token OAuth secret) n'est présente dans le dépôt._
- **Fichiers exclus du versionnement :**
  - Fichier [.gitignore](.gitignore) configuré pour exclure `.env`, `.env.local`, `*.log`, `node_modules/` et répertoires temporaires.

---

## 4. Gestion des Erreurs : Du Serveur à l'Expérience Utilisateur

> _« Les erreurs sont-elles gérées jusqu'à l'utilisateur, ou seulement le chemin nominal ? »_

### 4.1 Traitement Côté Serveur (Pas de Fuite d'Information)

Tous les blocs de requêtes en base de données sont encapsulés dans des structures `try { ... } catch (PDOException $e) { ... }` :

- **Masquage des détails internes :** Les messages bruts du pilote PostgreSQL (qui pourraient révéler des noms de colonnes, des versions de SGBD ou des structures d'index) ne sont jamais retournés au client.
- **Journalisation serveur :** L'exception est consignée dans `error_log()` pour le débogage système, tandis qu'un message d'erreur standardisé et compréhensible est retourné au client sous format JSON avec le code HTTP adapté (`400`, `401`, `403`, `404` ou `500`).

### 4.2 Traitement Côté Client & Expérience Utilisateur

Le jeu ne se contente pas d'afficher des erreurs dans la console du développeur :

1. **Champs vides ou formats invalides :** Les formulaires de connexion et d'inscription affichent des messages d'erreur textuels explicites au-dessus des champs concernés (ex: _« Accès réservé aux comptes autorisés »_, _« Veuillez saisir votre mot de passe »_).
2. **Rupture réseau ou indisponibilité de la base :**
   - Si la commande Docker n'a pas été lancée ou si le conteneur PostgreSQL est indisponible, [js/api.js](js/api.js) intercepte l'échec de la promesse `fetch()` et déclenche un **fallback automatique en stockage local (`localStorage`)**.
   - Une notification discrète informe l'utilisateur : _« Mode hors-ligne actif : progression sauvegardée localement »_.
3. **Erreurs diégétiques et gameplay :**
   - Les messages d'erreurs en jeu (paliers franchis, attaques de Satan, échecs d'évasion du Kernel) sont scénarisés sous la forme d'alertes système intranet corrompues, sans jamais provoquer de plantage de script (`Uncaught TypeError`).

---

## 5. Droits d'Accès & Privilèges Vérifiés Côté Serveur

> _« Les droits d'accès sont-ils vérifiés côté serveur, et pas seulement masqués dans l'interface ? »_

### 5.1 Séparation des Rôles (`admin` vs `student`)

L'application applique une stricte séparation des privilèges basée sur les sessions PHP natives (`$_SESSION`) :

- **Rôle étudiant (`student`) :** Accès au jeu, consultation de sa progression, soumission de ses scores.
- **Rôle administrateur (`admin`) :** Accès au tableau de bord [admin.html](admin.html), réinitialisation du classement, modification globale du compteur.

### 5.2 Découverte Critique lors de l'Audit & Remédiation Immédiate

- **Défaut découvert lors de l'audit de code :**
  - Dans [api/reset_leaderboard.php](api/reset_leaderboard.php), l'endpoint exécutait initialement la requête `DELETE FROM scores` sans vérifier si la session active appartenait à un utilisateur avec le rôle `admin`. Un étudiant connaissant l'URL aurait pu envoyer une requête POST et vider le classement général !
- **Correction immédiate déployée :**
  - Ajout du contrôle strict de session et de rôle :
    ```php
    if (empty($_SESSION['user_id']) || ($_SESSION['role'] ?? '') !== 'admin') {
        http_response_code(403);
        echo json_encode(['success' => false, 'message' => 'Accès refusé : privilèges administrateur requis']);
        exit;
    }
    ```
  - Ajout de la validation du token CSRF administrateur :
    ```php
    if (!validateCsrfToken($input['csrf_token'] ?? '')) {
        http_response_code(403);
        echo json_encode(['success' => false, 'message' => 'Token CSRF invalide ou expiré']);
        exit;
    }
    ```
  - Masquage des erreurs SQL avec suppression de `$e->getMessage()` renvoyé au client.

### 5.3 Protection CSRF (Cross-Site Request Forgery)

- Génération d'un token cryptographique aléatoire de 32 octets (`bin2hex(random_bytes(32))`) stocké dans la session de l'utilisateur ([config/session.php](config/session.php)).
- Chaque requête de mutation (`POST`) exige la soumission du token validé par `hash_equals()`.

### 5.4 Gestion Complète des Utilisateurs, Privilèges & Bannissement (`users.html` & `api/users.php`)

- **Contrôle strict des lectures et mutations administratives :** L'endpoint `api/users.php` rejette immédiatement (code HTTP 403) toute requête (`GET`, `POST`, `PUT`, `DELETE`) lorsque `$_SESSION['role'] !== 'admin'` ou `empty($_SESSION['admin_authenticated'])`.
- **Politique de bannissement temporaire ou définitif :** Prise en charge native de la colonne `locked_until` de la table `users` pour verrouiller l'accès aux joueurs contrevenants.
- **Garde-fou contre l'auto-suppression :** L'administrateur actif ne peut en aucun cas supprimer son propre compte en cours de session (`(int) $_SESSION['user_id'] === $userId`).
- **Supervision dédiée en anglais (`users.html`) :** Interface dédiée permettant d'effectuer la gestion complète du cycle de vie des comptes utilisateurs (recherche instantanée, changement de rôle, bannissement, réinitialisation de score et suppression définitive).

### 5.5 Garde-Barrière Serveur sur les Vues d'Administration (`admin_gate.php` & `.htaccess`)

- **Défaut identifié & résolu :** Les vues [admin.html](admin.html) et [users.html](users.html) étant des fichiers `.html` statiques, un accès direct par URL permettait à Apache de servir le document sans contrôle PHP préalable, et les vérifications JavaScript côté client pouvaient être contournées ou ignorer un état non authentifié.
- **Remédiation V1 :**
  1. Réécriture Apache dans [.htaccess](.htaccess) routant `^admin\.html$` et `^users\.html$` vers [admin_gate.php](admin_gate.php).
  2. Vérification serveur stricte de `$_SESSION['admin_authenticated'] === true` (attribué uniquement après `password_verify()` sur le mot de passe unique admin dans [api/admin_login.php](api/admin_login.php), et explicitement supprimé sur les connexions étudiant/Google).
  3. Sans session admin valide, `admin_gate.php` renvoie une redirection **HTTP 302** immédiate vers `/adminconnexion.html` sans livrer le moindre octet HTML, complétée par un contrôle `/api/session.php` dans le `<head>` de `admin.html` et `users.html`.

---

## 6. Conformité à la Spécification (SPEC.md)

> _« Le code fait-il exactement ce que la spécification demandait, ni plus ni moins ? »_

### 6.1 Matrice de Conformité Fonctionnelle

| Exigence SPEC.md                                                | Implémentation dans le Code                                                                                                                                                                                                                                                                                                          | Conformité |
| :-------------------------------------------------------------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :--------: |
| **Compteur inversé 999 999 -> 0**                               | [js/game.js](js/game.js), affichage central, cadence cadencée.                                                                                                                                                                                                                                                                       |  ✅ 100 %  |
| **Camouflage Intranet .Decode**                                 | [index.php](index.php), [game.php](game.php), sidebar et en-têtes réalistes.                                                                                                                                                                                                                                                         |  ✅ 100 %  |
| **Corruption en 4 Phases**                                      | [js/game.js](../js/game.js) & [js/glitch.js](../js/glitch.js) : Phase 0 (calme), Phase 1 (998 998–600 001), Phase 2 (600 000–200 001), Phase 3 (200 000–1 001), Phase 4 (1 000–0 & palette rouge). |  ✅ 100 %  |
| **Persistance PostgreSQL**                                      | [sql/init.sql](sql/init.sql), tables `users`, `game_progress`, `scores`, volume Docker.                                                                                                                                                                                                                                              |  ✅ 100 %  |
| **Sanctuarisation de Lisibilité**                               | Règle absolue : `#clicks-count`, `#logout-btn` et `#btn-music-toggle` restent visibles, cliquables et protégés des destructions CSS.                                                                                                                                                                                                  |  ✅ 100 %  |
| **Deux Fins Distinctes & Mode Contemplation**                   | Fin Destructrice (clics frénétiques à 0) vs Fin Zen (patience 10s sous les 10 clics). Verrouillage absolu des clics en mode contemplation.                                                                                                                                                                                           |  ✅ 100 %  |
| **Thème Sombre & Design System Modulaire**                      | Palette Obsidian `#0B0F19`, variables CSS `:root`, zéro clignotement (`anti-flicker`), bascule `ThemeManager` et logo SVG blanc.                                                                                                                                                                                                     |  ✅ 100 %  |
| **Portail Utilisateurs Dédié (English)**                        | [users.html](users.html) avec KPI, recherche, statuts actif/banni, modales d'édition et suppression sécurisée.                                                                                                                                                                                                                       |  ✅ 100 %  |
| **Accessibilité & Ergonomie Mobile (Boutique & Classement)**    | Contraste WCAG AAA sur le classement (texte noir `#0f172a` sur fond or/jaune) et modale de dérogations clandestines adaptée aux écrans tactiles (< 640px) sans débordement horizontal.                                                                                                                                               |  ✅ 100 %  |
| **Harmonisation Vectorielle des Icônes (SVG Lucide / Feather)** | Remplacement complet des emojis système par la collection vectorielle unifiée (header & sidebar sur toutes les pages).                                                                                                                                                                                                               |  ✅ 100 %  |
| **5 Mini-Jeux Arcade & Puzzle avec 3 Niveaux de Difficulté**    | Remplacement des défis d'édition de code par 5 jeux immersifs procéduraux ([js/minigames.js](js/minigames.js)) : Platformer MIO, Labyrinthe Hacker, Faux CAPTCHA, Mémoire Kernel (Simon Web Audio) et Démineur Express. Étalonnage dynamique Facile (999k-700k), Moyen (699k-400k) et Difficile (<400k) sans répétition consécutive. |  ✅ 100 %  |

### 6.2 Hors-Périmètre Explicitement Respecté

Conformément à la règle de coupe (_« Le périmètre est votre principal outil de pilotage »_), les fonctionnalités suivantes ont été **volontairement exclues** et aucune trace de code inachevé ou de composant fantôme n'a été laissée dans le projet :

- _Pas de multijoueur synchrone WebSocket_ (remplacé par un classement asynchrone PostgreSQL robuste).
- _Pas d'éditeur de niveaux pour le mini-jeu_.
- _Pas de système de micro-transactions ou monnaie réelle_.

---

## 7. Audit de Code Mort, Duplication & Emprunts

> _« Y a-t-il du code mort, dupliqué, ou visiblement recopié d'ailleurs ? »_

### 7.1 Nettoyage Historique des Doublons (Dépassement Rendu Propre)

Au cours du développement, une sous-arborescence `decliqueur/` contenait des répliques des fichiers racines (`api/`, `config/`, `sql/`, `js/`), créant une incertitude sur les fichiers exécutés par Docker.

- **Action d'assainissement réalisée :**
  - Audit complet de l'arborescence et suppression définitive de **22 fichiers doublons obsolètes** (`decliqueur/*`, `login.html`, `index.html`).
  - Migration intégrale à la racine du projet avec règles de réécriture rétrocompatibles dans [.htaccess](.htaccess).

### 7.2 Factorisation de la Navigation Latérale (`includes/sidebar.php`)

- **Sidebar & Structure de Navigation :**
  - _Constat initial :_ Le code HTML de la barre latérale (`<aside class="sidebar">`) était dupliqué dans [game.php](game.php), [admin.html](admin.html), [settings.html](settings.html) et [achievements.html](achievements.html).
  - _Résolution (V1.1) :_ Factorisation complète dans le module PHP unique [includes/sidebar.php](../includes/sidebar.php) (`renderSidebar()`), injecté côté serveur par `game.php`, `auth_gate.php` et `admin_gate.php` pour garantir une source de vérité unique sans aucune divergence possible entre les pages.

### 7.3 Code « Recopié » ou Assisté par IA

- **Algorithmes de physique et de collision :**
  - Dans [js/minigames.js](js/minigames.js), la détection de collision boîte englobante (**AABB** - Axis-Aligned Bounding Box) a été co-générée avec l'IA. Le binôme a entièrement réécrit les conditions limites de saut, la friction et les seuils de rebond.
- **Synthèse sonore spectrale :**
  - Dans [js/glitch.js](js/glitch.js), les enveloppes de gain et les modulations de fréquence (`exponentialRampToValueAtTime`) ont été calibrées empiriquement avec l'IA pour éviter toute distorsion harmonique indésirable.

---

## 8. Maîtrise Individuelle & Capacité d'Explication Orale

> _« Sauriez-vous expliquer chaque fichier à un collègue, maintenant, sans préparation ? »_

Pour répondre à l'exigence de la soutenance (Section 6.5 : _« Une question portera sur une ligne ou un fichier choisi au hasard par l'examinateur »_), chaque membre du binôme maîtrise le rôle et le fonctionnement interne de chaque brique :

```
Project_IA/
├── index.php             -> Point d'entrée étudiant (Google OAuth @ecole-decode.fr, épuré V1)
├── adminconnexion.html   -> Portail dédié d'authentification administrateur (sans indices ni codes locaux)
├── auth_gate.php         -> Garde-barrière PHP serveur protégeant settings.html et achievements.html
├── admin_gate.php        -> Garde-barrière PHP serveur protégeant admin.html et users.html
├── .htaccess             -> Règles de réécriture sécurisées et en-têtes HTTP défensifs
├── Dockerfile / docker-compose.yml / docker-entrypoint.sh / railway.toml -> Conteneurisation & déploiement Railway
├── game.php              -> Cœur du jeu, dashboard, calendrier Semaine 49 et injection CSRF/session
├── admin.html            -> Console administrateur, gestion globale du jeu et du classement (protégée)
├── users.html            -> Console anglophone dédiée à la gestion des utilisateurs (CRUD, ban, KPI, protégée)
├── settings.html         -> Réglages utilisateur (accessibilité, audio, thème)
├── achievements.html     -> Galerie des trophées débloqués et anonymisation des trophées secrets
├── includes/
│   └── sidebar.php       -> Composant unique de navigation latérale (renderSidebar)
├── config/
│   ├── database.php      -> Singleton PDO, connexion PostgreSQL, gestion DATABASE_URL / getenv()
│   └── session.php       -> Directives de cookies HttpOnly/Strict, CSRF tokens, RBAC
├── api/
│   ├── admin_login.php   -> Authentification admin unique par password_verify() + rate-limiting
│   ├── session.php       -> Vérification serveur de session active et flag admin_authenticated
│   ├── users.php         -> CRUD utilisateurs protégé par RBAC admin + admin_authenticated + CSRF
│   ├── save_progress.php -> Enregistrement de l'état du joueur et du compteur
│   ├── save_score.php    -> Validation de fin de jeu et enregistrement au classement
│   ├── get_leaderboard.php-> Extraction triée des scores avec formatage
│   ├── reset_leaderboard.php-> Action d'administration protégée avec purge contrôlée
│   ├── sync_user.php     -> Pont Firebase Auth OIDC / session locale PostgreSQL
│   └── logout.php        -> Destruction sécurisée de la session PHP
├── css/                  -> Feuilles de style modulaires avec 100 % de variables :root
├── js/
│   ├── firebase-config.js-> Configuration Firebase Auth publique
│   ├── game.js           -> Moteur principal de gameplay, batching de clics, gestion des fins
│   ├── glitch.js         -> Moteur d'effets visuels et synthétiseur Web Audio API
│   ├── minigames.js      -> Moteur Canvas 2D & puzzles (5 jeux à 3 difficultés aux paliers 100k)
│   ├── sidebar.js        -> Contrôles mobiles, ThemeManager et calendrier interactif Semaine 49
│   ├── users.js          -> Client CRUD utilisateurs administrateur
│   ├── auth.js           -> Gestionnaire de session frontend, bascule Google / Local
│   ├── api.js            -> Client HTTP asynchrone avec fallback localStorage
│   └── leaderboard.js    -> Gestion dynamique du classement et tri des performances
├── tests/
│   ├── test_game_mechanics.js -> 44 tests unitaires et d'intégration mécaniques
│   └── test_security_audit.js -> 8 contrôles automatisés sécurité, OIDC, RBAC & RGPD
├── MD/                   -> Documentation livrable (SPEC, TESTS, Journal, REVUE_CRITIQUE, PROMPT_INITIAL)
└── sql/
    └── init.sql          -> Schéma DDL relationnel, tables, index et clés étrangères
```

---

## 9. Matrice de Priorisation des Risques et Dette Technique

Pour respecter l'obligation de hiérarchisation demandée par l'enseignant, les vulnérabilités potentielles et dettes techniques sont classées par niveau de sévérité :

```mermaid
quadrantChart
    title Matrice des Risques & Dettes Techniques
    x-axis Faible Impact --> Fort Impact
    y-axis Faible Probabilité --> Forte Probabilité
    quadrant-1 Risque Majeur (À surveiller)
    quadrant-2 Risque Critique (Corrigé lors de l'audit)
    quadrant-3 Dette Négligeable (Acceptée)
    quadrant-4 Dette Modérée (À optimiser)
    "Admin reset_leaderboard sans auth": [0.92, 0.88]
    "XSS potentiel via innerHTML table": [0.65, 0.45]
    "Dépendance réseau CDN Firebase": [0.55, 0.70]
    "Duplication sidebar HTML (Résolu)": [0.25, 0.20]
    "Absence AbortController fetch": [0.35, 0.35]
```

### 9.1 Synthèse Hiérarchisée des Défauts

| Niveau de Sévérité                           | Défaut Identifié                                                                                                                                                | Fichier Concerné                                                                                                                                               | Statut / Décision d'Arbitrage                                                                                                                                                                                                                                                                 |
| :------------------------------------------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 🔴 **Critique (Résolu)**                     | `reset_leaderboard.php` exécutait un `DELETE FROM scores` sans contrôle de rôle administrateur ni token CSRF.                                                   | [api/reset_leaderboard.php](api/reset_leaderboard.php)                                                                                                         | **Corrigé immédiatement.** Vérification stricte `$_SESSION['role'] === 'admin'`, `$_SESSION['admin_authenticated']` et validation CSRF ajoutées.                                                                                                                                              |
| 🔴 **Critique (Résolu)**                     | Accès direct par URL à `admin.html` / `users.html`, à `game.php` (sans session PHP) ou lecture `GET /api/users.php` possibles sans authentification valide.     | [admin_gate.php](admin_gate.php), [auth_gate.php](auth_gate.php), [game.php](game.php), [.htaccess](.htaccess), [js/auth.js](js/auth.js)                       | **Corrigé (Release V1 / V1.1).** Réécriture serveur vers `admin_gate.php` et `auth_gate.php`, appel `requireAuth()` en tête de `game.php`, mot de passe unique haché bcrypt (`password_verify()`), suppression du repli client `localStorage` et vérification `/api/session.php`.             |
| 🔴 **Critique (Résolu)**                     | `admin.html` appelait `reset_leaderboard.php` sans `csrf_token` (échec `403` silencieux en BDD) et les comptes admin apparaissaient dans le classement général. | [admin.html](admin.html), [api/save_score.php](api/save_score.php), [api/get_leaderboard.php](api/get_leaderboard.php), [js/leaderboard.js](js/leaderboard.js) | **Corrigé (V1.1).** Envoi explicite du `csrf_token` vers `reset_leaderboard.php`, exclusion serveur (`WHERE u.role <> 'admin'`) et client des scores administrateurs, et synchronisation réelle avec PostgreSQL.                                                                              |
| 🟡 **Majeur (Mitigé)**                       | Risque de blocage d'authentification si les domaines Railway / locaux ne sont pas autorisés dans Firebase Console ou si le réseau bloque `gstatic.com`.         | [js/auth.js](js/auth.js), [config/database.php](config/database.php)                                                                                           | **Mitigé.** Timeout borné sur `onAuthStateChanged`, redirection propre vers `index.php` sans faux profil anonyme, et documentation du paramétrage Firebase Authorized Domains + Railway `DATABASE_URL`.                                                                                       |
| 🟡 **Majeur (Mitigé)**                       | Injection potentielle dans le DOM via `tr.innerHTML` dans les classements.                                                                                      | [js/leaderboard.js](js/leaderboard.js)                                                                                                                         | **Mitigé.** Filtrage systématique `htmlspecialchars()` côté backend sur les pseudos et usage de `textContent`.                                                                                                                                                                                |
| 🟢 **Architecture (Résolu)**                 | Duplication historique de la barre latérale (`sidebar`) sur plusieurs vues HTML/PHP distinctes.                                                                                                                                                                | [includes/sidebar.php](../includes/sidebar.php)                                                                                                                | **Résolu (V1.1).** Factorisation complète dans `renderSidebar()` injectée côté serveur.                                                                                                                                                                                                     |
| 🟢 **Mineur (Accepté)**                      | Absence de temporisateur explicite `AbortController` (5s) sur certaines requêtes HTTP `fetch()`.                                                                | [js/api.js](js/api.js)                                                                                                                                         | **Accepté.** Le timeout par défaut du navigateur s'applique ; géré proprement par le fallback `localStorage`.                                                                                                                                                                                 |
| 🟢 **Optimisation (Validée)**                | Risque de linéarité / monotonie de la corruption visuelle après le mi-parcours (500k clics).                                                                    | [js/glitch.js](js/glitch.js)                                                                                                                                   | **Optimisé (Option C).** Accélération progressive de la récurrence des modules de glitch à chaque palier de 100k sous 500 000 (intervalles raccourcis jusqu'à 1 clic, probabilités portées jusqu'à 90%+, scanlines CRT en continu).                                                           |
| 🟢 **Gameplay & Ergonomie (Validé)**         | Les modules d'édition de code JS/PHP étaient austères et bloquants pour les joueurs non-développeurs.                                                           | [js/minigames.js](js/minigames.js)                                                                                                                             | **Remplacé par 5 mini-jeux arcade & puzzle.** Intégration de 5 jeux procéduraux (Platformer, Labyrinthe, CAPTCHA corrompu, Mémoire Kernel, Démineur) calibrés sur 3 niveaux de difficulté selon le compteur de clics restants (Facile, Moyen, Difficile) avec tirage aléatoire non-répétitif. |
| 🟢 **Persistance & Débogage (Résolu)**       | Blocage du déclenchement des mini-jeux de paliers 100k lors des tests en raison de la persistance permanente de `completed100kEvents` dans `localStorage`.      | [js/game.js](js/game.js) & [admin.html](admin.html)                                                                                                            | **Résolu.** Purge automatique des paliers lors du rechargement et de la modification du compteur dans l'admin, ajout de presets 100k directs (ex: 900 001) et réarmement sécurisé sans fuite d'état.                                                                                          |
| 🟢 **Algorithmique & Level Design (Validé)** | Risque de monotonie sur le labyrinthe initial trop simple et peu immersif.                                                                                      | [js/minigames.js](js/minigames.js)                                                                                                                             | **Génération procédurale DFS (Recursive Backtracker).** Arbre couvrant parfait, passage à des résolutions 21x21 à 29x29 avec culs-de-sac et spirales complexes, flèches d'orientation, fil d'Ariane dynamique et solvabilité mathématique garantie par BFS.                                   |

---

## 10. Conclusion de la Revue

Cette revue critique prouve que le code rendu n'est pas une simple compilation de fragments générés par l'IA, mais un **système logiciel maîtrisé, testé, documenté et défendable ligne par ligne**.

Les arbitrages techniques ont priorisé la **stabilité**, l'**absence de dépendances fragiles**, et la **sécurité serveur** (zéro confiance accordée au navigateur). Le binôme est prêt pour la soutenance de 10 minutes en Séance 4.
