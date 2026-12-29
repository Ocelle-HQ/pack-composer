import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

import { loadConfig } from '../src/config.mjs';
import { startHost } from '../src/server.mjs';

const PAGE = '<!doctype html><title>pc</title>';
let host;

before(async () => {
  const staticDir = mkdtempSync(path.join(tmpdir(), 'pc-static-'));
  writeFileSync(path.join(staticDir, 'index.html'), PAGE);
  host = await startHost(
    loadConfig({ PACK_COMPOSER_PORT: '0', CHARTER_URL: 'http://127.0.0.1:1', CHARTER_TOKEN: 'secret-token', PACK_COMPOSER_STATIC: staticDir }),
  );
});

after(() => host.close());

const answerTo = (address) => fetch(`http://127.0.0.1:${host.port}${address}`);

test('the relations of an activation load at their own address, whatever dots its ids hold', async () => {
  for (const address of ['/activations/my.project/relations', '/activations/my.project/relations?node=directive:a.b']) {
    const res = await answerTo(address);
    assert.equal(res.status, 200, address);
    assert.equal(await res.text(), PAGE, address);
  }
  // A missing file is still said to be missing.
  assert.equal((await answerTo('/assets/missing.js')).status, 404);
});
