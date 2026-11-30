<?php

declare(strict_types=1);

$names = ['README.md', 'USER-GUIDE.md', 'FUNCTIONS.md', 'TESTS.md', 'NEWS.md', 'DEPLOYMENT.md', 'FEATURE-PARITY.md'];
$documents = [];
foreach ($names as $name) {
    $documents[$name] = file_get_contents(__DIR__ . '/dist/' . $name);
}
$json = json_encode($documents, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR);
file_put_contents(__DIR__ . '/dist/docs.js', 'globalThis.LYNX_DOCS=Object.freeze(' . $json . ');');
echo 'Bundled ' . count($documents) . " documents.\n";
