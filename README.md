# Anime World

Interactive anime catalog and watch-progress demo built with PHP 8.3, PostgreSQL 16, Apache, and vanilla JavaScript — featuring scroll-scrubbed canvas backgrounds, mood-reactive UI states, and per-series intro effects. **Demo project:** episodes use placeholder MP4 videos.

## Problem

Static media catalog demos often feel flat and disconnected from user state. Anime World explores a lightweight, framework-free web app that pairs a containerized PHP + PostgreSQL backend (accounts, sessions, watch progress) with a responsive, mood-driven visual layer that reacts directly to user actions and errors.

## What It Really Does

All features below are verified directly in the repository source code:

- **24-series catalog across 5 categories** (`Action`, `Adventure`, `Thriller`, `Sci-Fi`, `Romance`) defined in `includes/anime.php`, with live search, autocomplete suggestions, and category filter chips (`assets/js/home.js`).
- **Scroll-scrubbed frame background & 3 mood states** (`data-mood="neutral | joy | serious"`) driven by `assets/js/world.js` using pre-rendered WebP frame sequences (desktop and `-m` mobile sets):
  - `neutral`: 240 desktop / 120 mobile frames (scroll-driven lantern street intro on `index.php`).
  - `joy`: 120 desktop / 60 mobile frames (triggered on account creation: lantern wishes, pop-a-lantern counter, click confetti).
  - `serious`: 120 desktop / 60 mobile frames (triggered on input errors, system errors, failed requests, or script errors; typing again calms it back to `neutral`).
  - Honors `prefers-reduced-motion` and uses static stills (`still-neutral.webp`, `still-joy.webp`, `still-serious.webp`) on auth pages.
- **Per-series click transitions & intro videos** (`assets/js/effects.js`): clicking any card plays one of the live canvas/CSS layers (`shake`, `flash`, `slash`, `glitch`, `rings`, `spray`, `vignette`, `petals`, `scan`, `invert`, `warp`). Four series (`attack-on-titan`, `one-piece`, `dragon-ball`, `death-note`) include local MP4 intro clips in `assets/fx/` with timed cues in `CUES`.
- **Accounts & profile** (`register.php`, `login.php`, `logout.php`, `profile.php`): registration validates username (`[A-Za-z0-9_]{3,20}`), email, and password length (min 8); profile displays email, member-since date, and last watched series/episode.
- **Watch page & progress tracking** (`watch.php`, `save_progress.php`, `get_progress.php`, `assets/js/watch.js`): requires login, groups episodes into 2 seasons × 5 episodes, saves the current episode number per user/series via `POST save_progress.php` (upsert on `(user_id, anime_name)`), and surfaces a "Continue watching" prompt on `index.php` via `get_progress.php`. **Note:** episode playback uses external placeholder MP4 URLs (`w3schools.com/html/mov_bbb.mp4` and `movie.mp4`), not full episodes.
- **Optional debug preview** (`APP_DEBUG=true`): renders a bottom-left mood switcher and enables `register.php?preview=success`. Disabled by default (`APP_DEBUG=false`).

## Screenshots

No screenshots were captured on this verification host (PHP and Docker were unavailable to render the app locally). No external or unverified image links are included.

## Tech Stack

- **Backend:** PHP 8.3 with Apache (`php:8.3-apache`), `pdo_pgsql`, `mod_headers`, and `php.ini-production`
- **Database:** PostgreSQL 16 (`postgres:16-alpine`), initialized from `sql/init.sql` *(note: `sql/schema.sql` is a legacy MySQL schema file not used by the Docker setup)*
- **Frontend:** Vanilla JavaScript (`world.js`, `effects.js`, `home.js`, `auth.js`, `watch.js`), plain CSS (`assets/css/world.css`), Google Fonts (`Shippori Mincho B1`, `Zen Kaku Gothic New`)
- **Containerization:** Docker & Docker Compose (`Dockerfile`, `docker-compose.yml`, `docker/apache.conf`)

## Folder Map

