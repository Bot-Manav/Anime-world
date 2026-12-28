<?php
require_once __DIR__ . '/includes/helpers.php';
require_once __DIR__ . '/includes/anime.php';
require_once __DIR__ . '/includes/db.php';

if (!logged_in()) {
    json_out(['status' => 'error', 'message' => 'Not logged in'], 401);
}
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    json_out(['status' => 'error', 'message' => 'POST only'], 405);
}
if (!csrf_ok()) {
    json_out(['status' => 'error', 'message' => 'This page expired. Reload it and try again.'], 419);
}

$title   = (string)($_POST['anime_name'] ?? '');
$episode = (int)($_POST['episode_number'] ?? 0);
$anime   = anime_find($title);
if (!$anime || $episode < 1 || $episode > 9999) {
    json_out(['status' => 'error', 'message' => 'Missing or invalid data'], 422);
}

$pdo = db();
if (!$pdo) {
    json_out(['status' => 'error', 'message' => 'Database unavailable'], 503);
}
try {
    $st = $pdo->prepare(
        'INSERT INTO watch_progress (user_id, anime_name, episode_number) VALUES (:u, :n, :e)
         ON CONFLICT (user_id, anime_name)
         DO UPDATE SET episode_number = EXCLUDED.episode_number, updated_at = now()'
    );
    $st->execute([':u' => (int)$_SESSION['user_id'], ':n' => $anime['title'], ':e' => $episode]);
    json_out(['status' => 'success']);
} catch (PDOException $e) {
    error_log('Anime World: save_progress failed: ' . $e->getMessage());
    json_out(['status' => 'error', 'message' => 'Database error'], 500);
}
