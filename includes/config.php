<?php
// All settings come from environment variables. docker-compose.yml sets them,
// so a normal "docker compose up" needs no configuration.
function env_or(string $key, string $default): string
{
    $v = getenv($key);
    return ($v === false || $v === '') ? $default : $v;
}

define('DB_HOST', env_or('DB_HOST', 'localhost'));
define('DB_PORT', env_or('DB_PORT', '5432'));
define('DB_NAME', env_or('DB_NAME', 'anime_users'));
define('DB_USER', env_or('DB_USER', 'anime'));
define('DB_PASS', env_or('DB_PASS', 'anime_dev_password'));

// true: shows the mood preview switcher and allows register.php?preview=success.
// Set APP_DEBUG=false (in .env) before putting the site online.
define('APP_DEBUG', filter_var(env_or('APP_DEBUG', 'false'), FILTER_VALIDATE_BOOLEAN));
