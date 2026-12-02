# ROADMAP V1 — Spécifications & Liste des Évolutions Futures

> **Projet :** .decodex (Décliqueur) — Application Web Subversive  
> **Auteurs :** Flavie Sallé--Maixent et Melvin Mateta  
> **Statut actuel :** Release V1 appliquée (100 % des 44 tests mécaniques + 8 tests de sécurité RGPD validés)  
> **Cible du document :** Feuille de route officielle pour la publication de la Release V1 (mise en production et clôture du mode jury/évaluation).

---

## 📋 Synthèse Exécutive

La version **V1** intègre l'ensemble du périmètre fonctionnel, ludique, visuel et sécuritaire (inversion 999 999 -> 0, 5 mini-jeux avec 3 niveaux de difficulté, audio procédural Web Audio API, portail d'administration complet, RBAC et conformité RGPD) ainsi que tous les ajustements d'épuration, de sécurité admin et de calendrier réel.

---

## 🛠️ Checklist des Modifications V1

| N° | Périmètre / Composant | Fichiers Cibles | Description de la Modification | Statut |
|---|---|---|---|---|
| **1** | **Nettoyage Intranet : Bloc d'aide** | `index.php` | Suppression du bloc explicatif `.auth-notice` (*"Accès Sécurisé Intranet .Decode"*). | ✅ **Fait (V1)** |
| **2** | **Sécurité : Masquage Lien Admin** | `index.php` | Retrait du lien direct vers `adminconnexion.html` (*"Accès console d'administration"*). | ✅ **Fait (V1)** |
| **3** | **Console Admin : Masquage Clés Jury** | `adminconnexion.html` | Suppression du bandeau d'indices `.hint-box` et des codes de secours côté client. | ✅ **Fait (V1)** |
| **4** | **Authentification Admin : Mot de Passe Unique & Garde-Barrière** | `api/admin_login.php`, `admin_gate.php`, `.htaccess`, `admin.html`, `users.html`, `api/users.php` | Remplacement des clés multiples par un mot de passe unique haché (bcrypt `password_verify()`), verrouillage anti-brute-force et redirection forcée de `/admin.html` et `/users.html` vers `/adminconnexion.html` sans session admin active. | ✅ **Fait (V1)** |
| **5** | **Référentiel Utilisateurs : Compte Chaddouk** | `adminconnexion.html`, `api/demo_login.php`, `js/users.js` | Suppression complète de la mention et du compte démo "Chaddouk (Architecte)". | ✅ **Fait (Beta)** |
| **6** | **Immersion Réelle : Calendrier Dashboard** | `dashboard.html`, `game.php`, `js/sidebar.js`, `css/dashboard.css` | Calibrage sur la Semaine 49 (30 nov. – 5 déc. 2026) et affichage interactif des cours au clic sur les jours. | ✅ **Fait (V1)** |
| **7** | **Fermeture Accès Anonyme `game.php` & Pages Protégées** | `game.php`, `auth_gate.php`, `.htaccess`, `config/session.php`, `js/auth.js`, `settings.html`, `achievements.html` | Ajout de `requireAuth()` sur `game.php`, garde `auth_gate.php` sur les pages protégées et suppression du contournement `localStorage` côté client. | ✅ **Fait (V1.1)** |
| **8** | **Déploiement Railway.app & Auto-Init PostgreSQL** | `Dockerfile`, `docker-entrypoint.sh`, `railway.toml`, `config/database.php` | Écoute dynamique sur `$PORT`, connexion via `DATABASE_URL` et exécution automatique de `sql/init.sql` si la table `users` est absente. | ✅ **Fait (V1.1)** |
| **9** | **Variables CSS `:root`, Profil Admin Générique & Classement** | `css/*.css`, `admin.html`, `users.html`, `adminconnexion.html`, `api/save_score.php`, `api/get_leaderboard.php`, `js/leaderboard.js`, `js/game.js` | Extraction des couleurs brutes en variables `:root` préfixées, libellé `Admin`, exclusion stricte des scores admin du classement et correction du reset BDD CSRF dans `admin.html`. | ✅ **Fait (V1.1)** |

---

## 🔍 Détail Technique des Évolutions V1

### 1. Retrait du bloc d'aide Intranet (`index.php`)
- **Élément ciblé :**
  ```html
  <div class="auth-notice">
      <strong>🏛️ Accès Sécurisé Intranet .Decode</strong>
      <p>Réservé exclusivement aux étudiants et enseignants accrédités de l'école .Decode (comptes <code>@ecole-decode.fr</code>).</p>
  </div>
  ```
- **Raison :** Ce bandeau a été intégré en Beta pour expliciter au jury le fonctionnement du filtre de domaine Google Workspace. En V1, sa suppression offre une interface épurée et authentique d'intranet d'établissement sans mention d'aide redondante.

---

