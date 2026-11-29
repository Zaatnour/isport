# Backlog par feature

Chaque feature a son fichier dans `docs/features/` et son module dans `backend/` et `frontend/`.

| # | Feature | US | SP | Module code | Dépend de | Fichier |
|---|---|---|---|---|---|---|
| 01 | Authentification | US-01 à US-04 (4) | 14 | `auth` | aucune (à faire en premier) | [features/01-authentification.md](features/01-authentification.md) |
| 02 | Gestion des événements | US-05 à US-07 (3) | 11 | `event` | 01 Authentification | [features/02-gestion-evenements.md](features/02-gestion-evenements.md) |
| 03 | Consultation & recherche | US-08 à US-11 (4) | 18 | `event` | 01, 02 | [features/03-consultation-recherche.md](features/03-consultation-recherche.md) |
| 04 | Participation | US-12 à US-15 (4) | 14 | `participation` | 01, 02, 03 | [features/04-participation.md](features/04-participation.md) |
| 05 | Communication & notifications | US-16 à US-18 (3) | 16 | `communication` | 01, 02, 04 | [features/05-communication-notifications.md](features/05-communication-notifications.md) |
| 06 | Profil & suivi d'activité | US-19 à US-23 (5) | 19 | `profile` | 01, 04 (historique et stats lisent `activity_log`) | [features/06-profil.md](features/06-profil.md) |
| 07 | Personnalisation | US-24 à US-25 (2) | 8 | `preferences` | 01, 02, 03 | [features/07-personnalisation.md](features/07-personnalisation.md) |

## Vue par sprint (si besoin)

| Sprint | Objectif | US |
|---|---|---|
| 1 | Inscription, connexion, création et liste d'événements | US-01, US-02, US-03, US-05, US-06, US-08 |
| 2 | Détails, recherche, rejoindre/quitter, places restantes | US-04, US-09, US-10, US-12, US-13, US-14 |
| 3 | Carte, chat, notifications, rejoindre depuis la recherche | US-11, US-15, US-16, US-17 |
| 4 | Annulation, profil, mot de passe, photo, historique | US-07, US-18, US-19, US-20, US-21, US-22 |
| 5 | Statistiques et personnalisation (sports préférés) | US-23, US-24, US-25 |

Total : 25 US, 100 SP. Une feature peut s'étaler sur plusieurs sprints (ex. Authentification : sprints 1 et 2).
