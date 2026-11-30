<?php

declare(strict_types=1);

// This file is reachable only through router.php with LYNXHAN_QA=1.
$qaPath = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH);

if ($qaPath === '/qa-ai/models') {
    header('Content-Type: application/json');
    echo json_encode(['data' => array_map(
        static fn(string $id): array => ['id' => $id],
        ['qa-repair', 'qa-fallback', 'qa-error']
    )]);
    return true;
}

if ($qaPath === '/qa-ai/chat/completions') {
    header('Content-Type: application/json');
    $request = json_decode(file_get_contents('php://input'), true);
    $messages = $request['messages'] ?? [];
    $payload = [];
    foreach ($messages as $message) {
        if (($message['role'] ?? '') === 'user') {
            $payload = json_decode($message['content'] ?? '', true) ?? [];
            break;
        }
    }
    $source = $payload['EVIDENCE'][0] ?? null;
    if (!is_array($source) || !isset($source['id'], $source['text'])) {
        http_response_code(400);
        echo json_encode(['error' => ['message' => 'Fictional QA endpoint requires evidence.']]);
        return true;
    }
    usleep(1800000);
    if (($request['model'] ?? '') === 'qa-error') {
        http_response_code(503);
        echo json_encode(['error' => ['message' => 'Fictional QA service failure']]);
        return true;
    }
    $invalid = ($request['model'] ?? '') === 'qa-fallback' || count($messages) <= 2;
    $report = [
        'claims' => [[
            'text' => $invalid ? 'Unsupported invented claim' : 'Fictional fixture quotation verified.',
            'sources' => [[
                'id' => $source['id'],
                'quote' => $invalid
                    ? 'This quote is deliberately fabricated for QA.'
                    : substr(trim($source['text']), 0, 200),
            ]],
        ]],
        'limitations' => 'Fictional local transport fixture only.',
    ];
    echo json_encode(['choices' => [[
        'finish_reason' => 'stop',
        'message' => ['content' => json_encode($report)],
    ]]]);
    return true;
}

if ($qaPath === '/qa/upload-delay.js') {
    header('Content-Type: text/javascript; charset=utf-8');
    readfile(__DIR__ . '/upload-delay.js');
    return true;
}

if ($qaPath === '/qa/') {
    header('Content-Type: text/html; charset=utf-8');
    $html = file_get_contents(__DIR__ . '/../dist/index.html');
    $html = str_replace('<head>', '<head><base href="/">', $html);
    $html = str_replace(
        '<script src="app.js">',
        '<script src="/qa/upload-delay.js"></script><script src="app.js">',
        $html
    );
    echo $html;
    return true;
}

return false;
