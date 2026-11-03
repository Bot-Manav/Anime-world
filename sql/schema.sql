-- Anime World database. Import in phpMyAdmin or: mysql -u root < sql/schema.sql
CREATE DATABASE IF NOT EXISTS anime_users CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE anime_users;

CREATE TABLE IF NOT EXISTS users (
  id         INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  username   VARCHAR(20)  NOT NULL UNIQUE,
  email      VARCHAR(255) NOT NULL UNIQUE,
  password   VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- One row per user per anime. "Continue watching" uses the most recently updated row.
CREATE TABLE IF NOT EXISTS watch_progress (
  user_id        INT UNSIGNED NOT NULL,
  anime_name     VARCHAR(100) NOT NULL,
  episode_number INT UNSIGNED NOT NULL,
  updated_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id, anime_name),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Upgrading an existing database instead? Run only this:
-- ALTER TABLE watch_progress DROP INDEX user_id, ADD PRIMARY KEY (user_id, anime_name);
-- (the index name may differ; check SHOW INDEX FROM watch_progress;)
