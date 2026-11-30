<?php

declare(strict_types=1);

// Local PHP development router. Vercel production uses Caddy and FrankenPHP.
if (getenv('LYNXHAN_QA') === '1'
    && (require __DIR__ . '/tests/fixture-router.php') === true) {
    return true;
}

$documentRoot = realpath(__DIR__ . '/dist');
$path = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH);
$decoded = rawurldecode(is_string($path) ? $path : '/');
$file = str_contains($decoded, "\0") ? false : realpath($documentRoot . $decoded);

if ($file !== false
    && str_starts_with($file, $documentRoot . DIRECTORY_SEPARATOR)
    && is_file($file)) {
    return false;
}

require __DIR__ . '/dist/index.php';
