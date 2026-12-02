# SPEC.md — Dossier de Conception & Spécifications Finales

> **Projet fil rouge · 3A DW : Coder à l'ère de l'IA**  
> **Auteurs :** Flavie Sallé--Maixent et Melvin Mateta  
> **Application :** .decodex (Décliqueur)  
> **Livrable officiel (Section 6.2 du CDC) :** Spécification fonctionnelle finale, Version Minimale Livrable (VML), périmètre exclu, comparaison avec la note manuscrite de la séance 1, et modèle conceptuel / logique de données (MCD/MLD).

---

## 1. Présentation & Vision du Projet

**.decodex (Décliqueur)** est une application web subversive conçue sous la couverture visuelle rigoureuse de l'intranet de l'école .Decode.  
À la première ouverture, l'application se présente sous les traits d'un portail étudiant classique (statistiques d'absences, notes publiées, calendrier, cartes de parrainage). Dès que l'utilisateur clique, l'intranet révèle sa véritable nature : un **clicker inversé narratif** descendant d'un compteur de **999 999** clics jusqu'à **0**, détruisant progressivement l'interface en 4 phases de corruption visuelle, auditive et structurelle.

---

## 2. Définition de la Version Minimale Livrable (VML / MVP)

Conformément à la consigne du cours (*« Décidez dès le départ de votre version minimale livrable, celle que vous savez pouvoir terminer »*), la VML arrêtée lors du cadrage comprenait :

1. **Camouflage intranet crédible :** Interface reproduisant le dashboard scolaire avec cartes (absences, notes, calendrier, bouton parrainage masquant le jeu).
2. **Cœur de décrémentation :** Compteur descendant de 999 999 à 0 avec détection du premier clic et pacing temporisé.
3. **Quatre phases de dégradation visuelle :**
   * *Phase 1 (998 998 ➔ 600 001) :* Légères secousses typographiques et micro-glitchs.
   * *Phase 2 (600 000 ➔ 200 001) :* Disparition progressive des cartes secondaires.
   * *Phase 3 (200 000 ➔ 1 001) :* Déstructuration de la grille CSS et éléments qui chutent.
   * *Phase 4 (1 000 ➔ 0) :* Ambiance sombre et rouge intégrale, inversion des couleurs.
4. **Persistance des données :** Sauvegarde synchrone du compteur pour survivre au rechargement de page (`F5`) et reconnexion.
5. **Condition de victoire unitaire :** Déclenchement de l'écran final lorsque le compteur atteint 0 clic.

---

## 3. Hors-Périmètre Assumé (Ce que l'application NE FAIT PAS)

Pour préserver le principe clé du CDC (*« Mieux vaut 3 fonctionnalités réellement terminées que 8 ébauchées »*), les éléments suivants ont été **volontairement exclus** du périmètre et coupés dès la conception :

* ❌ **Pas de multijoueur temps réel (WebSockets / synchronisation en direct) :**  
  *Justification :* Trop lourd et source de désynchronisation sur un clicker à haute cadence. Remplacé par un classement asynchrone PostgreSQL performant.
* ❌ **Pas de moteur 3D lourd (Three.js / WebGL complexe) :**  
  *Justification :* L'application s'appuie sur le DOM réel de l'intranet scolaire pour rendre la corruption d'autant plus troublante et garantir 60 FPS sur n'importe quel ordinateur portable.
* ❌ **Pas de monétisation ou micro-transactions réelles :**  
  *Justification :* Les compétences clandestines sont acquises exclusivement via des « points de dérogation » générés par l'activité de clic du joueur (1 pt / 100 clics).
* ❌ **Pas d'auto-clicker natif illimité :**  
  *Justification :* Un auto-clicker sans restriction annulerait la dimension d'épreuve d'endurance. La compétence auto-clicker clandestine est strictement plafonnée à 1 clic/seconde, et un cooldown matériel de 40 ms bloque les scripts bots extérieurs.
* ❌ **Pas de dépendance obligatoire à une connexion Internet permanente :**  
  *Justification :* L'application bascule automatiquement en mode autonome (stockage local `localStorage` + `sessionStorage`) si la base de données PostgreSQL ou Docker n'est pas démarrée, évitant tout écran blanc ou blocage.

---

## 4. Comparaison avec la Spécification Manuscrite (Séance 1)

Conformément à la Phase 2 de l'atelier de la Séance 3, la spécification finale a été confrontée à la note manuscrite rédigée à la main en Séance 1 ([Consulter l'archive manuscrite sur le Drive](https://drive.google.com/drive/folders/1WAfuMSQSLGPTZRQ_6omjmYFI0jafCaW9?usp=drive_link)).

### A. Ce que nous avions oublié sur la feuille manuscrite :
1. **La sanctuarisation de la lisibilité :** Nous n'avions pas anticipé qu'en Phase 4, les effets de glitch recouvriraient le compteur lui-même et le bouton de déconnexion, rendant le jeu impossible à terminer.
2. **Le cooldown matériel de clic :** La spécification papier ne mentionnait pas de plafond de cadence ; sans lui, un joueur avec un script pouvait descendre 1 million de clics en 3 secondes et faire crasher le moteur CSS.
3. **La gestion de la résilience serveur déconnecté :** La note initiale supposait que la base de données serait toujours joignable, sans prévoir de mécanisme de bascule locale transparente.

### B. Ce que l'IA avait oublié ou mal modélisé :
1. **La dramaturgie du premier clic :** L'IA proposait de démarrer les glitchs immédiatement et violemment. Nous avons imposé un pacing subtil : un premier bug mineur sur le bouton déconnexion, puis une accalmie complète jusqu'à 700 000 clics pour préserver l'illusion.
2. **L'interactivité du Boss Satan (666 666) :** L'IA avait fait disparaître Satan automatiquement après un timer passif de 3 secondes. Nous avons exigé un combat au clic (5 clics de bannissement consécutifs) et une explosion animée.
3. **La jouabilité des mini-jeux de plateforme :** L'IA avait codé des lasers horizontaux impossibles à franchir et des plateformes friables ne réapparaissant jamais. Nous avons exigé une trajectoire verticale et un respawn automatique après 1,4 s.
4. **La fin contemplative (Fin Zen) :** L'IA avait omis d'interrompre le timer si le joueur cliquait ; nous avons exigé 10 secondes d'inactivité totale et paisible à moins de 10 clics restants pour débloquer l'émoji géant.

---

## 5. Modèle Conceptuel et Logique de Données (MCD / MLD)

La persistance des données repose sur **PostgreSQL 16**, conteneurisé sous Docker, avec le schéma relationnel suivant :

```mermaid
erDiagram
    USERS ||--o| GAME_PROGRESS : "possede (1:1)"
    USERS ||--o{ SCORES : "enregistre (1:N)"
    USERS ||--o{ CSRF_TOKENS : "securise (1:N)"

    USERS {
        bigint id PK
        varchar email UK "Validation RFC & domaine"
        varchar firebase_uid UK "Identifiant Google OAuth"
        varchar password_hash "Bcrypt cost 12"
        varchar username "Nom affiche"
        varchar role "CHECK in ('admin', 'student')"
        timestamp created_at
        timestamp first_login_at
        timestamp last_login_at
        int login_attempts "Protection brute-force"
        timestamp locked_until "Verrouillage temporaire"
    }

    GAME_PROGRESS {
        bigint id PK
        bigint user_id FK "Cascade on delete"
        int counter "Valeur de 999 999 a 0"
        int total_clicks "Total clics effectues"
        int total_malus "Nombre de penalites"
        timestamp game_started_at
        timestamp game_ended_at
        varchar ending_type "classic, patient, achievements, etc."
        jsonb achievements "Tableau des succes deverrouilles"
        timestamp reset_at "Date de reinitialisation admin"
    }

    SCORES {
        bigint id PK
        bigint user_id FK "Cascade on delete"
        int time_seconds "Duree de la partie"
        int total_clicks "Volume de clics"
        int total_malus "Penalites subies"
        int composite_score "Score mathematique de performance"
        varchar ending_type "Type de fin atteinte"
        timestamp achieved_at
    }

    CSRF_TOKENS {
        bigint id PK
        varchar token UK "Jeton cryptographique 64 car"
        bigint user_id FK "Cascade on delete"
        timestamp created_at
    }
```

### Règles d'intégrité et contraintes techniques :
1. **Unicité stricte (`UNIQUE`) :** L'adresse email et l'identifiant Firebase UID sont uniques. Impossible d'avoir deux profils sur la même adresse.
2. **Contrainte de rôle (`CHECK`) :** Le champ `role` est restreint par contrainte SQL aux valeurs `'admin'` et `'student'`.
3. **Suppression en cascade (`ON DELETE CASCADE`) :** La suppression d'un compte utilisateur purge automatiquement sa progression, ses scores et ses jetons de sécurité associés.
4. **Indexation de performance :** Index sur `user_id`, `email`, et `composite_score` pour garantir un chargement du classement général sous les 10 ms.