- `index.php`, `login.php`, `register.php`, `watch.php`, `profile.php`, `logout.php` — server-rendered pages
- `save_progress.php`, `get_progress.php` — authenticated JSON endpoints for watch progress
- `includes/` — `config.php` (env loading), `db.php` (PDO PostgreSQL), `helpers.php` (session, CSRF, escaping, redirects), `layout.php` (shared header/footer/debug switcher), `anime.php` (24-title catalog)
- `assets/css/world.css` — layout, theme tokens, mood styling, and animations
- `assets/js/` — `world.js`, `effects.js`, `home.js`, `auth.js`, `watch.js`
- `assets/frames/` — WebP frame sets (`home`, `joy`, `serious`, plus `-m` mobile sets) and static mood stills
- `assets/fx/` — intro videos and first-frame WebP thumbnails (`attack-on-titan`, `death-note`, `dragon-ball`, `one-piece`)
- `assets/img/` — site logo (`logo.webp`) and 24 series posters plus fallback (`posters/`)
- `sql/init.sql` — PostgreSQL schema mounted by `docker-compose.yml` on first start
- `sql/schema.sql` — legacy MySQL schema (for phpMyAdmin / `mysql -u root < sql/schema.sql`; **not** used by Docker)
- `Dockerfile`, `docker-compose.yml`, `docker/apache.conf` — container build, orchestration, and Apache config
- `.env.example`, `.dockerignore`, `.gitignore` — configuration template and ignore rules

**Repository size:** ~31 MB (excluding `.git`, 785 files), mainly static media assets: `.webp` frames/stills (~19.2 MB, 728 files), `.mp4` intro videos (~10.2 MB, 4 files), and `.jpg` posters (~1.4 MB, 24 files).

## Setup & Environment Variables

### Running with Docker Compose

1. Install Docker Desktop (with Docker Compose).
2. *(Optional)* Copy `.env.example` to `.env` to override defaults:
   ```bash
   cp .env.example .env
   ```
3. Build and start the stack:
   ```bash
   docker compose up --build
   ```
4. Open `http://localhost:8080`.
   - `web`: PHP 8.3 + Apache (`pdo_pgsql`) exposed on `${PORT:-8080}`
   - `db`: PostgreSQL 16 (`postgres:16-alpine`), **not** exposed on the host; tables created from `sql/init.sql` on first start and persisted in the `pgdata` volume
5. Stop with `Ctrl+C`, or run `docker compose down -v` to remove the database volume and reset all accounts/progress.

### Environment Variables

Defined in `.env.example` and read via `docker-compose.yml` / `includes/config.php`:

| Variable | Default | Notes |
|---|---|---|
| `PORT` | `8080` | Host port mapped to Apache port 80 in `web`. |
| `DB_NAME` | `anime_users` | PostgreSQL database name. |
| `DB_USER` | `anime` | PostgreSQL user. |
| `DB_PASS` | `anime_dev_password` (Compose/PHP fallback) | Local-dev default only. `.env.example` sets a placeholder — **override with a strong password outside local dev**. Changing `DB_PASS` after first start requires `docker compose down -v`. |
| `APP_DEBUG` | `false` | Defaults to `false` in `.env.example`, `docker-compose.yml`, and `includes/config.php`. Set `true` only locally to enable the mood switcher and `register.php?preview=success`. |

### Verification Status on This Host

- **Not executed here:** `php` runtime (`php -l`) and Docker were not installed on the verification host, so `docker compose up` and live HTTP/PHP flows were not run here.
- **Passed here:** `node --check assets/js/watch.js` and static Python pattern/secret checks passed during the `cleanup/recruiter-ready` verification pass.

## Adding Content or Media

### Adding a series or intro video

1. Add an entry in `includes/anime.php` (`fx` selects the live layer: `shake`, `flash`, `slash`, `glitch`, `rings`, `spray`, `vignette`, `petals`, `scan`, `invert`, `warp`).
2. Place the poster at `assets/img/posters/<slug>.jpg`.
3. For a video intro, place `assets/fx/<slug>.mp4` and a first-frame `assets/fx/<slug>.webp`, set the last argument in `includes/anime.php` to `true`, and optionally add timed entries to `CUES` in `assets/js/effects.js`.

### Replacing a mood frame set

