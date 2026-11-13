# AGENTS.md — Contexte Projet .decodex (Décliqueur)

Application web interactive sous couverture d'intranet scolaire (.Decode), conçue et développée en binôme avec assistance IA.
Le jeu dissimule un clicker inversé descendant de 999 999 à 0 clic, corrompant progressivement l'interface en 4 phases.

## 🛠️ Stack & Architecture
- **Serveur & API** : PHP 8.2 Apache (`index.php`, `game.php`, endpoints JSON stricts dans `api/`).
- **Base de données** : PostgreSQL 16 (`sql/init.sql`, tables `users`, `game_progress`, `scores`, persistance via volume Docker).
- **Frontend** : HTML5 sémantique, CSS3 (glitchs, animations, mode sombre/rouge), Vanilla JavaScript ES6+.
- **Audio & Moteur** : Synthétiseur procédural Web Audio API sans dépendance externe (`js/glitch.js`).
- **Authentification** : Hybride Firebase Auth (Google Sign-In) et validation locale/serveur par sessions sécurisées PHP + CSRF.

## 🔒 Règles & Conventions Critiques
1. **Validation serveur obligatoire** : Toute écriture en base (clics, scores, auth) passe par `PDO` et requêtes préparées.
2. **Sanctuarisation de lisibilité** : Le compteur de clics et les contrôles critiques restent cliquables et protégés des corruptions visuelles.
3. **Conteneurisation** : L'environnement se lance en une commande standard documentée : `docker compose up --build` sur le port 8080.
4. **Intégrité des tests** : Les 40 cas de validation (`tests/test_game_mechanics.js`) doivent passer à 100 % à chaque commit.

