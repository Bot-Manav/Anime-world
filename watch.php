<?php
require_once __DIR__ . '/includes/layout.php';
require_once __DIR__ . '/includes/anime.php';
require_once __DIR__ . '/includes/db.php';

require_login();

$anime = anime_find((string)($_GET['anime'] ?? ''));
if (!$anime) {
    http_response_code(404);
    page_start('Not found | Anime World', ['mood' => 'serious', 'body' => 'is-auth']);
    ?>
<main class="auth-wrap">
  <section class="panel" aria-labelledby="nf">
    <p class="eyebrow">Error 404</p>
    <h1 id="nf">Series not found</h1>
    <p class="lede">That title is not in the catalog.</p>
    <a class="btn primary big" href="index.php#catalog">Back to catalog</a>
  </section>
</main>
<?php
    page_end(['auth']);
    exit;
}

$current = max(1, (int)($_GET['episode'] ?? 1));

// Placeholder videos. Replace with your own file URLs per series and episode.
$demo    = ['https://www.w3schools.com/html/mov_bbb.mp4', 'https://www.w3schools.com/html/movie.mp4'];
$seasons = 2;
$perSeason = 5;

page_start($anime['title'] . ' | Anime World', ['body' => 'is-watch']);
?>
<main class="watch-wrap">
  <section class="panel wide" aria-labelledby="wt">
    <div class="watch-head">
      <img class="watch-poster" src="assets/img/posters/<?= e($anime['slug']) ?>.jpg" alt="" onerror="this.onerror=null;this.src='assets/img/posters/default.png'">
      <div>
        <p class="eyebrow"><?= e($anime['genres']) ?></p>
        <h1 id="wt"><?= e($anime['title']) ?></h1>
        <label class="field inline">Season
          <select id="season-select">
            <?php for ($s = 1; $s <= $seasons; $s++): ?>
              <option value="<?= $s ?>"<?= (int)ceil($current / $perSeason) === $s ? ' selected' : '' ?>>Season <?= $s ?></option>
            <?php endfor; ?>
          </select>
        </label>
      </div>
    </div>

    <?php for ($s = 1; $s <= $seasons; $s++): ?>
    <div class="episodes" data-season="<?= $s ?>" <?= (int)ceil($current / $perSeason) === $s ? '' : 'hidden' ?>>
      <?php for ($i = 1; $i <= $perSeason; $i++):
          $ep  = ($s - 1) * $perSeason + $i;
          $src = $demo[($ep - 1) % count($demo)];
      ?>
      <button type="button" class="episode<?= $ep === $current ? ' is-now' : '' ?>"
              data-episode="<?= $ep ?>" data-src="<?= e($src) ?>">
        <span class="ep-num">Episode <?= $ep ?></span>
        <span class="ep-sub">Season <?= $s ?></span>
        <?php if ($ep === $current): ?><span class="now">Now watching</span><?php endif; ?>
      </button>
      <?php endfor; ?>
    </div>
    <?php endfor; ?>
  </section>
</main>

<div class="player" id="player" hidden role="dialog" aria-modal="true" aria-label="Video player">
  <video id="player-video" controls playsinline></video>
  <button type="button" class="btn ghost" id="player-close">Close</button>
</div>

<script>window.WATCH = { title: <?= json_encode($anime['title'], JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT) ?>, autoplay: <?= isset($_GET['episode']) ? 'true' : 'false' ?>, current: <?= (int)$current ?>, csrf: <?= json_encode(csrf_token(), JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT) ?> };</script>
<?php page_end(['auth', 'watch']); ?>