### 2. Retrait du lien direct vers la console d'administration (`index.php`)
- **Élément ciblé :**
  ```html
  <div style="margin-top: 24px; text-align: center; border-top: 1px solid rgba(255,255,255,0.08); padding-top: 16px;">
      <a href="adminconnexion.html" style="...">
          🛡️ Accès console d'administration
      </a>
  </div>
  ```
- **Raison :** Respect des principes de sécurité défensive. En production, un portail d'administration ne doit pas être affiché publiquement sur la page de connexion des étudiants. L'accès administrateur se fera exclusivement par saisie directe de l'URL sécurisée (`/adminconnexion.html`) ou par routage interne.

---

### 3. Retrait des clés d'accréditation du jury (`adminconnexion.html`)
- **Élément ciblé :**
  ```html
  <div class="hint-box">
      🔑 Clé d'accréditation du jury / évaluation (Codes valides : <code>ADMIN2026</code>, <code>DECODEX2026</code>)
  </div>
  ```
- **Raison :** Cette boîte d'information guidait les examinateurs pendant l'évaluation académique. En V1 commerciale/finale, toute clé ou indice public doit disparaître de l'interface graphique.

---

### 4. Instauration d'un mot de passe unique et verrouillage des URL d'administration
- **Composants ciblés :** `adminconnexion.html`, `admin_gate.php`, `.htaccess`, `api/admin_login.php`, `api/session.php`, `api/users.php`, `admin.html`, `users.html`, base PostgreSQL (`users`).
- **Implémentation V1 appliquée :**
  - Abandon total des codes d'évaluation statiques (`ADMIN2026`, `DECODEX2026`, `validLocalCodes`).
  - Définition d'un mot de passe unique et fort vérifié côté serveur via `password_verify()` (hachage bcrypt `DEFAULT_ADMIN_PASSWORD_HASH` surchargeable par `ADMIN_PASSWORD_HASH` dans `.env`).
  - Maintien du rate-limiting (5 tentatives max avant verrouillage temporaire de 15 minutes) en base PostgreSQL.
  - Verrouillage serveur via `.htaccess` + `admin_gate.php` : tout accès direct à `/admin.html` ou `/users.html` sans `$_SESSION['admin_authenticated'] === true` renvoie immédiatement une redirection HTTP 302 vers `/adminconnexion.html`, doublée d'une vérification `/api/session.php` dans le `<head>` des pages admin.
  - Isolement strict : les connexions étudiant / Google OAuth (`sync_user.php`) effacent `$_SESSION['admin_authenticated']`, et `api/users.php` (même en `GET`) exige la session admin authentifiée. Les anciens endpoints de test (`demo_login.php`, `login.php`, `register.php`, `check_email.php`) ont été supprimés de la branche `release/v1`.

---

### 5. Retrait immédiat du profil "Chaddouk Architecte" (Effectué en Beta)
- **Composants traités :**
  - `adminconnexion.html` : retrait de l'option démo `pchaddouk@phoenixperformance.pro`.
  - `api/demo_login.php` : retrait de la clé de simulation associée.
  - `js/users.js` : suppression de l'objet utilisateur `usr_chaddouk`.
- **Résultat :** Zéro référence active restante dans l'ensemble du projet dès la phase Beta.

---

### 6. Synchronisation du Calendrier du Dashboard avec la date de rendu
- **Composants ciblés :**
  - `dashboard.html` (lignes 467-492)
  - `game.php` (lignes 467-492)
- **État actuel (Beta) :**
  - Semaine fixe affichant du Lundi 9 au Samedi 14 Novembre 2026 avec le Mercredi 11 en jour actif.
- **Évolution V1 :**
  - Ajuster les numéros de jours (`09`, `10`, `11`, `12`, `13`, `14`) pour correspondre exactement à la semaine calendaire de la remise officielle du projet ou de la soutenance devant le jury.
  - Positionner la classe CSS `.calendar-day-active` (pastille bleue/verte) sur le jour exact de la soutenance pour une immersion narrative totale.
  - *Option d'automatisation dynamique :* Générer les 6 jours de la semaine courante en JavaScript (`new Date()`) avec détection automatique du jour d'aujourd'hui.

---

## 🚀 Procédure de Déploiement V1

1. Appliquer les suppressions de code dans `index.php` et `adminconnexion.html`.
2. Mettre à jour `api/admin_login.php` avec la constante ou variable d'environnement du mot de passe admin unique.
3. Actualiser le bloc `.calendar-week-row` dans `dashboard.html` et `game.php` à la date retenue.
4. Exécuter la suite complète de validation :
   - `node tests/test_game_mechanics.js` (44/44 attendus)
   - `node tests/test_security_audit.js` (8/8 attendus)
5. Créer le tag Git officiel : `git tag -a v1.0.0 -m "Release V1: Version finale de production"` et pousser sur le dépôt distant.

