<?php
require_once __DIR__ . '/config.php';

if (session_status() === PHP_SESSION_NONE) {
    $isHttps = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off');
    session_set_cookie_params(['httponly' => true, 'samesite' => 'Lax', 'secure' => $isHttps]);
    session_start();
}

function e($s): string
{
    return htmlspecialchars((string)$s, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}

function csrf_token(): string
{
    if (empty($_SESSION['csrf'])) {
        $_SESSION['csrf'] = bin2hex(random_bytes(16));
    }
    return $_SESSION['csrf'];
}

function csrf_ok(): bool
{
    $t = $_POST['csrf'] ?? '';
    if ($t === '' && isset($_SERVER['HTTP_X_CSRF_TOKEN'])) {
        $t = $_SERVER['HTTP_X_CSRF_TOKEN'];
    }
    return is_string($t) && $t !== '' && isset($_SESSION['csrf']) && hash_equals($_SESSION['csrf'], $t);
}

function wants_json(): bool
{
    return (($_SERVER['HTTP_X_REQUESTED_WITH'] ?? '') === 'fetch')
        || str_contains($_SERVER['HTTP_ACCEPT'] ?? '', 'application/json');
}

function json_out(array $data, int $status = 200): void
{
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    echo json_encode($data);
    exit;
}

function logged_in(): bool
{
    return isset($_SESSION['user_id']);
}

// Only allow redirects to our own simple pages, never to other sites.
function safe_next(?string $n): string
{
    if ($n !== null && preg_match('/^[a-z_]+\.php(\?[A-Za-z0-9=&%+_.-]*)?$/i', $n)) {
        return $n;
    }
    return 'index.php';
}

function require_login(): void
{
    if (!logged_in()) {
        $self = basename($_SERVER['SCRIPT_NAME']);
        $qs = $_SERVER['QUERY_STRING'] ?? '';
        header('Location: login.php?next=' . urlencode($self . ($qs !== '' ? '?' . $qs : '')));
        exit;
    }
}
