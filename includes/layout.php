<?php
require_once __DIR__ . '/helpers.php';

function page_start(string $title, array $o = []): void
{
    $mood = $o['mood'] ?? 'neutral';
    $body = $o['body'] ?? '';
    $desc = $o['desc'] ?? 'Anime World: watch anime across action, adventure, thriller, sci-fi and romance.';
    ?>
<!doctype html>
<html lang="en" data-mood="<?= e($mood) ?>">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title><?= e($title) ?></title>
<meta name="description" content="<?= e($desc) ?>">
<link rel="icon" href="assets/img/logo.webp">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Shippori+Mincho+B1:wght@600;800&family=Zen+Kaku+Gothic+New:wght@400;500;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="assets/css/world.css">
</head>
<body class="<?= e($body) ?>">
<canvas id="world" aria-hidden="true"></canvas>
<div class="world-dim" aria-hidden="true"></div>
<canvas id="world-fx" aria-hidden="true"></canvas>
<?php site_header($o['active'] ?? ''); ?>
<?php
}

function site_header(string $active = ''): void
{
    $user = $_SESSION['username'] ?? null;
    ?>
<header class="site-header">
  <a class="brand" href="index.php" aria-label="Anime World home"><span class="brand-mark" aria-hidden="true"></span>Anime World</a>
  <nav aria-label="Main">
    <a class="nav-link<?= $active === 'home' ? ' is-active' : '' ?>" href="index.php">Home</a>
    <a class="nav-link" href="index.php#catalog">Browse</a>
    <a class="nav-link" href="index.php#continue">Continue</a>
    <?php if ($user): ?>
      <a class="nav-link<?= $active === 'profile' ? ' is-active' : '' ?>" href="profile.php"><?= e($user) ?></a>
      <a class="btn ghost small" href="logout.php">Log out</a>
    <?php else: ?>
      <a class="nav-link<?= $active === 'login' ? ' is-active' : '' ?>" href="login.php">Log in</a>
      <a class="btn primary small" href="register.php">Create account</a>
    <?php endif; ?>
  </nav>
</header>
<?php
}

function page_end(array $scripts = []): void
{
    if (APP_DEBUG) {
        ?>
<div class="mood-debug" role="group" aria-label="Mood preview">
  <span>Mood</span>
  <button type="button" data-set-mood="neutral">Neutral</button>
  <button type="button" data-set-mood="joy">Joy</button>
  <button type="button" data-set-mood="serious">Serious</button>
</div>
<?php
    }
    ?>
<script src="assets/js/world.js"></script>
<?php foreach ($scripts as $s): ?>
<script src="assets/js/<?= e($s) ?>.js"></script>
<?php endforeach; ?>
</body>
</html>
<?php
}
