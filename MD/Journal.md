# Journal de Prompts — Projet .decodex (Décliqueur)

> **Projet fil rouge · 3A DW : Coder à l'ère de l'IA**  
> **Auteurs :** Flavie Sallé--Maixent et Melvin Mateta  
> **Livrable officiel (Section 6.3 du CDC) :** Traçabilité critique de l'usage de l'intelligence artificielle, analyse des échecs et arbitrages de conception, et recueil de 5 prompts réutilisables paramétrés. (27 prompts significatifs consignés).
> 
> *Historique initial : Travail entamé le 02/10/2026. Outils mobilisés : Gemini 3.8/4, Claude Code et Suno pour la musique. [Archive Drive des esquisses initiales](https://drive.google.com/drive/folders/1WAfuMSQSLGPTZRQ_6omjmYFI0jafCaW9?usp=drive_link).*

---

## 🧭 Philosophie & Méthode de Conduite de l'IA

Conformément à la charte du cours (*« Vous pouvez tout déléguer, sauf la responsabilité »*), l'IA n'a pas été utilisée comme un générateur aveugle, mais comme un collaborateur technique supervisé. Chaque sortie a été confrontée à des critères stricts :
1. **Zéro boîte noire :** Chaque fonction intégrée est comprise et justifiable ligne par ligne.
2. **Revue adverse systématique :** Détection précoce du « mur de complexité » en séparant la conception, l'implémentation et la recette.
3. **Valorisation de l'échec :** Un échec analysé, documenté et corrigé constitue le cœur de la démarche d'ingénierie de prompt.

---

## 📑 Registre Critique des Prompts Significatifs

| # | Intention | Prompt (résumé) | Verdict | Ce que j'ai corrigé et pourquoi (Jugement & Arbitrage) |
|---|-----------|-----------------|---------|-------------------------------------------------------|
| **01** | **Cadrage initial du camouflage intranet** | *« Agis comme dev front senior. Reproduis l'intranet scolaire .Decode (.decodex) avec sidebar, header, cartes de notes, retards et malus. »* | **Insuffisant** | **Échec :** L'IA a généré un dashboard générique avec des classes CSS Bootstrap sans l'identité visuelle de l'école. **Correction :** Fourniture des SVG officiels, de la charte de couleurs (#00A859, violet, fond sombre) et découpage en composants sémantiques. |
| **02** | **Mécanique du clicker inversé (999 999 ➔ 0)** | *« Implémente le moteur de clic JavaScript qui décrémente le compteur de 999 999 à 0 avec détection du premier clic. »* | **Correct mais naïf** | **Échec partiel :** Aucun garde-fou contre le spam par auto-clicker. Le DOM re-rendait à chaque événement sans limitation, gelant le navigateur à 40 clics/s. **Correction :** Ajout d'un cooldown matériel de 40 ms et d'un tampon (batching) synchrone. |
| **03** | **Effets de corruption & Moteur de glitchs** | *« Crée 4 phases de corruption visuelle CSS/JS qui dégradent l'interface progressivement à mesure que le compteur descend. »* | **Échec critique (Performance)** | **Échec :** L'accumulation de filtres CSS lourds (`filter: blur()`, `hue-rotate()`) et de micro-mutations DOM a fait chuter le framerate sous les 15 FPS. **Correction :** Mise en veille canvas, throttling de `saveGlitchState`, plafonnement strict du nombre d'éléments corrompus par phase (ex: P1 = 4 éléments max). |
| **04** | **Sanctuarisation de la lisibilité des contrôles vitaux** | *« Fais en sorte que les glitchs n'empêchent pas le joueur de continuer à jouer ou de quitter. »* | **Insuffisant** | **Échec :** L'IA appliquait des sélecteurs génériques (`* { animation: shake }`) qui cachaient le compteur de clics et le bouton de déconnexion sous des overlays invisibles. **Correction :** Sanctuarisation CSS explicite avec sélecteurs d'exclusion `:not(#clicks-count):not(#logout-btn)` et isolation des z-index. |
| **05** | **Implémentation sonore : Audio externe vs Web Audio** | *« Ajoute des bruitages de clics, d'alerte et de glitch avec des fichiers audio mp3. »* | **Échec (Réseau & Latence)** | **Échec :** En local ou sur machine vierge, les fichiers MP3 distants provoquaient des erreurs 404, des blocages CORS et un décalage audio insupportable sur les clics rapides. **Correction :** Remplacement par un synthétiseur procédural Web Audio API pur (`GlitchAudioSynthesizer`) générant les fréquences et bruits blancs par oscillateurs sans aucune requête externe. |
| **06** | **Événement scénarisé du palier 666 666 (Satan)** | *« Au clic 666 666, fais apparaître un boss Satan terrifiant avec du son et un rire machiavélique. »* | **Rejeté (Ergonomie)** | **Échec :** L'IA a fait disparaître Satan automatiquement au bout de 3 secondes sans aucune action du joueur, réduisant l'impact à une bête notification. **Correction :** Refonte avec avatar SVG viscéral animé, bannissement interactif obligeant le joueur à cliquer 5 fois consécutives, et animation d'explosion cataclysmique. |
| **07** | **Mini-jeux de hacking du palier 100k (JS / PHP)** | *« Crée une épreuve de code tous les 100 000 clics où le joueur doit réparer une fonction JS ou PHP. »* | **Insuffisant (Triche)** | **Échec :** Le modèle a pré-rempli la fonction correcte directement dans la zone de texte de l'éditeur, annulant tout défi intellectuel ! **Correction :** Suppression totale du code de complétion, ajout d'une consigne claire avec signature vide, et attribution d'un malus de +1 000 clics en cas d'abandon ou d'échec. |
| **08** | **Mini-jeu de plateforme 2D (Évasion Kernel)** | *« Conçois un mini-jeu 2D canvas de plateforme avec obstacles lasers rouges et plateformes qui s'effondrent. »* | **Échec (Game Design)** | **Échec :** Les lasers rouges bougeaient horizontalement et barraient le saut sans timing possible ; les plateformes orange disparaissaient définitivement au premier passage, rendant le jeu mathématiquement impossible à finir. **Correction :** Mouvement vertical haut/bas des lasers rouges et ajout d'un timer de réapparition automatique (1,4s) pour les plateformes orange. |
| **09** | **Condition secrète de la Fin Zen (< 10 clics)** | *« Ajoute une fin alternative secrète si le joueur attend 10 secondes lorsqu'il reste moins de 10 clics. »* | **Échec (Détection d'inactivité)** | **Échec :** Le timer de 10 secondes se déclenchait immédiatement dès que le compteur passait à 9, même si le joueur continuait de cliquer frénétiquement. **Correction :** Réarmement systématique du timer d'inactivité à chaque clic : les 10 secondes doivent être absolument paisibles et ininterrompues pour faire apparaître l'émoji géant en fondu d'ouverture. |
| **10** | **Authentification Firebase Google & Résilience PHP** | *« Configure la connexion Google via Firebase Auth et synchronise avec PostgreSQL via sync_user.php. »* | **Échec bloquant (Déploiement)** | **Échec :** L'IA a configuré `hd: 'ecole-decode.fr'`, rejetant tous les comptes Google de test personnels ; le bouton était hardcodé `disabled` en PHP, et l'absence de variables d'environnement dans Apache renvoyait une erreur HTTP 503. **Correction :** Levée des restrictions de domaine, fallback local transparent si le serveur PostgreSQL est éteint, et définition de clés de repli fiables. |
| **11** | **Restructuration d'architecture racine (Suppression de `decliqueur/`)** | *« Supprime le sous-dossier decliqueur et mets tout le code directement à la racine du projet. »* | **Correct après ajustement** | **Échec partiel :** Les requêtes `fetch('/decliqueur/api/...')` ont échoué en 404 sur les endpoints déplacés. **Correction :** Mise à jour de `API_BASE` vers `/api` et mise en place de règles de réécriture transparentes dans `.htaccess` pour assurer une rétrocompatibilité totale. |
| **12** | **Thème Sombre (.decodex Obsidian) & Variables CSS sémantiques** | *« Crée un thème sombre complet et remplace toutes les couleurs brutes par des variables CSS. »* | **Échec initial (Flicker & Contrastes)** | **Échec :** Des zones blanches résiduelles persistaient dans le panneau d'administration, provoquant un texte blanc illisible sur fond blanc, un flash blanc au rechargement de page et un logo SVG noir invisible. **Correction :** Extraction exhaustive de 170 variables CSS modulaires dans `:root`, micro-script anti-flicker synchrone injecté dans le `<head>`, `ThemeManager` unifié avec persistance `localStorage` et filtre SVG dynamique `brightness(0) invert(1)`. |
| **13** | **Verrouillage des clics en Fin Zen & Mode Contemplation** | *« En fin Zen, empêche de continuer à cliquer sur l'interface pour finir les clics restants. »* | **Correct après arbitrage** | **Échec partiel :** En accédant au mode contemplation après avoir débloqué la Fin Zen, le joueur pouvait continuer à décrémenter les derniers clics restants (ex: 2 clics) et déclencher la fausse fin catastrophique. **Correction :** Instauration du drapeau `gameEnded = true` bloquant tout décompte ou altération d'état par clic/espace, tout en sanctuarisant les boutons flottants de réouverture de victoire et de redémarrage. |
| **14** | **Portail Anglophone Dédié de Gestion des Joueurs (`users.html`)** | *« Crée une page dédiée en anglais pour gérer les utilisateurs (modifier, supprimer, bannir). »* | **Validé & Conforme** | **Arbitrage :** Développement d'un portail autonome en anglais (`users.html`) pour la supervision des comptes étudiants/admins, intégrant KPI en temps réel, recherche/filtres instantanés, bascule de statut actif/banni (`locked_until`), modales d'édition et réinitialisation de score avec résilience locale. |
| **15** | **Harmonisation Responsive du Bloc "Prochains rendus"** | *« Corrige le CSS de prochains rendus pour aligner les devoirs et dates comme sur la maquette. »* | **Échec initial (Alignement central)** | **Échec :** Des règles CSS obsolètes appliquaient un centrage horizontal sur les badges, titres et renvoyaient les dates en dessous. **Correction :** Purge des sélecteurs orphelins et refonte avec flexbox stricte : alignement gauche intégral des tags et titres, dates et chevrons ancrés à droite et défilement vertical fluide. |
| **16** | **Contraste Classement & Responsive "Mes documents" (Pouvoirs)** | *« Change la couleur du texte en noir. Ajuste aussi l'écran des pouvoirs sur mobile. »* | **Validé & Conforme** | **Échec initial :** Sur fond jaune `--warning-yellow`, les pseudos et stats du classement devenaient blancs en thème sombre (contraste 1.2:1 illisible) ; sur écran mobile (< 640px), les cartes de compétences clandestines étaient tronquées horizontalement (`ACHETER (10 P...`). **Correction :** Verrouillage strict du texte du classement en noir profond (`#0f172a` et `#1e293b`) tous thèmes confondus, refonte responsive flex-wrap des boutons de pouvoirs avec badge d'action fluide, conteneur avec `max-height: 92vh` et défilement tactile propre sans troncature. |
| **17** | **Harmonisation Vectorielle Globale (SVGs Lucide / Feather)** | *« Fais en sorte que les emojis du header et de la page admin viennent du même SVG que le dashboard. »* | **Validé & Conforme** | **Échec initial :** Coexistence hétérogène d'emojis système Unicode bruts (☀️, 🔊, ⚙️, 🏆, 📊, 🛡️) et d'icônes vectorielles SVG, provoquant des disparités de rendu selon les OS (Windows/Mac/Android). **Correction :** Remplacement intégral de tous les emojis par la suite cohérente Lucide/Feather SVG 24x24 (`.header-icon-svg`, `.nav-icon-svg`), synchronisation dynamique dans `ThemeManager` (Soleil/Lune) et `GlitchAudio` (Haut-parleur actif/muet), harmonisation complète sur `admin.html`, `users.html`, `game.php`, `settings.html` et `achievements.html`. |
| **18** | **Accélération de la Récurrence des Glitchs sous 500k (Option C)** | *« À partir du palier de 500 000 clics, augmente la récurrence des modules utilisés pour chaque palier restant. D'abord intègre l'option C, on verra plus tard pour l'option B. »* | **Validé & Conforme** | **Arbitrage & Solution :** Arbitrage en faveur de l'Option C (intensification audiovisuelle sans surcharge cognitive de mini-jeux). Réduction progressive des intervalles de déclenchement à chaque palier de 100k sous 500 000 (500k-400k : 5-7 clics, 400k-300k : 4-6 clics, 300k-200k : 3-4 clics, 200k-100k : 2-3 clics, 100k-50k : 1-2 clics, et 1 clic sous 50k). Activation simultanée accrue des 7 modules de glitch (`TextScramble`, `ElementDisplace`, `ColorInvert`, `ImageGlitch`, `SvgTear`, `Vanishing`, `CanvasNoise`), injection continue de scanlines CRT via `midway-glitch-active`, onde de choc visuelle (`catastrophic-shake-screen`) et salves audio de bruit blanc à chaque franchissement de palier restant. |
| **19** | **Intégration des 5 Mini-Jeux Arcade & Puzzle avec 3 Difficultés (Suppression du Code)** | *« Je voudrais que tu enlèves les modules de jeu où il faut coder... On gardera le platformer et le labyrinthe, et 3 jeux de puzzle : faux captcha corrompu, mémoire du kernel, démineur express. Version facile (999k-700k), moyenne (699k-400k) et difficile (<400k). »* | **Validé & Conforme** | **Arbitrage & Solution :** Retrait complet des éditeurs de code JS/PHP textuels jugés rébarbatifs au profit d'une suite dynamique de 5 mini-jeux ludiques et procéduraux : `PlatformerGame` (style MIO, lasers mouvants, plateformes fragiles), `MazeGame` (labyrinthe cyber 2D, traqueurs et pare-feu), `CaptchaGame` (fausse détection d'humanité glitchée), `KernelMemoryGame` (Simon procédural avec oscillateurs Web Audio) et `MinesweeperGame` (démineur express avec chronomètre). Tirage aléatoire sans répétition consécutive à chaque franchissement de palier restant et étalonnage strict en 3 niveaux de difficulté (Facile entre 999 999 et 700 000 clics, Moyen entre 699 999 et 400 000 clics, Difficile sous 400 000 clics) avec application automatique du malus de +1 000 clics en cas d'échec ou d'abandon. |
| **20** | **Débogage & Réarmement des Paliers 100k (Purge LocalStorage & Presets Admin)** | *« quand je passe les palliers des 100k, je n'ai pas les jeux qui apparait »* | **Validé & Conforme** | **Échec initial & Résolution :** En test itératif, les paliers 100k déjà franchis étaient enregistrés de façon pérenne dans le tableau `completed100kEvents` du `localStorage`. Quand l'administrateur modifiait le compteur (ex: via l'admin ou en rechargeant), les paliers déjà marqués ne se redéclenchaient plus. **Correction :** Purge automatique et dynamique des paliers dans `loadProgress()` et `setQuickCounter()` (tous les seuils supérieurs au compteur redeviennent déclenchables), ajout de 9 boutons de présélection unitaire dans `admin.html` (900 001, 800 001, etc. pour déclencher le mini-jeu en 1 clic direct), bouton « 🔄 Reset Paliers » dédié, et sanctuarisation du `z-index: 1000100` des modales face aux overlays de glitch. |
| **21** | **Complexification et Génération Procédurale DFS des Labyrinthes (Recursive Backtracker)** | *« Je veux que les labyrinthes soit aussi complexe que ca »* | **Validé & Conforme** | **Échec initial & Arbitrage :** La première version utilisait une grille simpliste (9x5 à 17x9) sans véritable dédale sinueux. **Correction :** Refonte complète via l'algorithme Depth-First Search (DFS Recursive Backtracker) générant des dédales parfaits riches en culs-de-sac et spirales. Grilles haute résolution (21x21 en Facile, 25x25 en Moyen, 29x29 en Difficile), canvas carré 500x500 centré et responsive, flèches d'entrée (vert) et sortie (cyan) identiques à la maquette, fil d'Ariane lumineux des cases explorées, glisse continue fluide par maintien des touches (80ms/case) et validation systématique de solvabilité par BFS. |
| **22** | **Passage en Release V1 & Calendrier Intranet Réel (Semaine 49)** | *« Applique la roadmap V1 et rends le calendrier fonctionnel seulement si on clique sur les jours avec l'emploi du temps de la semaine. »* | **Validé & Conforme** | **Arbitrage :** Suppression des indices jury sur `index.php` (`.auth-notice`, lien direct admin) et `adminconnexion.html` (`.hint-box`). Synchronisation du widget calendrier dans `game.php` et `js/sidebar.js` sur la Semaine 49 réelle (30 novembre – 5 décembre 2026) avec sélection automatique du jour courant et rendu des cours uniquement au clic sur `.cal-day-col` sans interférer avec le moteur de clics du jeu. |
| **23** | **Verrouillage Serveur des Pages d'Administration (`admin_gate.php` & `.htaccess`)** | *« Sécurise admin.html : si on tape admin.html dans l'URL, on peut y accéder sans mot de passe ; il faut rediriger vers la page de connexion admin avec un mot de passe unique fort. »* | **Validé après correction critique** | **Échec initial (Contournement URL statique) :** `admin.html` et `users.html` étant des fichiers `.html` statiques, Apache les servait sans vérifier la session PHP, et la garde client s'appuyait sur `localStorage` ou omettait la redirection quand l'utilisateur n'était pas connecté. **Correction :** Réécriture `.htaccess` redirigeant `/admin.html` et `/users.html` vers `admin_gate.php`, vérification stricte côté serveur de `$_SESSION['admin_authenticated'] === true` (défini uniquement via `password_verify()` dans `api/admin_login.php` avec verrouillage anti-brute-force), nettoyage de `$_SESSION['admin_authenticated']` sur les connexions étudiant/Google, protection `GET/POST` de `api/users.php` et garde synchrone `/api/session.php` dans le `<head>` des vues admin. |
| **24** | **Déploiement Cloud Railway.app & PostgreSQL Managé (`DATABASE_URL`)** | *« Déploie l'application sur Railway.app avec PostgreSQL et résous les blocages de connexion Firebase. »* | **Validé & Déployé** | **Arbitrage & Solution :** Abandon de Netlify/GitHub Pages (incompatibles PHP 8.2 + PostgreSQL). Configuration d'écoute dynamique sur `$PORT` (`docker-entrypoint.sh`), prise en charge native de `DATABASE_URL` + auto-initialisation de `sql/init.sql` dans `config/database.php`, et autorisation du domaine `.up.railway.app` dans Firebase Authentication pour le popup Google OIDC `@ecole-decode.fr`. |
| **25** | **Factorisation CSS Totale & Fermeture de l'Accès Anonyme `game.php`** | *« Mets toutes les valeurs de couleur brutes dans des variables CSS et bloque l'accès direct à game.php sans session (nom par défaut Étudiant .Decode). »* | **Validé après audit strict** | **Échec initial :** `game.php` n'appelait pas `requireAuth()`, `settings.html`/`achievements.html` étaient servis sans garde PHP, et `js/auth.js` conservait un repli sur `localStorage`. **Correction :** Extraction de toutes les couleurs brutes en variables `:root` préfixées dans `css/*.css` (0 couleur brute restante hors définitions), ajout de `requireAuth()` en tête de `game.php`, création de `auth_gate.php` + règles `.htaccess`, et suppression du contournement `localStorage` dans `js/auth.js`. |
| **26** | **Anonymisation Admin, Exclusion du Classement & Reset BDD CSRF** | *« Remplace Melvin par Admin sur la page admin, exclus les scores admin du classement général et corrige la purge BDD du classement. »* | **Validé & Poussé** | **Échec détecté en revue :** Dans `admin.html`, `fetch('/api/reset_leaderboard.php', { method: 'POST' })` omettait le `csrf_token`, provoquant un `403` silencieux tandis que PostgreSQL conservait les scores. **Correction :** Renommage générique `Admin` (`admin.html`, `users.html`, `adminconnexion.html`, `api/admin_login.php`, `sql/init.sql`), exclusion admin dans `api/save_score.php`, `api/get_leaderboard.php` (`WHERE u.role <> 'admin'`), `js/game.js` et `js/leaderboard.js`, et envoi du `csrf_token` lors du reset classement en base. |
| **27** | **Contrastes Mode Sombre & Nettoyage `#user-avatar`** | *« Corrige la lisibilité en mode sombre sur settings.html, achievements.html et game.php (#malus-display, .badge-pill) et supprime #user-avatar. »* | **Validé & Testé** | **Échec détecté en recette visuelle :** Des couleurs inline ou variables fixes (`#1e293b`, `#334155`, `--primary` sur `--primary-light`) rendaient illisibles `.switch-label`, `.trophy-card`, `.admin-unlocked-intel p`, `#malus-display` et `.badge-pill`. **Correction :** Adaptation via variables `:root` sombre dans `css/settings.css` et `css/dashboard.css`, suppression du style inline `#1e293b` dans `js/game.js`, et retrait complet de `#user-avatar` dans les vues HTML/JS. |

---

## 🛠️ Recueil des 5 Prompts Réutilisables, Propres et Paramétrés

Voici les cinq gabarits de prompts formalisés à l'issue du projet, conçus pour être réutilisables sur n'importe quelle application web critique.

---

### Prompt 1 · Génération d'une API REST sécurisée avec validation serveur stricte
```markdown
Agis comme un architecte logiciel expert en sécurité applicative et backend [LANGAGE_OU_FRAMEWORK: ex: PHP 8.2 PDO / PostgreSQL].

Rédige l'endpoint d'API pour l'entité suivante :
- Entité : [NOM_ENTITE: ex: scores / users]
- Action : [ACTION: ex: save_score / register]
- Entrées attendues : [LISTE_CHAMPS: ex: total_clicks (int), time_seconds (int), csrf_token (string)]

Contraintes non négociables :
1. Validation stricte du type et des bornes de chaque paramètre d'entrée côté serveur (ne jamais faire confiance au client).
2. Requêtes SQL préparées obligatoires pour écarter toute injection SQL.
3. Vérification de l'authentification et de la validité du token CSRF en amont de tout traitement.
4. Réponse JSON normalisée avec code HTTP adapté (200, 400, 401, 403, 409, 500).
5. Zéro secret ou mot de passe en clair dans les logs ou retours d'erreurs.
```

---

### Prompt 2 · Composant UI résilient avec sanctuarisation de lisibilité
```markdown
Agis comme un ingénieur frontend senior expert en CSS et accessibilité DOM.

Conçois le composant suivant :
- Rôle du composant : [NOM_COMPOSANT: ex: Affichage du compteur de clics / Menu critique]
- Sélecteur principal : [ID_OU_CLASSE: ex: #clicks-count]
- Contexte d'exécution hostile : [NATURE_DES_PERTURBATIONS: ex: animations de tremblement, inversion de couleurs, chaos DOM]

Exigences :
1. Le composant doit rester parfaitement lisible, centré et interactif quel que soit l'état visuel du reste de la page.
2. Utilise une stratégie d'isolation (z-index explicite, exclusion ciblée via :not(), transform-origin stable).
3. Prévois un état de repli (fallback) si les polices personnalisées ou animations CSS sont désactivées.
4. Aucun texte découpé ou tronqué sur petit écran ou lors d'un zoom navigateur.
```

---

### Prompt 3 · Synthétiseur audio procédural temps réel Web Audio API
```markdown
Agis comme un spécialiste audio Web Audio API JavaScript sans bibliothèque externe.

Crée une méthode de synthèse procédurale pour produire le son suivant :
- Type de son : [TYPE_SON: ex: Clic mécanique / Glitch numérique / Rire grave / Alarme]
- Durée souhaitée : [DUREE: ex: 80 ms / 400 ms]
- Paramètres physiques : [FREQUENCE_DEPART, FREQUENCE_FIN, TYPE_ONDE: ex: 120Hz vers 40Hz, sawtooth + white noise]

Contraintes :
1. Zéro dépendance externe (aucun fichier MP3 ou WAV requis sur le disque).
2. Reprise transparente de l'AudioContext suspendu lors du premier geste utilisateur.
3. Déconnexion et nettoyage propre des nœuds audio (OscillatorNode, GainNode) après émission pour éviter les fuites mémoire.
4. Prise en compte immédiate d'un flag d'atténuation globale (mute).
```

---

### Prompt 4 · Audit de code adverse et détection des cas limites
```markdown
Agis comme un auditeur de code impartial et impitoyable. Tu n'as pas participé à l'écriture de ce code.
Analyse le fichier suivant sans complaisance :
[COLLER_LE_CODE]

Réponds sous forme de constats hiérarchisés par gravité :
1. CRITIQUE (Sécurité / Blocage) : Failles potentielles (injection, XSS, boucle infinie, état non géré).
2. MAJEUR (Robustesse) : Cas d'erreur non interceptés (réseau coupé, entrée vide, timeout, type inattendu).
3. MINEUR (Maintenabilité) : Code dupliqué, dépendance fragile, incohérence de nommage.

Pour chaque point soulevé, fournis la correction minimale exacte sans modifier le reste de l'architecture.
```

---

### Prompt 5 · Élaboration de scénario de test unitaire avant implémentation (TDD)
```markdown
Agis comme un responsable de l'assurance qualité logicielle (QA Lead).

Pour la fonctionnalité suivante :
- Fonctionnalité : [DESCRIPTION_FONCTIONNELLE: ex: Mini-jeu de plateforme 2D avec barres rouges mouvantes et évasion]
- Entrées possibles : [TOUCHES_CLAVIER, CLICS, TIMEOUT, PERTE_DE_VIE]

Rédige les 3 cas de test automatisables indispensables :
1. Le cas nominal : Déroulement idéal jusqu'au succès.
2. Le cas limite : Comportement à la dernière seconde, au bord d'un obstacle ou lors d'appuis simultanés.
3. Le cas d'erreur / échec : Application propre du malus sans effet de bord sur le reste de la session.

Format attendu : assertions strictes en JavaScript (assert.strictEqual / assert.ok).
```
