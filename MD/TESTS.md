# TESTS.md — Spécification des 10 Cas de Vérification Initiaux

> **Auteurs :** Flavie Sallé--Maixent et Melvin Mateta  
> **Contexte académique (Séance 3 · Phase 4) :**  
> Ce document fige les **10 cas de vérification fondamentaux** du cœur fonctionnel de l'application **.decodex (Décliqueur)**, rédigés avant l'implémentation du code afin de cadrer la recette technique sans procéder par clics au hasard.
> L'ensemble de ces cas est outillé et automatisé dans la suite de tests [tests/test_game_mechanics.js](file:///c:/Users/melvi/Documents/DECODE3eme/Ingénierie_Prompt_IA/Project_IA/tests/test_game_mechanics.js) (44 tests unitaires et d'intégration validés à 100 %).

---

## 📊 Matrice de Recette des 10 Cas Fondamentaux

| # | Cas de vérification | Entrée / Action | Résultat Attendu | Résultat Obtenu | Statut |
|---|----------------------|-----------------|------------------|-----------------|:------:|
| **01** | **Décrémentation unitaire du compteur** | 1 clic sur l'interface (compteur à 999 999) | Le compteur passe à 999 998, incrémente `totalClicks` de 1 | Compteur à 999 998, temps de jeu lancé | **PASS** |
| **02** | **Déclenchement du premier incident (Pacing)** | Premier clic porté sur l'intranet | Le bouton profil/déconnexion subit une micro-explosion avec message d'anomalie | Micro-glitch déclenché, bouton déconnecté altéré | **PASS** |
| **03** | **Basculement séquentiel des 4 phases de corruption** | Atteinte des seuils : 800k (P1), 500k (P2), 200k (P3), <1k (P4) | Dégradation visuelle progressive (tremblements, chutes DOM, chaos rouge intégral) | Glitches conformes aux paliers et plafonnés par phase | **PASS** |
| **04** | **Sanctuarisation absolue de la lisibilité** | Corruption maximale active (Phase 4 / Chaos) | Le compteur `#clicks-count` et les contrôles critiques restent visibles et cliquables | Z-index préservé, zéro occlusion bloquante | **PASS** |
| **05** | **Validation administrative au clavier** | Déclenchement de la modale de validation | Tous les clics sont bloqués jusqu'à la saisie exacte du mot demandé | Clics gelés, déblocage immédiat sur mot exact | **PASS** |
| **06** | **Application des malus & résilience** | Échec ou abandon d'un défi (ex: mini-jeu / saisie) | Pénalité de +1 000 clics sans réinitialisation destructive de la partie | +1 000 clics appliqués, palier validé sans boucle infinie | **PASS** |
| **07** | **Persistance multi-supports (Local + Serveur)** | Rafraîchissement navigateur (`F5`) ou reconnexion | Reprise exacte au même nombre de clics, malus et succès débloqués | Restauration instantanée via cache local & DB PostgreSQL | **PASS** |
| **08** | **Déconnexion propre sans perte de données** | Clic sur déconnexion / appel API logout | Sauvegarde synchrone de la progression avant destruction de session | Session nettoyée, données persistées intactes | **PASS** |
| **09** | **Condition de victoire & Enregistrement au classement** | Compteur atteignant 0 clic | Fin de jeu déclenchée, calcul du score composite et injection au classement | Écran de fin affiché, score enregistré en base | **PASS** |
| **10** | **Validation et intégrité serveur (Anti-triche)** | Requête directe sans session ou données incohérentes | Rejet 401/403 par l'API PHP (`save_progress.php`, `save_score.php`) | Requêtes non authentifiées rejetées, inputs typés | **PASS** |

---

## 🔍 Détail des Protocoles de Test

### Cas 01 · Décrémentation unitaire & Rythme de clic
* **Précondition :** Utilisateur authentifié, session active, compteur initialisé à `999 999`.
* **Procédure :** Déclencher un événement clic via souris, barre d'espace ou pad.
* **Critère d'acceptation :** Le compteur décrémente strictement de 1. La cadence maximale autorisée est de 25 clics/seconde (cooldown de 40 ms pour éviter le spam d'auto-clickers non autorisés).

### Cas 02 · Rupture de couverture (Premier clic)
* **Précondition :** Interface intacte simulant fidèlement l'intranet .Decode.
* **Procédure :** L'utilisateur clique n'importe où pour la première fois.
* **Critère d'acceptation :** L'illusion de l'intranet officiel se fissure : le bouton Profil / Déconnexion se déplace ou tremble, accompagné d'un message système discret (*« Incident détecté sur votre espace »*).

### Cas 03 · Corruption progressive en 4 phases
* **Précondition :** Progression simulée aux bornes charnières.
* **Procédure :** Vérifier l'état du DOM aux différents pourcentages :
  * **Phase 1 (100 % à 80 %) :** Petits glitchs typographiques, tremblements légers (±4px max).
  * **Phase 2 (80 % à 50 %) :** Disparition sélective de cartes informatives secondaires.
  * **Phase 3 (50 % à 20 %) :** Déstructuration de la grille CSS, chutes d'éléments.
  * **Phase 4 (20 % à 0 %) :** Inversion des couleurs, dominante rouge sombre, ambiance sonore dégradée.
