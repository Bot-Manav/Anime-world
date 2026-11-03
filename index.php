<?php
require_once __DIR__ . '/includes/layout.php';
require_once __DIR__ . '/includes/anime.php';

$catalog = anime_catalog();
$user    = $_SESSION['username'] ?? null;

page_start('Anime World | Anime, lit by lantern', ['body' => 'is-home', 'active' => 'home']);
?>
<div class="loader" id="loader" role="status" aria-live="polite">
  <div class="loader-box">
    <span class="loader-title">Anime World</span>
    <span class="loader-bar"><b id="loaderBar"></b></span>
  </div>
</div>
<div class="progress" id="progress" aria-hidden="true"></div>

<main>
  <section id="story" aria-label="Introduction">
    <div class="stage">
      <div class="shade" aria-hidden="true"></div>

      <div class="chapter" data-in="-0.1" data-out="0.2">
        <h1>Anime World</h1>
        <p class="kicker">Step into the lantern street.</p>
        <p>24 series across action, adventure, thriller, sci-fi and romance. Scroll to walk toward the gate.</p>
        <div class="row">
          <a class="btn primary" href="#catalog">Browse anime</a>
          <?php if ($user): ?>
            <a class="btn ghost" href="#continue">Continue watching</a>
          <?php else: ?>
            <a class="btn ghost" href="register.php">Create account</a>
          <?php endif; ?>
        </div>
      </div>

      <div class="chapter" data-in="0.26" data-out="0.5">
        <h2>Every poster opens its own scene.</h2>
        <p>Click a series and a short intro plays first: a beam of energy, a tidal wave, a trembling wall.</p>
      </div>

      <div class="chapter" data-in="0.56" data-out="0.78">
        <h2>The street reacts to you.</h2>
        <p>Create an account and the whole place lights up. Hit an error and it goes quiet and grey.</p>
      </div>

      <div class="chapter" data-in="0.84" data-out="1.2">
        <h2>Pick a series. Walk through the gate.</h2>
        <div class="row"><a class="btn primary" href="#catalog">See the catalog</a></div>
      </div>

      <div class="hint" id="hint" aria-hidden="true"><span>Scroll</span><i></i></div>
    </div>
  </section>

  <section id="catalog" class="catalog" aria-labelledby="catalogTitle">
    <div class="catalog-head">
      <h2 id="catalogTitle">Browse anime</h2>
      <div class="search">
        <label class="sr" for="search-input">Search anime</label>
        <input id="search-input" type="search" placeholder="Search anime..." autocomplete="off" aria-controls="suggestions">
        <ul id="suggestions" class="suggestions" hidden></ul>
      </div>
    </div>

    <div id="continue" class="continue" data-user="<?= $user ? '1' : '0' ?>" hidden></div>

    <div class="chips" role="group" aria-label="Filter by category">
      <button type="button" class="chip is-active" data-filter="all">All</button>
      <?php foreach (array_keys($catalog) as $cat): ?>
        <button type="button" class="chip" data-filter="<?= e($cat) ?>"><?= e($cat) ?></button>
      <?php endforeach; ?>
    </div>

    <p class="empty" id="empty" hidden>Nothing matches that search.</p>

    <?php foreach ($catalog as $category => $list): ?>
    <section class="shelf" data-category="<?= e($category) ?>">
      <h3><?= e($category) ?></h3>
      <div class="grid">
        <?php foreach ($list as $a): ?>
        <a class="card" href="watch.php?anime=<?= e($a['slug']) ?>&amp;episode=1"
           data-slug="<?= e($a['slug']) ?>" data-title="<?= e($a['title']) ?>" data-fx="<?= e($a['fx']) ?>"
           data-color="<?= e($a['color']) ?>" data-video="<?= $a['video'] ? '1' : '0' ?>"
           data-name="<?= e(strtolower($a['title'])) ?>">
          <div class="poster">
            <img src="assets/img/posters/<?= e($a['slug']) ?>.jpg" alt="" loading="lazy" onerror="this.onerror=null;this.src='assets/img/posters/default.png'">
            <?php if ($a['video']): ?><span class="badge">Cinematic intro</span><?php endif; ?>
          </div>
          <div class="meta">
            <h4><?= e($a['title']) ?></h4>
            <p><?= e($a['genres']) ?></p>
          </div>
        </a>
        <?php endforeach; ?>
      </div>
    </section>
    <?php endforeach; ?>
  </section>
</main>

<footer class="site-footer">
  <span>Anime World</span>
  <span>Demo project. Episodes use placeholder videos.</span>
</footer>

<?php page_end(['effects', 'home']); ?>
