# 🏫 Intranet .decodex - Clone

Interface web reproduisant le design de l'intranet .decodex, avec authentification Google restreinte au domaine `@ecole-decode.fr`.

## ✨ Fonctionnalités

- **Authentification Google** restreinte au domaine `@ecole-decode.fr`
- **Authentification par email/mot de passe** (domaine vérifié côté client)
- **Page de connexion** fidèle au design .decodex
- **Dashboard étudiant** avec :
  - Statistiques (retards, absences, malus)
  - Prochains rendus
  - Notes publiées
  - Calendrier de la semaine
  - Dernières absences

## 🚀 Démarrage rapide

1. Copiez `.env.example` en `.env` et renseignez `FIREBASE_API_KEY` et `FIREBASE_PROJECT_ID` depuis `js/firebase-config.js`
2. Depuis la racine du projet, démarrez le site et PostgreSQL :
   ```bash
   docker compose -f decliqueur/docker-compose.yml up --build
   ```
3. Ouvrez `http://localhost:8080/login.html`

Les comptes et les scores sont enregistrés dans PostgreSQL. Le volume Docker conserve les données entre les redémarrages.

Pour arrêter les services, utilisez `Ctrl+C`, puis `docker compose -f decliqueur/docker-compose.yml down`. N'utilisez pas `down -v` sauf si vous souhaitez supprimer définitivement la base locale.

## 🛠️ Technologies

- HTML5 / CSS3 / JavaScript (ES Modules)
- Firebase Authentication (Google Sign-In)
- PHP, Docker Compose et PostgreSQL pour les comptes et scores

## 📝 Projet académique

Coder à l'ère de l'IA : Ingénierie Prompt & IA pour les développeurs  
Bachelor S1 - École .Decode
