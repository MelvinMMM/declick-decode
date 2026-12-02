# 🔧 Guide de Configuration - Intranet .decodex

## Prérequis

- Un navigateur web moderne (Chrome, Firefox, Edge)
- Docker Desktop avec Docker Compose
- Un compte Google avec le domaine `@ecole-decode.fr`
- Un projet Firebase (gratuit)

## Étape 1 : Créer un projet Firebase

1. Accédez à [Firebase Console](https://console.firebase.google.com/)
2. Cliquez sur **"Ajouter un projet"**
3. Donnez un nom à votre projet (ex: `intranet-decodex`)
4. Désactivez Google Analytics si vous n'en avez pas besoin
5. Cliquez sur **"Créer le projet"**

## Étape 2 : Activer l'authentification Google

1. Dans votre projet Firebase, allez dans **"Authentication"** (menu de gauche)
2. Cliquez sur **"Commencer"**
3. Dans l'onglet **"Sign-in method"**, cliquez sur **"Google"**
4. Activez le provider Google
5. Ajoutez votre email comme email d'assistance
6. Cliquez sur **"Enregistrer"**

## Étape 3 : Configurer les domaines autorisés

1. Toujours dans **Authentication** > **Settings** > **Authorized domains**
2. Ajoutez `localhost` si ce n'est pas déjà fait
3. Si vous déployez en ligne, ajoutez votre domaine

## Étape 4 : Enregistrer votre application web

1. Sur la page d'accueil de votre projet Firebase, cliquez sur l'icône **"</>"** (Web)
2. Donnez un nom à l'application (ex: `intranet-web`)
3. **Ne cochez pas** Firebase Hosting pour l'instant
4. Cliquez sur **"Enregistrer l'app"**
5. Vous verrez un bloc de configuration comme ceci :

```javascript
const firebaseConfig = {
  apiKey: "AIza...",
  authDomain: "votre-projet.firebaseapp.com",
  projectId: "votre-projet",
  storageBucket: "votre-projet.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abc123"
};
```

## Étape 5 : Configurer votre application

1. Ouvrez le fichier `js/firebase-config.js`
2. Remplacez les valeurs par celles copiées à l'étape précédente :

```javascript
const firebaseConfig = {
  apiKey: "VOTRE_API_KEY",           // ← Remplacez
  authDomain: "VOTRE_PROJET.firebaseapp.com",  // ← Remplacez
  projectId: "VOTRE_PROJECT_ID",     // ← Remplacez
  storageBucket: "VOTRE_PROJET.appspot.com",    // ← Remplacez
  messagingSenderId: "VOTRE_SENDER_ID",         // ← Remplacez
  appId: "VOTRE_APP_ID"             // ← Remplacez
};
```

## Étape 6 : Configurer l'environnement et lancer le site

À la racine du projet, copiez `.env.example` en `.env`, puis renseignez `FIREBASE_API_KEY` et `FIREBASE_PROJECT_ID` avec les valeurs de `js/firebase-config.js` (et optionnellement `ADMIN_PASSWORD_HASH` si vous souhaitez personnaliser le hash bcrypt du mot de passe administrateur). Le fichier `.env` est ignoré par Git.

Depuis la racine du projet, démarrez le serveur PHP et la base PostgreSQL :

```bash
docker compose up --build
```

Ouvrez ensuite `http://localhost:8080/` (ou `index.php`). Les comptes et scores sont stockés dans PostgreSQL; le volume Docker `postgres_data` les conserve après l'arrêt des conteneurs.

Pour arrêter les services, utilisez `Ctrl+C`, puis :

```bash
docker compose down
```

Ne passez pas `-v` à `down`, sauf si vous souhaitez effacer les données de la base locale.

## Étape 7 : Tester

1. Ouvrez `http://localhost:8080/` dans votre navigateur
2. Cliquez sur **"Se connecter via Google"**
3. Connectez-vous avec votre compte Google
4. Vous serez redirigé vers le jeu / dashboard

## ⚠️ Notes importantes

- **Connexion Google** : Connectez-vous avec votre compte Google
- **Première connexion** : Si vous n'avez pas encore de compte Firebase Auth avec cet email, il sera créé automatiquement via Google Sign-In
- **Connexion email/mot de passe** : Pour utiliser cette méthode, activez aussi le provider "Email/Password" dans Firebase Authentication

## 🗂️ Structure du projet

```
Projet/
├── index.php             # Page d'authentification étudiante principale
├── adminconnexion.html   # Portail dédié de connexion administrateur
├── admin_gate.php        # Garde-barrière PHP protégeant admin.html et users.html
├── auth_gate.php         # Garde-barrière PHP protégeant dashboard.html, settings.html et achievements.html
├── game.php              # Plateau de jeu / Dashboard authentifié (protégé par requireAuth())
├── dashboard.html        # Tableau de bord (protégé par auth_gate.php)
├── admin.html            # Console Super-Admin (protégée par admin_gate.php)
├── users.html            # Portail gestion utilisateurs (protégé par admin_gate.php)
├── Dockerfile            # Build PHP 8.2 Apache (Docker / Railway.app)
├── docker-entrypoint.sh  # Adaptation dynamique du port Apache ($PORT)
├── railway.toml          # Configuration de déploiement Railway.app
├── api/                  # Endpoints API PHP (PostgreSQL / Firebase / Admin)
├── config/               # Base de données (DATABASE_URL + auto-init) & Session / CSRF
├── sql/                  # Schéma relationnel PostgreSQL (init.sql)
├── css/                  # Feuilles de styles (100 % variables CSS :root préfixées)
├── js/                   # Logique applicative, Glitch Engine & Mini-jeux
├── img/                  # Images et logos SVG
├── music/                # Pistes audio de fin et bruit blanc
├── MD/                   # Documentation du projet (SPEC, Journal, REVUE_CRITIQUE, TESTS, ROADMAP_V1, PROMPT_INITIAL, SETUP)
├── README.md             # Documentation principale (à la racine)
├── AGENTS.md             # Contexte & conventions IA (à la racine)
└── tests/                # Suites de tests automatisés (44 mécaniques + 8 sécurité)
```
