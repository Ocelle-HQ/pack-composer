// The steps of the report in Chromium, against the real host and a stand-in for Charter that is stopped and started.
// From the repository root. Playwright has to be found (NODE_PATH, if it is installed globally), and the ports
// 4401 to 4408 and 18101 to 18108 have to be free:
//   node <this file> <built web UI> <name of the pictures> <axe.min.js>
import { spawn } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const { chromium } = createRequire(import.meta.url)('playwright');
const [statics, name, axeFile] = process.argv.slice(2);
const here = path.dirname(fileURLToPath(import.meta.url));
const axe = readFileSync(axeFile, 'utf8');

/** A stand-in for Charter with one activation. */
function charter(port) {
  const held = { excluded: new Set(), revision: 1, locked: false, unread: false, requests: 0 };
  const rows = ['code-review', 'commit-messages', 'test-first'];
  const answer = (method, url) => {
    const at = url.replace('/api/v1', '').split('?')[0];
    const revision = `sha256:${String(held.revision).repeat(12)}`;
    const activation = '/activations/my-project';
    const row = at.match(/exclusions\/directive\/(.+)$/)?.[1];
    if (row && held.locked) return [409, { title: 'Artifact locked', status: 409, code: 'artifact_locked', detail: 'The pack locks this directive.' }];
    if (row) {
      held.excluded[method === 'PUT' ? 'add' : 'delete'](row);
      held.revision++;
      return [200, { revision, applied: [{ change: method === 'PUT' ? 'deactivated' : 'reactivated', kind: 'directive', artifactId: row }], cleared: [], skipped: {}, warnings: [] }];
    }
    if (at === '/info') return [200, { serviceVersion: '0.1.0', contractVersion: '0.2.0', packsContractVersion: '0.1.0', packSchemaVersions: [] }];
    if (at === '/offering') return [200, { packs: [{ packId: 'foundation', descriptorPackId: 'F', name: 'foundation', version: '4.0.0', level: 'built-in', dependsOn: [], registrationState: 'registered' }], refusedClosures: [] }];
    if (at === '/offering/kinds') return [200, { kinds: [{ kind: 'directive', artifact: true, activatable: true }] }];
    if (at === '/activations') return [200, { items: [{ activationId: 'my-project', revision }], unreadable: [] }];
    if (at === activation && held.unread) return [500, { title: 'Pack unreadable', status: 500, code: 'pack_unreadable' }];
    if (at === activation) return [200, { activationId: 'my-project', revision, config: { schemaVersion: 2, packs: [{ packId: 'foundation' }], selected: {}, deactivated: { directive: [...held.excluded] } } }, `"${revision}"`];
    if (at === `${activation}/packs`) return [200, { packs: [{ packId: 'foundation', name: 'foundation', version: '4.0.0', level: 'built-in', dependsOn: [], registrationState: 'registered' }] }];
    if (at === `${activation}/tensions`) return [200, { tensions: [], findings: [] }];
    if (at === `${activation}/skipped`) return [200, { report: {} }];
    if (at.endsWith('/presets')) return [200, { items: [] }];
    if (at === `${activation}/artifacts`)
      return [200, {
        activationId: 'my-project', revision, governanceFingerprint: 'sha256:f0f0f0f0f0f0', summary: { active: rows.length - held.excluded.size, excluded: held.excluded.size },
        items: rows.map((artifactId) => ({ kind: 'directive', artifactId, packId: 'foundation', state: held.excluded.has(artifactId) ? 'excluded' : 'active', reason: held.excluded.has(artifactId) ? 'deactivated' : 'default', required: false, policy: 'open' })),
      }];
    return [404, { title: `Not in the stand-in: ${at}`, status: 404 }];
  };
  let server;
  return {
    held,
    start: () => new Promise((done, fail) => {
      server = createServer((request, response) => {
        held.requests++;
        const [status, body, etag] = answer(request.method, request.url);
        response.writeHead(status, { 'content-type': status < 400 ? 'application/json' : 'application/problem+json', ...(etag ? { etag } : {}) });
        response.end(JSON.stringify(body));
      }).once('error', fail).listen(port, '127.0.0.1', done);
    }),
    stop: () => new Promise((done) => {
      if (!server) return done();
      server.close(done);
      server.closeAllConnections();
    }),
  };
}

const failures = [];
function check(what, seen, wanted) {
  const same = JSON.stringify(seen) === JSON.stringify(wanted);
  if (!same) failures.push(what);
  console.log(`${same ? 'ok  ' : 'FAIL'} ${what}${same ? '' : `: ${JSON.stringify(seen)}, wanted ${JSON.stringify(wanted)}`}`);
}

const browser = await chromium.launch();

