-- =====================================================================
-- iSport : schéma complet PostgreSQL (7 features, US-01 à US-25)
-- À exécuter UNE SEULE FOIS sur une base vide (isport).
-- =====================================================================

-- ---------------------------------------------------------------------
-- 01 Authentification + 06 Profil
-- ---------------------------------------------------------------------
CREATE TABLE users (
  id          BIGSERIAL PRIMARY KEY,
  username    VARCHAR(50)  NOT NULL UNIQUE,
  email       VARCHAR(120) NOT NULL UNIQUE,
  password    VARCHAR(255) NOT NULL,            -- mot de passe haché (BCrypt)
  bio         TEXT,                             -- facultatif (profil)
  photo_url   VARCHAR(255),                     -- chemin/URL de la photo de profil
  created_at  TIMESTAMP NOT NULL DEFAULT NOW()
);

-- ---------------------------------------------------------------------
-- Référentiel des sports (rempli par seed.sql)
-- ---------------------------------------------------------------------
CREATE TABLE sports (
  id    BIGSERIAL PRIMARY KEY,
  name  VARCHAR(50) NOT NULL UNIQUE
);

-- ---------------------------------------------------------------------
-- 02 Gestion des événements + 03 Consultation / recherche
-- Le statut « complet » n'est pas stocké : il se calcule
-- (nombre de participants JOINED >= max_participants).
-- ---------------------------------------------------------------------
CREATE TABLE events (
  id                BIGSERIAL PRIMARY KEY,
  title             VARCHAR(120) NOT NULL,
  sport_id          BIGINT NOT NULL REFERENCES sports(id),
  organizer_id      BIGINT NOT NULL REFERENCES users(id),
  event_date        DATE NOT NULL,
  event_time        TIME NOT NULL,
  location          VARCHAR(255),               -- libellé du lieu (recherche par lieu)
  latitude          DOUBLE PRECISION,           -- carte (US-11)
  longitude         DOUBLE PRECISION,
  max_participants  INT NOT NULL CHECK (max_participants >= 2),
  description       TEXT,
  status            VARCHAR(20) NOT NULL DEFAULT 'ACTIVE'
                    CHECK (status IN ('ACTIVE', 'CANCELLED')),
  cancelled_at      TIMESTAMP,                  -- renseigné à l'annulation (US-07)
  created_at        TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at        TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_events_date   ON events (event_date);
CREATE INDEX idx_events_sport  ON events (sport_id);
CREATE INDEX idx_events_org    ON events (organizer_id);

-- ---------------------------------------------------------------------
-- 04 Participation (rejoindre / quitter)
-- Une seule ligne par (événement, utilisateur) : si l'utilisateur quitte
-- puis rejoint à nouveau, on met à jour la ligne existante.
-- ---------------------------------------------------------------------
CREATE TABLE participations (
  id         BIGSERIAL PRIMARY KEY,
  event_id   BIGINT NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  user_id    BIGINT NOT NULL REFERENCES users(id)  ON DELETE CASCADE,
  status     VARCHAR(20) NOT NULL DEFAULT 'JOINED'
             CHECK (status IN ('JOINED', 'LEFT')),
  joined_at  TIMESTAMP NOT NULL DEFAULT NOW(),
  left_at    TIMESTAMP,
  UNIQUE (event_id, user_id)
);

CREATE INDEX idx_participations_user  ON participations (user_id);
CREATE INDEX idx_participations_event ON participations (event_id);

-- ---------------------------------------------------------------------
-- Traçabilité : chaque création, « rejoindre » et « quitter » est
-- enregistré. L'historique (US-22) et les statistiques (US-23) lisent
-- cette table.
-- ---------------------------------------------------------------------
CREATE TABLE activity_log (
  id          BIGSERIAL PRIMARY KEY,
  user_id     BIGINT NOT NULL REFERENCES users(id)  ON DELETE CASCADE,
  event_id    BIGINT NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  action      VARCHAR(20) NOT NULL
              CHECK (action IN ('CREATED', 'JOINED', 'LEFT')),
  created_at  TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_activity_user ON activity_log (user_id, created_at);

-- ---------------------------------------------------------------------
-- 05 Communication : chat par événement (US-16)
-- ---------------------------------------------------------------------
CREATE TABLE messages (
  id          BIGSERIAL PRIMARY KEY,
  event_id    BIGINT NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  sender_id   BIGINT NOT NULL REFERENCES users(id)  ON DELETE CASCADE,
  content     TEXT NOT NULL,
  created_at  TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_messages_event ON messages (event_id, created_at);

-- ---------------------------------------------------------------------
-- 05 Notifications : nouveau message, mise à jour, annulation (US-17, US-18)
-- user_id = le destinataire. read_at NULL = non lue.
-- ---------------------------------------------------------------------
CREATE TABLE notifications (
  id          BIGSERIAL PRIMARY KEY,
  user_id     BIGINT NOT NULL REFERENCES users(id)  ON DELETE CASCADE,
  event_id    BIGINT REFERENCES events(id) ON DELETE CASCADE,
  type        VARCHAR(30) NOT NULL
              CHECK (type IN ('NEW_MESSAGE', 'EVENT_UPDATED', 'EVENT_CANCELLED')),
  title       VARCHAR(150) NOT NULL,
  body        TEXT,
  created_at  TIMESTAMP NOT NULL DEFAULT NOW(),
  read_at     TIMESTAMP
);

CREATE INDEX idx_notifications_user ON notifications (user_id, read_at);

-- ---------------------------------------------------------------------
-- 07 Personnalisation : sports préférés (US-24, US-25)
-- ---------------------------------------------------------------------
CREATE TABLE user_favorite_sports (
  user_id   BIGINT NOT NULL REFERENCES users(id)  ON DELETE CASCADE,
  sport_id  BIGINT NOT NULL REFERENCES sports(id) ON DELETE CASCADE,
  PRIMARY KEY (user_id, sport_id)
);