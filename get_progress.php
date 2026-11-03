<?php
require_once __DIR__ . '/includes/helpers.php';
require_once __DIR__ . '/includes/anime.php';
require_once __DIR__ . '/includes/db.php';

if (!logged_in()) {
    json_out(['status' => 'error', 'message' => 'Not logged in'], 401);
}
$pdo = db();
if (!$pdo) {
    json_out(['status' => 'error', 'message' => 'Database unavailable'], 503);
}
try {
    $st = $pdo->prepare('SELECT anime_name, episode_number FROM watch_progress WHERE user_id = :u ORDER BY updated_at DESC LIMIT 1');
    $st->execute([':u' => (int)$_SESSION['user_id']]);
    $row = $st->fetch();
} catch (PDOException $e) {
    error_log('Anime World: get_progress failed: ' . $e->getMessage());
    json_out(['status' => 'error', 'message' => 'Database error'], 500);
}

$anime = $row ? anime_find($row['anime_name']) : null;
if ($row && $anime) {
    json_out([
        'status'         => 'success',
        'anime_name'     => $anime['title'],
        'slug'           => $anime['slug'],
        'episode_number' => (int)$row['episode_number'],
    ]);
}
json_out(['status' => 'no_data']);