async function run(index, colorScheme, how, { width, percent, picture }) {
  const [charterPort, hostPort] = [18100 + index, 4400 + index];
  const service = charter(charterPort);
  let host;
  let page;
  const startHost = async () => {
    host = spawn(process.execPath, ['host/src/main.mjs'], {
      env: { ...process.env, CHARTER_URL: `http://127.0.0.1:${charterPort}`, CHARTER_TOKEN: 'stand-in', PACK_COMPOSER_PORT: String(hostPort), PACK_COMPOSER_STATIC: path.resolve(statics) },
      stdio: ['ignore', 'pipe', 'inherit'],
    });
    await new Promise((done, fail) => {
      host.stdout.once('data', done);
      host.once('error', fail);
      host.once('exit', (code) => fail(new Error(`the host ended with ${code}`)));
    });
  };
  const say = (what) => `${how}, ${colorScheme}: ${what}`;
  try {
    await service.start();
    await startHost();
    page = await browser.newPage({ colorScheme, viewport: { width, height: 720 }, deviceScaleFactor: picture ? 2 : 1 });
    page.setDefaultTimeout(8000);
    page.on('pageerror', (error) => console.log(`     ${say(error.message)}`));
    page.on('console', (message) => message.type() === 'error' && !message.text().startsWith('Failed to load') && console.log(`     ${say(message.text())}`));
    const unknown = page.getByText('it is not known whether the write happened');
    const dismiss = page.getByRole('button', { name: 'Dismiss' });
    const focused = () => page.evaluate(() => (document.activeElement === document.body ? 'nothing' : `${document.activeElement.getAttribute('role') ?? ''} ${document.activeElement.textContent.trim()}`.trim()));
    await page.goto(`http://127.0.0.1:${hostPort}/activations/my-project`);
    if (percent !== 100) await page.addStyleTag({ content: `html { font-size: ${percent}% }` });
    await page.getByRole('button', { name: 'Exclude directive commit-messages' }).waitFor();

    await service.stop();
    await page.getByRole('button', { name: 'Exclude directive commit-messages' }).press('Enter');
    await unknown.waitFor();
    await service.start();
    await page.getByRole('button', { name: 'Read again', exact: true }).press('Enter');
    await page.getByRole('button', { name: 'Exclude directive commit-messages' }).waitFor();
    await page.getByText('Reading Charter again…').first().waitFor({ state: 'hidden' });
    check(say('the notice stays when the activation is read again'), await unknown.count(), 1);
    if (picture) await page.screenshot({ path: path.join(here, `${name}-${how}-${colorScheme}.png`) });

    await page.evaluate(axe);
    const found = await page.evaluate(() => window.axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'] }).then((r) => r.violations.map((v) => `${v.id} (${v.nodes.length})`)));
    console.log(`     ${say('axe')}: ${found.join(', ') || 'nothing'}; the page is ${await page.evaluate(() => document.documentElement.scrollWidth)} pixels wide`);

    check(say('"Dismiss" is there'), await dismiss.count(), 1);
    if (!(await dismiss.count())) return;
    const box = await dismiss.boundingBox();
    check(say(`"Dismiss" is inside the ${width} pixels`), box.x >= 0 && box.x + box.width <= width, true);
    check(say('nothing covers it'), await dismiss.evaluate((b) => { b.scrollIntoView({ block: 'center' }); const r = b.getBoundingClientRect(); return document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2) === b; }), true);

    // With the keyboard: the button is the next stop after those of the head of the page.
    await page.getByRole('button', { name: 'Delete', exact: true }).focus();
    await page.keyboard.press('Tab');
    check(say('Tab reaches it'), await focused(), 'Dismiss');
    const before = service.held.requests;
    await page.keyboard.press('Enter');
    await unknown.waitFor({ state: 'detached' });
    check(say('the focus after Enter'), await focused(), 'tab Effective');
    await page.waitForTimeout(200);
    check(say('requests sent by closing'), service.held.requests - before, 0);

    // The notice of a refused change, for comparison.
    service.held.locked = true;
    await page.getByRole('button', { name: 'Exclude directive commit-messages' }).press('Enter');
    await page.getByText('was refused').first().waitFor();
    await dismiss.press('Enter');
    await dismiss.waitFor({ state: 'detached' });
    check(say('the focus after closing a refused one'), await focused(), 'tab Effective');

    // By pointer, and while Charter is still away.
    await service.stop();
    await page.getByRole('button', { name: 'Exclude directive commit-messages' }).click();
    await unknown.waitFor();
    await dismiss.click();
    await unknown.waitFor({ state: 'detached' });
    check(say('the page still says that Charter is away'), (await page.getByText('Charter is unavailable').count()) > 0, true);
    await service.start();

    // An activation that Charter refuses to read, and a delete that is not answered.
    service.held.unread = true;
    await page.getByRole('button', { name: 'Read again', exact: true }).click();
    await page.getByText('Charter refused to read this activation').first().waitFor();
    await page.getByRole('button', { name: 'Delete', exact: true }).click();
    await service.stop();
    await page.getByRole('alertdialog').getByRole('button', { name: 'Delete' }).click();
    await unknown.waitFor();
    await dismiss.press('Space');
    await unknown.waitFor({ state: 'detached' });
    check(say('a delete that was not answered: closed, the focus'), await focused(), 'tab Effective');
    await service.start();
  } catch (error) {
    failures.push(how);
    console.log(`FAIL ${say(error.message)}\n     the page says: ${(page ? await page.locator('body').innerText() : 'nothing').replace(/\s+/g, ' ').slice(0, 1500)}`);
  } finally {
    host?.kill();
    await page?.close();
    await service.stop().catch(() => undefined);
  }
}

const cases = [
  ['normal', { width: 1100, percent: 100, picture: true }],
  ['320-pixels', { width: 320, percent: 100, picture: true }],
  ['text-200', { width: 1100, percent: 200, picture: true }],
  ['320-pixels-text-200', { width: 320, percent: 200, picture: false }],
];
let index = 0;
for (const colorScheme of ['light', 'dark']) await Promise.all(cases.map(([how, options]) => run(++index, colorScheme, how, options)));
await browser.close();
console.log(failures.length ? `${failures.length} failed` : 'all passed');
process.exit(failures.length ? 1 : 0);
