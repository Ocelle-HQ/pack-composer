import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

import { loadConfig } from '../src/config.mjs';
import { startHost } from '../src/server.mjs';

const PAGE = '<!doctype html><title>pc</title>';

let host;
let parent;

before(async () => {
  parent = mkdtempSync(path.join(tmpdir(), 'pc-pages-'));
  // Laid out as the production build is: scripts at the top, fonts in media/.
  const root = path.join(parent, 'browser');
  mkdirSync(path.join(root, 'media'), { recursive: true });
  writeFileSync(path.join(root, 'index.html'), PAGE);
  writeFileSync(path.join(root, 'main-ABC123.js'), 'console.log(1)');
  writeFileSync(path.join(root, 'media', 'font-ABC123.woff2'), 'font');
  writeFileSync(path.join(parent, 'outside.js'), 'outside');
  host = await startHost(loadConfig({ PACK_COMPOSER_PORT: '0', CHARTER_TOKEN: 'secret-token', PACK_COMPOSER_STATIC: root }));
});

after(async () => {
  await host.close();
  rmSync(parent, { recursive: true, force: true });
});

/** Sends the path as written: nothing normalises it on the way. */
function request(urlPath, method = 'GET') {
  return new Promise((resolve, reject) => {
    const req = http.request({ host: '127.0.0.1', port: host.port, method, path: urlPath }, (res) => {
      let body = '';
      res.on('data', (c) => (body += c));
      res.on('end', () => resolve({ status: res.statusCode, headers: res.headers, body }));
    });
    req.on('error', reject);
    req.end();
  });
}

for (const address of [
  '/activations/my.project',
  '/packs/my.pack',
  '/packs/foundation/directive/a.b',
  '/activations/my.project/directive/a.b',
  '/activations/notes.js',
  '/packs/index.html',
  '/packs/foundation/directive/notes.js',
  '/activations/my.project/directive/notes.js/',
  '/packs/my.pack/',
  '/packs/my.pack?from=/a%2Fb',
  '/packs/a@1.0',
  '/packs/a:b.c',
  '/packs/..foo',
  '/packs/a%2eb',
]) {
  test(`the page is answered at ${address}`, async () => {
    const page = await request(address);
    assert.equal(page.status, 200);
    assert.equal(page.headers['content-type'], 'text/html; charset=utf-8');
    assert.match(page.headers['content-security-policy'], /frame-ancestors 'none'/);
    assert.equal(page.body, PAGE);
    const head = await request(address, 'HEAD');
    assert.equal(head.status, 200);
    assert.equal(head.headers['content-type'], 'text/html; charset=utf-8');
  });
}

test('a file of the interface is served as itself', async () => {
  for (const [address, type, body] of [
    ['/main-ABC123.js', 'text/javascript; charset=utf-8', 'console.log(1)'],
    ['/media/font-ABC123.woff2', 'font/woff2', 'font'],
  ]) {
    const file = await request(address);
    assert.equal(file.status, 200, address);
    assert.equal(file.headers['content-type'], type, address);
    assert.equal(file.body, body, address);
  }
});

async function assertMissing(address) {
  const answer = await request(address);
  assert.equal(answer.status, 404, address);
  assert.equal(JSON.parse(answer.body).code, 'host_not_found', address);
}

test('a missing file is never answered with the page', async () => {
  for (const address of ['/main-OLD456.js', '/main-OLD456%2ejs', '/styles-OLD456.css', '/media/font-OLD456.woff2', '/assets/nope.js', '/assets/a/b/nope.js']) {
    await assertMissing(address);
  }
});

test('an address with a file name that is no page is not found', async () => {
  for (const address of ['/packs/a/b.js', '/packs/a/b.js/', '/packs//a.js', '/activations/a/b.js', '/packs/a/b/c/d.js', '/packsnope/a.js', '/register/a.js', '/x/packs/a.js']) {
    await assertMissing(address);
  }
});

test('a path that climbs, hides a separator or is broken is refused as before', async () => {
  for (const [address, status] of [
    ['/packs/../main-ABC123.js', 400],
    ['/packs/%2e%2e/main-ABC123.js', 400],
    ['/packs/a.b/..', 400],
    ['/packs/%zz.js', 400],
    ['/packs/a%2Fb.js', 404],
    ['/packs/a%2fb.js', 404],
    ['/packs/a%5Cb.js', 404],
    ['/packs/a%5cb.js', 404],
    ['/packs/a/directive/b%2Fc.js', 404],
    ['/packs/a%2Fdirective%2Fx.js', 404],
    ['/packs/..%2Fnope.js', 404],
    ['/packs/a\\..\\nope.js', 404],
    ['/packs\\a.js', 404],
    ['/packs/..%2F..%2Foutside.js', 404],
    ['/packs/..%2F..%2Fnope.js', 404],
  ]) {
    const answer = await request(address);
    assert.equal(answer.status, status, address);
    assert.equal(JSON.parse(answer.body).code, status === 400 ? 'host_bad_request' : 'host_not_found', address);
  }
});

test('an id with an encoded slash and no dot is answered with the page as before', async () => {
  const page = await request('/packs/a%2Fb');
  assert.equal(page.status, 200);
  assert.equal(page.body, PAGE);
});
