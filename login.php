<?php
require_once __DIR__ . '/includes/layout.php';
require_once __DIR__ . '/includes/db.php';

function login_attempt(): array
{
    if (!csrf_ok()) {
        return ['ok' => false, 'type' => 'input', 'message' => 'This page expired. Reload it and try again.', 'code' => 419];
    }
    $now   = time();
    $fails = array_values(array_filter($_SESSION['login_fails'] ?? [], fn($t) => $t > $now - 300));
    if (count($fails) >= 8) {
        return ['ok' => false, 'type' => 'input', 'message' => 'Too many failed attempts. Wait five minutes.', 'code' => 429];
    }

    $u = trim((string)($_POST['username'] ?? ''));
    $p = (string)($_POST['password'] ?? '');
    if ($u === '' || $p === '') {
        return ['ok' => false, 'type' => 'input', 'field' => $u === '' ? 'username' : 'password',
                'message' => 'Enter your username and password.', 'code' => 422];
    }

    $pdo = db();
    if (!$pdo) {
        return ['ok' => false, 'type' => 'system', 'message' => 'The database is not responding. Nothing was changed.', 'code' => 503];
    }
    try {
        $stmt = $pdo->prepare('SELECT id, username, password FROM users WHERE username = :u');
        $stmt->execute([':u' => $u]);
        $row = $stmt->fetch();
    } catch (PDOException $e) {
        error_log('Anime World: login query failed: ' . $e->getMessage());
        return ['ok' => false, 'type' => 'system', 'message' => 'The server could not read the user table.', 'code' => 500];
    }

    // One message for both cases, so the form does not reveal which usernames exist.
    if (!$row || !password_verify($p, $row['password'])) {
        $fails[] = $now;
        $_SESSION['login_fails'] = $fails;
        return ['ok' => false, 'type' => 'input', 'field' => 'password',
                'message' => 'Username or password is incorrect.', 'code' => 401];
    }

    session_regenerate_id(true);
    $_SESSION['user_id']  = (int)$row['id'];
    $_SESSION['username'] = $row['username'];
    unset($_SESSION['login_fails']);
    return ['ok' => true];
}

$next = safe_next($_GET['next'] ?? $_POST['next'] ?? null);
if (logged_in() && $_SERVER['REQUEST_METHOD'] !== 'POST') {
    header('Location: ' . $next);
    exit;
}

$error = null;
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $r = login_attempt();
    if (wants_json()) {
        if ($r['ok']) {
            json_out(['ok' => true, 'next' => $next]);
        }
        json_out($r, $r['code'] ?? 400);
    }
    if ($r['ok']) {
        header('Location: ' . $next);
        exit;
    }
    $error = $r;
}

page_start('Log in | Anime World', ['mood' => $error ? 'serious' : 'neutral', 'body' => 'is-auth', 'active' => 'login']);
$label = $error ? (($error['type'] ?? '') === 'system' ? 'System error ' : 'Input error ') . ($error['code'] ?? '') : '';
?>
<main class="auth-wrap">
  <section class="panel tilt" aria-labelledby="authTitle">
    <p class="eyebrow">Welcome back</p>
    <h1 id="authTitle">Log in</h1>

    <div class="alert" id="alert" role="alert" <?= $error ? '' : 'hidden' ?>>
      <strong id="alert-code"><?= e($label) ?></strong>
      <span id="alert-msg"><?= e($error['message'] ?? '') ?></span>
    </div>

    <form id="auth-form" method="post" action="login.php" novalidate data-kind="login">
      <input type="hidden" name="csrf" value="<?= e(csrf_token()) ?>">
      <input type="hidden" name="next" value="<?= e($next) ?>">
      <label class="field">Username
        <input name="username" autocomplete="username" required value="<?= e($_POST['username'] ?? '') ?>">
      </label>
      <label class="field">Password
        <input type="password" name="password" autocomplete="current-password" required>
      </label>
      <button class="btn primary big" type="submit">Log in</button>
    </form>
    <p class="alt">New here? <a href="register.php">Create an account</a></p>
  </section>
</main>
<?php page_end(['auth']); ?>
