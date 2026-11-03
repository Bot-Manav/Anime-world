<?php
require_once __DIR__ . '/config.php';

// Returns a PDO connection to PostgreSQL, or null when the database is unreachable.
// Queries throw PDOException; callers catch it and show a calm message, never the raw error.
function db(): ?PDO
{
    static $pdo = false;
    if ($pdo !== false) {
        return $pdo;
    }
    try {
        $dsn = sprintf('pgsql:host=%s;port=%s;dbname=%s', DB_HOST, DB_PORT, DB_NAME);
        $pdo = new PDO($dsn, DB_USER, DB_PASS, [
            PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES   => false,
            PDO::ATTR_TIMEOUT            => 3,
        ]);
    } catch (PDOException $e) {
        error_log('Anime World: DB connect failed: ' . $e->getMessage());
        $pdo = null;
    }
    return $pdo;
}
