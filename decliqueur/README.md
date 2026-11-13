# Backend Decliqueur

Depuis la racine du dépôt, démarrer l'application avec :

```sh
docker compose -f decliqueur/docker-compose.yml up --build
```

Le conteneur Apache sert le dépôt racine comme document root (`/var/www/html`) ; le code PHP reste dans `decliqueur/`. Le jeu et ses API sont donc sous `/decliqueur/`, notamment `/decliqueur/api/`. PostgreSQL initialise ses tables au premier démarrage du volume.

## Authentification du site racine (Firebase)

Le frontend racine doit envoyer son Firebase ID token après authentification Google à `POST /decliqueur/api/sync_user.php`, avec `credentials: "same-origin"`, `Content-Type: application/json` et le corps :

```json
{"id_token":"<Firebase ID token>"}
```

Le backend valide les claims du jeton et le fait confirmer par Firebase Identity Toolkit ; il ne fait jamais confiance à une adresse fournie par le client. Configurez `FIREBASE_API_KEY` et `FIREBASE_PROJECT_ID` dans l'environnement de Compose (par exemple à partir de `firebase-config.js`). L'API exige une adresse Firebase vérifiée.

L'API refuse côté serveur les identités dont l'adresse n'est pas `@ecole-decode.fr`. Le rôle est stocké dans `users.role` (`student` par défaut) et n'est jamais lu depuis le client. La migration `sql/migrations/001_users_role.sql` ajoute ce champ aux bases existantes; elle est aussi reprise dans `sql/init.sql` pour les nouveaux volumes. Seules les adresses listées dans `ADMIN_EMAILS` côté serveur ont le rôle `admin`; les autres sont `student`. Compose local configure `admin@ecole-decode.fr` comme administrateur par défaut. Réglez `ADMIN_EMAILS` et `APP_ENV` via l'environnement/`.env` pour vos besoins; utilisez `APP_ENV=production` en production.

Réponse `200` : `{ "success": true, "authenticated": true, "user": { "id", "uid", "email", "displayName", "role", "first_login_at" }, "csrf_token": "..." }`. Elle établit le cookie de session PHP, de portée `/`, partagé entre le site racine et `/decliqueur/`. Le frontend doit conserver le `csrf_token` en mémoire et l'envoyer dans les JSON des requêtes mutantes Decliqueur. `GET /decliqueur/api/session.php` renvoie le profil (avec le rôle courant déterminé depuis `ADMIN_EMAILS`) et un CSRF token pour une session active (`200`), ou `401` avec `authenticated: false`. Les erreurs de méthode sont `405`, une configuration Firebase absente ou un service indisponible donne `503`, un jeton non valide `401`, un domaine refusé `403` et un conflit de liaison `409`.

## Connexion démo locale

Le Compose local définit `APP_ENV=development`. Dans cet environnement seulement, le frontend peut appeler `POST /decliqueur/api/demo_login.php` avec `Content-Type: application/json` et `credentials: "same-origin"` :

```json
{"email":"najat.ahriche@ecole-decode.fr"}
```

Les seuls profils admis (email et nom fixés côté serveur) sont `admin@ecole-decode.fr` / Melvin, `najat.ahriche@ecole-decode.fr` / Najat Ahriche, `flavie.salle@ecole-decode.fr` / Flavie Sallé--maixent, `pchaddouk@phoenixperformance.pro` / Chaddouk et `mathis@ecole-decode.fr` / Mathis. Le corps ne permet pas de choisir le nom, le rôle ou un autre email. Une réussite renvoie le même schéma de profil et de jeton CSRF que `sync_user.php`, établit la session PHP et crée la progression si besoin. La valeur `user.uid` est préfixée `demo:`. Un profil déjà lié à Firebase est refusé (`409`); un email inconnu est refusé (`401`). Hors de `APP_ENV=development`, l'API répond `403`. Ne définissez jamais cette valeur en production.
