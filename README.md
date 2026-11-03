# Anime World (3D, Docker + PostgreSQL)

## Start
Install Docker Desktop, then in this folder run:

    docker compose up

Open http://localhost:8080. The first start builds the image and creates the database
automatically (about two minutes). Stop with Ctrl+C. Run it in the background with `docker compose up -d`.

Reset everything, including accounts: `docker compose down -v`

## What runs
- `web`: PHP 8.3 + Apache with the PDO PostgreSQL driver
- `db`: PostgreSQL 16, tables created from `sql/init.sql` on first start, data kept in the `pgdata` volume
The database is not exposed outside Docker.

## Settings (all optional)
Copy `.env.example` to `.env` to change the port, database password, or `APP_DEBUG`.
Before publishing: set a strong `DB_PASS` and `APP_DEBUG=false`. With debug on, a mood switcher shows
bottom-left and `register.php?preview=success` previews the celebration.
Changing `DB_PASS` after the first start requires `docker compose down -v` (the old password is stored in the volume).

## Moods
`<html data-mood="neutral | joy | serious">` drives colors, shapes, motion, frame set and particles.
- joy: after a successful sign-up (lantern wishes, pop lanterns, click for confetti)
- serious: any input error, system error, failed request or script error. Typing again calms it.

## Folder map
- `index.php`, `login.php`, `register.php`, `watch.php`, `profile.php`, `logout.php`
- `save_progress.php`, `get_progress.php` (JSON)
- `includes/` config (reads environment), db (PDO), helpers, layout, `anime.php` (the catalog)
- `assets/frames/` home, joy, serious frame sets (desktop, plus `-m` for phones)
- `assets/fx/` intro videos (Dragon Ball, One Piece, Attack on Titan, Death Note)
- `assets/js/` `world.js` background engine, `effects.js` click effects, `home.js`, `auth.js`, `watch.js`
- `Dockerfile`, `docker-compose.yml`, `docker/apache.conf`, `sql/init.sql`

After changing any file, rebuild with `docker compose up --build`.

## Adding a series or an intro video
1. Add a line in `includes/anime.php`. `fx` picks the live layer:
   shake, flash, slash, glitch, rings, spray, vignette, petals, scan, invert, warp.
2. Put the poster at `assets/img/posters/<slug>.jpg`.
3. For a video: save `assets/fx/<slug>.mp4` (and a first-frame `<slug>.webp`), set the last argument to `true`,
   and optionally add timed cues for `<slug>` in `CUES` inside `assets/js/effects.js`.

## Replacing a mood video
    ffmpeg -i serious.mp4 -vf "fps=12,scale=960:-2" -c:v libwebp -quality 68 assets/frames/serious/f_%04d.webp
    ffmpeg -i serious.mp4 -vf "fps=6,scale=640:-2"  -c:v libwebp -quality 64 assets/frames/serious-m/f_%04d.webp
Copy one frame to `assets/frames/still-serious.webp` (used on login and register). Frame counts are at the
top of `assets/js/world.js`. The same pattern works for joy (120 and 60 frames) and home (240 and 120).

## Security notes
Prepared statements, password hashing, CSRF token on forms, session ID regenerated on login,
no raw database errors shown, one message for any login failure, redirects limited to local pages,
`includes/` blocked from direct web access.