* **Critère d'acceptation :** Les classes de corruption sont appliquées sans jamais faire planter le navigateur.

### Cas 04 · Sanctuarisation des éléments vitaux
* **Précondition :** Phase 4 active, effets visuels intenses au maximum.
* **Procédure :** Inspecter les coordonnées, la visibilité et la cliquabilité de `#clicks-count`, `#logout-btn` et `#btn-music-toggle`.
* **Critère d'acceptation :** Les éléments vitaux disposent d'un `z-index` protégé et de règles d'exception CSS empêchant leur disparition ou leur recouvrement.

### Cas 05 · Validation administrative au clavier
* **Précondition :** Déclenchement d'un événement de contrôle inopiné.
* **Procédure :** Taper un mot incorrect, puis le mot exact demandé (ex: `assiduite`).
* **Critère d'acceptation :** Les clics sur le compteur sont bloqués tant que la chaîne n'est pas strictement identique. La validation débloque l'interface instantanément.

### Cas 06 · Mécanique de malus & continuité du jeu
* **Précondition :** Compteur situé à un palier donné (ex: 300 000 clics).
* **Procédure :** Échouer à une épreuve de mini-jeu ou abandonner un défi.
* **Critère d'acceptation :** Le compteur reçoit un malus de +1 000 clics. Le joueur n'est pas piégé dans une boucle infinie : l'événement raté ne se re-déclenche pas immédiatement en boucle.

### Cas 07 · Persistance et survie aux rechargements
* **Précondition :** Compteur descendu à 742 150 clics avec 2 malus et 3 succès.
* **Procédure :** Fermer l'onglet, couper le navigateur, rouvrir l'application.
* **Critère d'acceptation :** L'état est restauré à l'identique depuis le stockage local et synchronisé avec PostgreSQL via `save_progress.php`.

### Cas 08 · Déconnexion sécurisée
* **Précondition :** Partie en cours active.
* **Procédure :** Cliquer sur le bouton de déconnexion.
* **Critère d'acceptation :** Une requête `POST` synchrone sauvegarde l'état, la session PHP est invalidée côté serveur (`session_destroy`), les tokens de session sont purgés, et la redirection vers `index.php` est immédiate.

### Cas 09 · Fin de partie et calcul du score
* **Précondition :** Compteur atteignant 0 clic.
* **Procédure :** Déclencher l'ultime confirmation.
* **Critère d'acceptation :** Le jeu s'arrête, la fanfare de victoire retentit, le temps total est figé, et le score composite est inséré dans la table `scores` avec affichage au classement général.

### Cas 10 · Validation serveur & Sécurité des API
* **Précondition :** Tentative d'accès direct sans session à `game.php`, `settings.html`, `achievements.html`, `admin.html` ou de requêtes forgées sur `api/save_score.php`, `api/reset_leaderboard.php` ou `api/save_progress.php`.
* **Procédure :** Accéder à `/game.php` ou `/admin.html` sans session, et émettre des requêtes sans cookie de session valide ou avec un token CSRF falsifié.
* **Critère d'acceptation :** Redirection HTTP `302` vers `/index.php` (ou `/adminconnexion.html`), réponse HTTP `401`/`403` sur les API, et exclusion des scores administrateurs (`role = 'admin'`) dans le classement général.

---

## 🤖 Automatisation & Dépassement technique

En complément de ces 10 cas fondamentaux, le projet dispose de deux suites de tests automatisés exhaustives :
* **Tests mécaniques & fonctionnels :** `node tests/test_game_mechanics.js`
  * **Couverture :** **44 scénarios automatisés** (synthétiseur Web Audio, plateformer 2D, labyrinthe DFS/BFS, 5 mini-jeux arcade/puzzle à 3 difficultés, accélération Option C sous 500k, événement Satan 666 666, authentification Google Firebase, CRUD PostgreSQL utilisateurs, calendrier interactif Semaine 49 et sécurisation V1 de `adminconnexion.html`).
  * **Taux de succès :** **44 / 44 (100 % PASS)**.
* **Audit automatisé Sécurité & RGPD :** `node tests/test_security_audit.js`
  * **Couverture :** **8 contrôles critiques** (protocole OIDC pur sans mot de passe Google stocké, minimisation RGPD, 100 % requêtes préparées PDO, filtrage domaine `@ecole-decode.fr`, RBAC strict + garde-barrières `admin_gate.php` / `auth_gate.php` / `requireAuth()` + `.htaccess`, exclusion admin du classement, validation CSRF, neutralisation XSS, anti-brute-force + `password_verify()`).
  * **Taux de succès :** **8 / 8 (100 % PASS)**.

