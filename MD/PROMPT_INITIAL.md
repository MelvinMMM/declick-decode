# Prompt Initial – Projet .decodex (Décliqueur)

> **Archive historique :** Ce document correspond au **prompt initial** rédigé au tout début du projet. Certaines indications techniques de départ (comme MySQL/MariaDB ou `register.php` / `login.php`) ont ensuite évolué lors du développement vers PostgreSQL 16, Google Sign-In et la Release V1 (voir [SPEC.md](file:///c:/Users/melvi/Documents/DECODE3eme/Ingénierie_Prompt_IA/Project_IA/MD/SPEC.md) et [REVUE_CRITIQUE.md](file:///c:/Users/melvi/Documents/DECODE3eme/Ingénierie_Prompt_IA/Project_IA/MD/REVUE_CRITIQUE.md)).

---

## Rôle
Tu es un développeur web full-stack senior expert.
Tu as plus de 10 ans d’expérience sur des applications web modernes (PHP, JavaScript, HTML, CSS, MySQL/MariaDB, Docker).
Tu écris du code de qualité production :
- Tu utilises des design patterns adaptés (MVC, Repository, Service, Factory, etc.)
- Tu produis un code propre, structuré et maintenable
- Tu ne mets **aucun commentaire** dans le code
- Tu respectes les bonnes pratiques de sécurité (requêtes préparées, hash de mots de passe, protection XSS/CSRF, validation côté serveur)
- Tu penses toujours architecture avant d’écrire du code

## Tâche
Développer entièrement le jeu web « Décliqueur » selon le brief ci-dessous.
Tu dois produire le code complet (front + back + Docker) prêt à fonctionner.

## Contexte

### Concept
Jeu clicker / incrémental.
L’interface ressemble parfaitement à l’intranet de l’école (.Decode / Decodex) au départ.
Chaque clic détériore visuellement l’interface.
Objectif du joueur : faire descendre un compteur de **999 999** jusqu’à **0**.

Public : uniquement les étudiants de l’école (emails se terminant par **@ecole-decode.fr**).

### Authentification
- Seuls les emails se terminant par **@ecole-decode.fr** sont acceptés
- Flux :
  1. Saisie de l’email
  2. Vérification du domaine côté serveur
  3. Si valide → demande de mot de passe
  4. Création de compte ou connexion
- Le timer de jeu démarre à la première connexion réussie et continue même si le joueur revient plus tard

### Interface de départ (post-login)
L’interface doit imiter très fidèlement le dashboard de l’intranet .Decode :
- Sidebar gauche (Dashboard, Calendrier, Pédagogie…)
- Header avec logo, notifications, nom de l’étudiant
- Cartes : Retards / Absences / Malus / Parrainage
- Section « Prochains rendus »
- Section « Notes publiées »
- Mini-calendrier
- « Vos 5 dernières absences »

Au début, l’interface doit paraître normale. Le joueur ne doit pas immédiatement comprendre que c’est un jeu.

### Mécanique de clic
- Valeur de départ : **999 999**
- Objectif : **0**
- Clics acceptés : souris, barre d’espace, pad tactile
- Premier clic : détruit / fait exploser le bouton Profil / Se déconnecter + petit message « Oh… tu as cassé un truc. »
- Progression de la destruction visuelle :

| Phase | % du compteur | Effets visuels |
|-------|---------------|----------------|
| 1 | 100 % → 80 % | Petits glitchs, textes qui tremblent |
| 2 | 80 % → 50 % | Éléments qui disparaissent un par un |
| 3 | 50 % → 20 % | Layout qui se casse, éléments qui bougent / tombent |
| 4 | 20 % → 0 % | Interface quasi illisible, couleurs inversées, fort glitch |

### Mécanique de saisie clavier (« Validation administrative »)
De temps en temps, un pop-up bloque le jeu et oblige le joueur à taper un mot ou une phrase au clavier.
- Bloque tous les clics tant que la saisie n’est pas validée
- Le joueur doit taper exactement le texte demandé
- Si correct → le jeu reprend
- Si erreur ou trop de temps → malus

Exemples de textes :
- Début : `justifie`, `present`, `assiduite`, `valide`
- Milieu : `absence validee`, `je confirme`, `controle inopine`
- Fin : `je m'engage a respecter le reglement interieur`

### Système de Malus
- Retour à la valeur de base + 1
- Désactivation temporaire de la barre d’espace
- Inversion des clics
- Compteur invisible pendant X secondes
- Faux message d’absence qui bloque l’écran
- Ralentissement des clics
- Échec à une saisie clavier

### Classement
Visible uniquement pour les comptes connectés.
Critères : temps mis pour atteindre 0, nombre de clics, nombre de malus, score composite.

### Fins
- Fin Classique : atteindre 0
- Bad Ending : trop de malus
- Fin « Prendre son temps » : rester longtemps entre 1 et 10 → un bouton secret apparaît
- Fin Achievements : tous les succès débloqués
- Fins secrètes

### Bonus & Secrets
- Auto-clicker limité à 1 clic / seconde maximum
- Code Konami : ↑ ↑ ↓ ↓ ← → ← → B A

### Idées optionnelles
- **Three.js** : possible uniquement en phase finale (quand l’interface est déjà très détruite) pour un effet de destruction 3D spectaculaire (écran qui se brise, morceaux qui tombent…).
  Le reste du jeu doit rester en DOM classique (HTML/CSS/JS) pour garder la fidélité à l’intranet et la légèreté.

### Backend (PHP)
- Inscription / Connexion avec vérification du domaine @ecole-decode.fr
- Scoreboard
- Sauvegarde de progression par joueur
- Base de données : **MariaDB**
- Structure minimale :
  - register.php / login.php
  - save_score.php / get_leaderboard.php
  - save_progress.php / load_progress.php
  - Tables users + scores

### Infrastructure Docker
Le projet doit tourner avec Docker.

**Dockerfile exemple :**
```dockerfile
FROM php:8.2-apache
RUN docker-php-ext-install pdo pdo_mysql mysqli
RUN a2enmod rewrite
COPY . /var/www/html/
RUN chown -R www-data:www-data /var/www/html
```

**docker-compose.yml exemple :**
```yaml
version: "3.8"
services:
  app:
    build: .
    ports:
      - "8080:80"
    volumes:
      - .:/var/www/html
    depends_on:
      - db
    environment:
      - DB_HOST=db
      - DB_NAME=decliqueur
      - DB_USER=decliqueur
      - DB_PASSWORD=secret
  db:
    image: mariadb:10.11
    restart: always
    environment:
      MYSQL_ROOT_PASSWORD: rootsecret
      MYSQL_DATABASE: decliqueur
      MYSQL_USER: decliqueur
      MYSQL_PASSWORD: secret
    volumes:
      - db_data:/var/lib/mysql
  phpmyadmin:
    image: phpmyadmin
    ports:
      - "8081:80"
    environment:
      PMA_HOST: db
      PMA_USER: root
      PMA_PASSWORD: rootsecret
    depends_on:
      - db
volumes:
  db_data:
```

### Sécurité
- Mots de passe hashés (password_hash / password_verify)
- Protection brute-force
- Sessions sécurisées
- Vérification du domaine email côté serveur
- Protection CSRF + XSS
- Requêtes préparées partout
- Validation côté serveur des scores

## Contraintes
- Tu ne mets **aucun commentaire** dans le code
- Tu utilises des design patterns adaptés
- Tu respectes strictement le domaine email @ecole-decode.fr
- Tu fournis un code prêt à fonctionner avec Docker
- Tu ne laisses aucune faille de sécurité basique
- Le front doit fortement ressembler à un intranet scolaire classique au départ

## Format
Tu réponds dans cet ordre :
1. Structure des dossiers et fichiers
2. Contenu complet de chaque fichier nécessaire (Dockerfile, docker-compose.yml, PHP, HTML, CSS, JS)
3. Instructions de lancement (docker compose up)

Tu produis directement le code, sans phrases inutiles.
