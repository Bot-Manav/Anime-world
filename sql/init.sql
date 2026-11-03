-- Runs automatically the first time the database container starts.
-- (POSTGRES_DB, the "anime_users" database, is already created by the image.)

CREATE TABLE IF NOT EXISTS users (
  id         SERIAL PRIMARY KEY,
  username   VARCHAR(20)  NOT NULL UNIQUE,
  email      VARCHAR(255) NOT NULL UNIQUE,
  password   VARCHAR(255) NOT NULL,
  created_at TIMESTAMPTZ  NOT NULL DEFAULT now()
);

-- One row per user per anime. "Continue watching" uses the most recently updated row.
CREATE TABLE IF NOT EXISTS watch_progress (
  user_id        INTEGER      NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  anime_name     VARCHAR(100) NOT NULL,
  episode_number INTEGER      NOT NULL CHECK (episode_number > 0),
  updated_at     TIMESTAMPTZ  NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, anime_name)
);

CREATE INDEX IF NOT EXISTS watch_progress_recent ON watch_progress (user_id, updated_at DESC);
