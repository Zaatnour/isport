# Architecture

```
Navigateur ── HTTP ──> React (Vite :5173) ── REST + JSON + JWT ──> Spring Boot (:8080) ── JPA/Hibernate ──> PostgreSQL (:5432)
```

Backend en couches (chaque couche ne parle qu'à celle du dessous) :

**Sécurité** (Spring Security, JWT) → **Contrôleurs** (API REST) → **Services** (règles métier) → **Repositories** (Spring Data JPA) → **PostgreSQL**

## Tables prévues
`users`, `sports`, `user_favorite_sports`, `events`, `participations`, `messages`, `notifications`, `activity_log` (traçabilité : CREATE / JOIN / LEAVE).
