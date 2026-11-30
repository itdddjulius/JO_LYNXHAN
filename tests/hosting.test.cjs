const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { spawn, spawnSync } = require('node:child_process');
const { once } = require('node:events');

const php = process.env.PHP_BINARY || 'php';
const hasPHP = spawnSync(php, ['-n', '-v'], { stdio: 'ignore' }).status === 0;
const delay = milliseconds => new Promise(resolve => setTimeout(resolve, milliseconds));

async function startServer(port, qa = false) {
  const process = spawn(php, ['-n', '-S', `127.0.0.1:${port}`, '-t', 'dist', 'router.php'], {
    env: { ...global.process.env, LYNXHAN_QA: qa ? '1' : '0' },
    stdio: 'ignore'
  });
  for (let attempt = 0; attempt < 40; attempt++) {
    try {
      const result = await fetch(`http://127.0.0.1:${port}/health`);
      if (result.ok) return process;
    } catch {}
    await delay(50);
  }
  process.kill();
  throw Error('PHP HTTP server did not become ready.');
}

async function stopServer(server) {
  const stopped = once(server, 'exit');
  server.kill();
  await stopped;
}

test('Vercel container configuration packages only the PHP/HTML/CSS/JS application', () => {
  assert.equal(JSON.parse(fs.readFileSync('vercel.json')).framework, 'container');
  const docker = fs.readFileSync('Dockerfile.vercel', 'utf8');
  assert.match(docker, /frankenphp:1-php8\.4-alpine/);
  assert.match(docker, /COPY dist \/app\/dist/);
  assert(!docker.includes('node'));
  assert(!docker.includes('python'));
  assert(!docker.includes('COPY tests'));
  assert(fs.readFileSync('Caddyfile', 'utf8').includes('php_server'));
});

test('PHP production serves the app, workers, samples and health; QA stays disabled', { skip: !hasPHP }, async () => {
  const server = await startServer(4194);
  const base = 'http://127.0.0.1:4194';
  try {
    for (const route of ['/', '/index.php', '/index.html']) {
      const response = await fetch(base + route);
      assert.equal(response.status, 200);
      assert((await response.text()).includes('<title>LYNXHAN'));
    }
    for (const route of ['/health', '/api/health']) {
      const response = await fetch(base + route);
      assert.equal(response.status, 200);
      const body = await response.json();
      assert.equal(body.application, 'LYNXHAN');
      assert.equal(body.runtime, 'PHP');
    }
    for (const route of ['/app.js', '/vendor/pdf.worker.min.js', '/sample/Demo-RFP.pdf', '/sample/Demo-Deck.pptx', '/sample/Demo-Data.xlsx']) {
      assert.equal((await fetch(base + route)).status, 200, route);
    }
    for (const route of ['/qa/', '/qa-ai/models', '/tests/fixture-router.php', '/.env', '/missing']) {
      assert.equal((await fetch(base + route)).status, 404, route);
    }
    assert.equal((await fetch(base + '/health', { method: 'POST' })).status, 405);
    const head = await fetch(base + '/health', { method: 'HEAD' });
    assert.equal(head.status, 200);
    assert.equal(await head.text(), '');
  } finally {
    await stopServer(server);
  }
});

test('PHP QA fixture is available only with the explicit local flag', { skip: !hasPHP }, async () => {
  const server = await startServer(4195, true);
  try {
    const base = 'http://127.0.0.1:4195';
    const models = await (await fetch(base + '/qa-ai/models')).json();
    assert.equal(models.data.length, 3);
    const page = await (await fetch(base + '/qa/')).text();
    assert(page.includes('/qa/upload-delay.js'));
    const response = await fetch(base + '/qa-ai/chat/completions', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: 'qa-repair', messages: [
        { role: 'system', content: 'test' },
        { role: 'user', content: JSON.stringify({ EVIDENCE: [{ id: 'S1', text: 'The recovery time objective is 4 hours.' }] }) },
        { role: 'user', content: 'Correct citations.' }
      ] })
    });
    assert.equal(response.status, 200);
    const body = await response.json();
    const report = JSON.parse(body.choices[0].message.content);
    assert.equal(report.claims[0].sources[0].id, 'S1');
    assert.equal(report.claims[0].sources[0].quote, 'The recovery time objective is 4 hours.');
  } finally {
    await stopServer(server);
  }
});
