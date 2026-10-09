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

1. Configurez Firebase en suivant le guide [SETUP.md](SETUP.md)
2. Renseignez vos clés dans `js/firebase-config.js`
3. Lancez un serveur local :
   ```bash
   python -m http.server 8080
   ```
4. Ouvrez `http://localhost:8080/login.html`

## 🛠️ Technologies

- HTML5 / CSS3 / JavaScript (ES Modules)
- Firebase Authentication (Google Sign-In)
- Aucun framework ni build tool requis

## 📝 Projet académique

Coder à l'ère de l'IA : Ingénierie Prompt & IA pour les développeurs  
Bachelor S1 - École .Decode
