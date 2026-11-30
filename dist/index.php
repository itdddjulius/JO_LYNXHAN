<?php

declare(strict_types=1);

// The application processes evidence in the browser. PHP owns HTTP entry routing.
$path = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH);
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

header('X-Content-Type-Options: nosniff');
header('Referrer-Policy: strict-origin-when-cross-origin');

if (!in_array($method, ['GET', 'HEAD'], true)) {
    http_response_code(405);
    header('Allow: GET, HEAD');
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode(['error' => 'Method not allowed']);
    exit;
}

if (in_array($path, ['/health', '/health/', '/api/health', '/api/health/'], true)) {
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    if ($method !== 'HEAD') {
        echo json_encode([
            'status' => 'ok',
            'application' => 'LYNXHAN',
            'version' => '1.0.0',
            'runtime' => 'PHP',
            'evidenceProcessing' => 'browser-local',
        ], JSON_UNESCAPED_SLASHES);
    }
    exit;
}

if (in_array($path, ['/', '/index.php', '/index.html'], true)) {
    header('Content-Type: text/html; charset=utf-8');
    header('Cache-Control: no-cache');
    if ($method !== 'HEAD') {
        readfile(__DIR__ . '/index.html');
    }
    exit;
}

http_response_code(404);
header('Content-Type: application/json; charset=utf-8');
if ($method !== 'HEAD') {
    echo json_encode(['error' => 'Not found']);
}
