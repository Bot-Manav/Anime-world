<?php
require_once __DIR__ . '/includes/layout.php';
require_once __DIR__ . '/includes/db.php';

function register_attempt(): array
{
    if (!csrf_ok()) {
        return ['ok' => false, 'type' => 'input', 'message' => 'This page expired. Reload it and try again.', 'code' => 419];
    }
    $u  = trim((string)($_POST['username'] ?? ''));
    $em = trim((string)($_POST['email'] ?? ''));
    $p  = (string)($_POST['password'] ?? '');
    $p2 = (string)($_POST['confirm'] ?? '');

    if (!preg_match('/^[A-Za-z0-9_]{3,20}$/', $u)) {
        return ['ok' => false, 'type' => 'input', 'field' => 'username', 'code' => 422,
                'message' => 'Username must be 3 to 20 characters: letters, numbers or underscore.'];
    }
    if (strlen($em) > 255 || !filter_var($em, FILTER_VALIDATE_EMAIL)) {
        return ['ok' => false, 'type' => 'input', 'field' => 'email', 'code' => 422, 'message' => 'That email address is not valid.'];
    }
    if (strlen($p) < 8) {
        return ['ok' => false, 'type' => 'input', 'field' => 'password', 'code' => 422, 'message' => 'Password needs at least 8 characters.'];
    }
    if ($p !== $p2) {
        return ['ok' => false, 'type' => 'input', 'field' => 'confirm', 'code' => 422, 'message' => 'The two passwords do not match.'];
    }

    $pdo = db();
    if (!$pdo) {
        return ['ok' => false, 'type' => 'system', 'code' => 503, 'message' => 'The database is not responding. Your account was not created.'];
    }
    $hash = password_hash($p, PASSWORD_DEFAULT);
    try {
        $stmt = $pdo->prepare('INSERT INTO users (username, email, password) VALUES (:u, :e, :p) RETURNING id');
        $stmt->execute([':u' => $u, ':e' => strtolower($em), ':p' => $hash]);
        $id = (int)$stmt->fetchColumn();
    } catch (PDOException $e) {
        if ($e->getCode() === '23505') {            // unique violation: username or email taken
            return ['ok' => false, 'type' => 'input', 'field' => 'username', 'code' => 409,
                    'message' => 'That username or email is already registered.'];
        }
        error_log('Anime World: register failed: ' . $e->getMessage());
        return ['ok' => false, 'type' => 'system', 'code' => 500, 'message' => 'The account could not be saved.'];
    }

    session_regenerate_id(true);
    $_SESSION['user_id']  = (int)$id;
    $_SESSION['username'] = $u;
    return ['ok' => true, 'username' => $u];
}

$error = null;
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $r = register_attempt();
    if (wants_json()) {
        if ($r['ok']) {
            json_out(['ok' => true, 'username' => $r['username']]);
        }
        json_out($r, $r['code'] ?? 400);
    }
    if ($r['ok']) {
        header('Location: register.php?welcome=1');
        exit;
    }
    $error = $r;
}

$preview   = APP_DEBUG && (($_GET['preview'] ?? '') === 'success');
$celebrate = $preview || (isset($_GET['welcome']) && logged_in());
$name      = $preview ? 'Traveler' : ($_SESSION['username'] ?? '');

page_start('Create account | Anime World', [
    'mood'   => $celebrate ? 'joy' : ($error ? 'serious' : 'neutral'),
    'body'   => 'is-auth' . ($celebrate ? ' is-celebrating' : ''),
    'active' => 'register',
]);
$label = $error ? (($error['type'] ?? '') === 'system' ? 'System error ' : 'Input error ') . ($error['code'] ?? '') : '';
$bad   = $error['field'] ?? '';
?>
<main class="auth-wrap">
  <section class="panel tilt" id="form-panel" aria-labelledby="authTitle" <?= $celebrate ? 'hidden' : '' ?>>
    <p class="eyebrow">Join the street</p>
    <h1 id="authTitle">Create account</h1>

    <div class="alert" id="alert" role="alert" <?= $error ? '' : 'hidden' ?>>
      <strong id="alert-code"><?= e($label) ?></strong>
      <span id="alert-msg"><?= e($error['message'] ?? '') ?></span>
    </div>

    <form id="auth-form" method="post" action="register.php" novalidate data-kind="register">
      <input type="hidden" name="csrf" value="<?= e(csrf_token()) ?>">
      <label class="field">Username
        <input name="username" autocomplete="username" required minlength="3" maxlength="20" value="<?= e($_POST['username'] ?? '') ?>" <?= $bad === 'username' ? 'aria-invalid="true"' : '' ?>>
      </label>
      <label class="field">Email
        <input type="email" name="email" autocomplete="email" required value="<?= e($_POST['email'] ?? '') ?>" <?= $bad === 'email' ? 'aria-invalid="true"' : '' ?>>
      </label>
      <label class="field">Password
        <input type="password" name="password" autocomplete="new-password" required minlength="8" <?= $bad === 'password' ? 'aria-invalid="true"' : '' ?>>
      </label>
      <label class="field">Confirm password
        <input type="password" name="confirm" autocomplete="new-password" required <?= $bad === 'confirm' ? 'aria-invalid="true"' : '' ?>>
      </label>
      <button class="btn primary big" type="submit">Create account</button>
    </form>
    <p class="alt">Already have an account? <a href="login.php">Log in</a></p>
  </section>

  <section class="panel celebrate" id="celebrate" aria-labelledby="celebrateTitle" <?= $celebrate ? '' : 'hidden' ?>>
    <p class="eyebrow">Account created</p>
    <h1 id="celebrateTitle">Welcome, <span id="celebrate-name"><?= e($name) ?></span>!</h1>
    <p class="lede">The whole street just lit up. Write a wish, light a lantern, and pop the ones that float by.</p>
    <form id="wish-form" class="wish" autocomplete="off">
      <label class="sr" for="wish">Your wish</label>
      <input id="wish" maxlength="40" placeholder="Write a wish (40 characters max)">
      <button class="btn gold" type="submit">Light lantern</button>
    </form>
    <p class="score" aria-live="polite">Lanterns popped: <b id="score">0</b></p>
    <a class="btn primary big" href="index.php">Enter Anime World</a>
  </section>
</main>
<div id="lantern-field" class="lantern-field" aria-hidden="true"></div>
<?php page_end(['auth']); ?>
