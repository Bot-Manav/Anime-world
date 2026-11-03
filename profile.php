<?php
require_once __DIR__ . '/includes/layout.php';
require_once __DIR__ . '/includes/anime.php';
require_once __DIR__ . '/includes/db.php';

require_login();

$email = null; $since = null; $last = null; $dbDown = false;
$pdo = db();
if (!$pdo) {
    $dbDown = true;
} else {
    $uid = (int)$_SESSION['user_id'];
    try {
        $st = $pdo->prepare('SELECT email, created_at FROM users WHERE id = :id');
        $st->execute([':id' => $uid]);
        if ($row = $st->fetch()) {
            $email = $row['email'];
            $since = $row['created_at'];
        }
        $st = $pdo->prepare('SELECT anime_name, episode_number FROM watch_progress WHERE user_id = :id ORDER BY updated_at DESC LIMIT 1');
        $st->execute([':id' => $uid]);
        $last = $st->fetch() ?: null;
    } catch (PDOException $e) {
        error_log('Anime World: profile query failed: ' . $e->getMessage());
        $dbDown = true;
    }
}
$lastAnime = $last ? anime_find($last['anime_name']) : null;

page_start('Profile | Anime World', ['mood' => $dbDown ? 'serious' : 'neutral', 'body' => 'is-auth', 'active' => 'profile']);
?>
<main class="auth-wrap">
  <section class="panel" aria-labelledby="pt">
    <p class="eyebrow">Your profile</p>
    <h1 id="pt">Hello, <?= e($_SESSION['username']) ?></h1>
    <?php if ($dbDown): ?>
      <div class="alert" role="alert"><strong>System error 503</strong><span>The database is not responding. Profile details are unavailable.</span></div>
    <?php else: ?>
      <dl class="facts">
        <dt>Username</dt><dd><?= e($_SESSION['username']) ?></dd>
        <dt>Email</dt><dd><?= e($email ?? 'Not available') ?></dd>
        <dt>Member since</dt><dd><?= e($since ? date('j M Y', strtotime($since)) : 'Not available') ?></dd>
        <dt>Last watched</dt>
        <dd>
          <?php if ($last && $lastAnime): ?>
            <a href="watch.php?anime=<?= e($lastAnime['slug']) ?>&amp;episode=<?= (int)$last['episode_number'] ?>"><?= e($lastAnime['title']) ?>, episode <?= (int)$last['episode_number'] ?></a>
          <?php else: ?>
            Nothing yet
          <?php endif; ?>
        </dd>
      </dl>
    <?php endif; ?>
    <div class="row">
      <a class="btn primary" href="index.php#catalog">Browse anime</a>
      <a class="btn ghost" href="logout.php">Log out</a>
    </div>
  </section>
</main>
<?php page_end(['auth']); ?>