```bash
ffmpeg -i serious.mp4 -vf "fps=12,scale=960:-2" -c:v libwebp -quality 68 assets/frames/serious/f_%04d.webp
ffmpeg -i serious.mp4 -vf "fps=6,scale=640:-2"  -c:v libwebp -quality 64 assets/frames/serious-m/f_%04d.webp
```

Copy one frame to `assets/frames/still-serious.webp` (used on login/register). Frame counts are configured at the top of `assets/js/world.js` (`home`: 240 / 120, `joy`: 120 / 60, `serious`: 120 / 60).

## Security Notes

### Controls Present in Code

- PDO prepared statements with `PDO::ATTR_EMULATE_PREPARES => false` (`includes/db.php`).
- Password hashing with `password_hash(..., PASSWORD_DEFAULT)` and verification via `password_verify()`.
- Output escaping via `e()` (`htmlspecialchars` with `ENT_QUOTES | ENT_SUBSTITUTE`, UTF-8) and `JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT` when embedding `window.WATCH` in `watch.php`.
- Session ID regeneration (`session_regenerate_id(true)`) on login and registration.
- `HttpOnly` and `SameSite=Lax` session cookies; uniform login error message to avoid username enumeration.
- Local-only redirect allowlist (`safe_next()`) on `login.php`.
- `includes/` denied from direct web access and `php.ini-production` enabled (database errors logged server-side, never shown to visitors).
- PostgreSQL port not published outside the Docker network.

### Hardening Changes Applied on `cleanup/recruiter-ready`

- **CSRF on watch-progress endpoint:** `save_progress.php` now verifies `csrf_ok()`, accepting the token via either the `X-CSRF-Token` request header or the `csrf` form body field. `watch.php` exposes the token in `window.WATCH.csrf` and `assets/js/watch.js` sends both.
- **Safe debug default:** `APP_DEBUG` now defaults to `false` in `docker-compose.yml` and `.env.example` (matching `includes/config.php`).
- **Apache security headers & baseline CSP:** `docker/apache.conf` sets `ServerTokens Prod`, `ServerSignature Off`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy: camera=(), microphone=(), geolocation=()`, and a baseline `Content-Security-Policy: base-uri 'self'; object-src 'none'; form-action 'self'; frame-ancestors 'none'`.
- **HTTPS-conditional `Secure` cookie flag:** `includes/helpers.php` sets `'secure' => (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off')` on session cookies.

### Trade-offs & Deferred Hardening

- **Full `script-src` CSP deferred:** An inline `<script>` block (`watch.php`) and inline `onerror` image fallback handlers (`index.php`, `watch.php`) remain in place, so `script-src` is not yet restricted in CSP.
- **Session-scoped login throttling:** `login.php` limits failed logins to 8 per 5 minutes inside `$_SESSION['login_fails']`. This can be bypassed by discarding session cookies; add IP/account-based throttling before public exposure.
- **Reverse-proxy HTTPS detection:** The `Secure` cookie flag checks `$_SERVER['HTTPS']` directly. If deployed behind a TLS-terminating proxy, ensure HTTPS state is forwarded and recognized by Apache/PHP.
- **Local-dev DB password fallback:** `docker-compose.yml` and `includes/config.php` still default `DB_PASS` to `anime_dev_password` for zero-config local starts; always override `DB_PASS` in `.env` outside local development.

## Known Limitations

- **Placeholder episode videos:** `watch.php` streams two external `w3schools.com` demo MP4s for every series and episode.
- **Episode-level tracking only:** `watch_progress` stores only the most recently selected episode number per series, not playback timestamps.
- **No password reset or email verification:** Accounts support registration, login, logout, and basic profile display only.
- **Legacy schema file in repo:** `sql/schema.sql` targets MySQL and is not kept in sync with the Docker/PostgreSQL setup (`sql/init.sql`).
- **Large media footprint:** ~31 MB of committed static `.webp`/`.mp4`/`.jpg` assets.
- **No automated PHP test suite & untested runtime here:** No unit/integration tests are included, and PHP/Docker were unavailable on this verification host.

## My Role & Team

Solo project authored by **Dedakiya Manavkumar Divyeshbhai** (`Bot-Manav`).

## License

Provided under the [MIT License](LICENSE).
