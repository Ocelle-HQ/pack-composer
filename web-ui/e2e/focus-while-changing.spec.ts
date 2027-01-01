import { expect, test, type Locator, type Page } from '@playwright/test';

import { ownFonts } from './own-fonts';
import axe, { type AxeResults } from 'axe-core';

/** Where the keyboard focus is while Charter is asked for a change, and after its answer. jsdom keeps it where a browser drops it. */

const PAGE = '/activations/my-project';
const EXCLUDE = 'Exclude directive DIRECTIVE_001';
const REACTIVATE = 'Reactivate directive DIRECTIVE_001';
const ASKING = 'Asking Charter…';

type Answer = 'ok' | 'refused' | 'stale' | 'unanswered' | 'then unreadable';
interface Fake {
  /** Lets the answer to the change that is awaited in. */
  answer(how: Answer): void;
  /** The changes sent, in order. */
  sent: string[];
  /** Turns the list round at the next read. */
  turn(): void;
  /** Holds back what the page reads, or the activation alone, until it is called again with false. */
  slow(on: boolean, only?: 'activation'): void;
  /** Every element the focus reached, in order. */
  path: string[];
}
const fake = <T>(page: Page, ask: (fake: Fake) => T) =>
  page.evaluate(([source]) => new Function('fake', `return (${source})(fake)`)((window as never)['fake']), [String(ask)] as const) as Promise<T>;

const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true });
const tab = (page: Page, name: string) => page.getByRole('tab', { name, exact: true });

/** Opens a page and puts a Charter behind it that remembers what it is told and answers a change only when it is let. */
async function open(page: Page, url: string, element: string, rows = 3): Promise<void> {
  await page.goto(url);
  await expect(page.locator(element)).toBeVisible();
  await ownFonts(page);
  await page.evaluate(
    ([selector, count]) => {
      const ng = (window as never)['ng'] as { getComponent(e: Element): { state: { port: Record<string, unknown>; reloadAll?(): void } } };
      const { state } = ng.getComponent(document.querySelector(selector)!);
      const port = state.port;
      const excluded = new Set<string>();
      const selected = new Set<string>();
      let turned = false;
      let letIn = () => {};
      let gate: Promise<void> | undefined;
      let gateOfList: Promise<void> | undefined;
      const ids = Array.from({ length: count }, (_, i) => `DIRECTIVE_00${i + 1}`);
      let packs = [{ packId: 'foundation' }];
      let revision = 1;
      let unreadable = false;
      const ok = (data: unknown, etag?: string) => ({ kind: 'ok', status: 200, data, etag });
      const problem = (status: number) => ({ kind: 'refused', status, problem: { title: 'Refused', status } });
      // A refusal of a change that is higher than a small window.
      const detail = 'Charter says at length why it refuses this change. '.repeat(20);
      const read = (data: () => unknown, list = false) => async () => {
        await (list ? gateOfList : gate);
        return unreadable ? problem(503) : ok(data(), `"${revision}"`);
      };
      const fake = { sent: [] as string[], path: [] as string[], answer: (_: string) => {}, turn: () => (turned = true), slow: (on: boolean, only?: string) => {
        if (!on) letIn();
        gate = on ? new Promise((r) => (letIn = r)) : undefined;
        gateOfList = only ? undefined : gate;
      } };
      const change = (name: string, done: (...args: string[]) => unknown) => {
        port[name] = (...args: string[]) => {
          fake.sent.push(name);
          return new Promise((resolve) => {
            fake.answer = (how) => {
              if (how === 'unanswered') return resolve({ kind: 'unavailable', source: 'charter', reason: 'gone' });
              if (how === 'stale') return resolve(problem(412));
              if (how === 'refused') return resolve({ kind: 'refused', status: 409, problem: { title: 'Refused', status: 409, detail } });
              const data = done(...args);
              revision++;
              unreadable = how === 'then unreadable';
              resolve(ok(data));
            };
          });
        };
      };
      const changed = { applied: [], cleared: [], skipped: {}, warnings: [] };
      port['activation'] = read(() => ({ activationId: 'my-project', config: { schemaVersion: 2, packs, selected: { directive: [...selected] }, deactivated: { directive: [...excluded] } } }));
      port['effectiveArtifacts'] = (_: string, query: { state?: string } = {}) =>
        read(() => ({
          revision: `r${revision}`,
          summary: { active: ids.length - excluded.size, excluded: excluded.size },
          items: ids
            .map((artifactId) => ({ kind: 'directive', artifactId, packId: 'foundation', state: excluded.has(artifactId) ? 'excluded' : 'active', _links: { 'effective-artifact': { href: artifactId } } }))
            .filter((a) => !query.state || a.state === query.state)
            .sort((a, b) => (turned ? b.artifactId.localeCompare(a.artifactId) : 0)),
        }), true)();
      port['packPresets'] = () => Promise.resolve(ok({ items: [{ id: 'starter', title: 'Starter' }] }));
      change('excludeArtifact', (_, __, id) => (excluded.add(id), changed));
      change('reactivateArtifact', (_, __, id) => (excluded.delete(id), changed));
      change('selectArtifact', (_, __, id) => (selected.add(id), changed));
      change('unselectArtifact', (_, __, id) => (selected.delete(id), changed));
      change('applyPreset', () => changed);
      change('replaceActivation', (_, config) => ((packs = (config as never)['packs']), { config }));
      change('deleteActivation', () => null);
      change('createActivation', () => ({ activationId: 'my-project' }));
      document.addEventListener('focusin', (e) => {
        const to = e.target as HTMLElement;
        fake.path.push(to.getAttribute('aria-label') ?? to.textContent!.trim());
      });
      (window as never as { fake: typeof fake }).fake = fake;
      state.reloadAll?.();
    },
    [element, rows] as const,
  );
}

/** Two frames later: a browser drops the focus of a control that is disabled or gone only then. */
const drawn = (page: Page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));

async function expectHeld(page: Page, pressed: Locator): Promise<void> {
  await expect(page.getByText(ASKING)).toBeVisible();
  await drawn(page);
  await expect(pressed).toBeFocused();
  await expect(pressed).toHaveAttribute('aria-disabled', 'true');
  await expect(pressed).toHaveCSS('opacity', '0.6');
}

async function answer(page: Page, how: Answer): Promise<void> {
  await page.evaluate((h) => (window as unknown as { fake: Fake }).fake.answer(h), how);
  await expect(page.getByText(ASKING)).toHaveCount(0);
  await expect(page.getByText('Reading Charter again…')).toHaveCount(0);
  await drawn(page);
}

/** Runs axe with its default rules; a line for each element it faults or cannot decide about. */
async function faults(page: Page): Promise<string[]> {
  await page.evaluate(() => Promise.allSettled(document.getAnimations().map((a) => a.finished)));
  const results = await page.evaluate<AxeResults>(`${axe.source}\n;axe.run(document.querySelector('main'))`);
  return [...results.violations, ...results.incomplete].flatMap((rule) => rule.nodes.map((n) => `${rule.id}: ${n.target.join(' ')}`));
}

for (const [there, back] of [['Exclude', 'Reactivate'], ['Select', 'Unselect']])
  test(`${there} and ${back} keep the focus and turn into each other`, async ({ page }) => {
    await open(page, PAGE, 'app-activation-page');
    await button(page, `${there} directive DIRECTIVE_001`).focus();
    for (const [from, to] of [[there, back], [back, there]]) {
      const pressed = button(page, `${from} directive DIRECTIVE_001`);
      await page.keyboard.press('Enter');
      await expectHeld(page, pressed);
      await page.keyboard.press('Enter');
      await page.keyboard.press('Space');
      expect(await faults(page)).toEqual([]);
      await answer(page, 'ok');
      const turned = button(page, `${to} directive DIRECTIVE_001`);
      await expect(turned).toBeFocused();
      await expect(turned).not.toHaveAttribute('aria-disabled');
    }
    expect(await fake(page, (f) => f.sent)).toEqual([`${there.toLowerCase()}Artifact`, `${back.toLowerCase()}Artifact`]);
    expect(await fake(page, (f) => f.path)).toEqual([`${there} directive DIRECTIVE_001`]);
  });

test('nothing is sent before the page has read the activation again', async ({ page }) => {
  await open(page, PAGE, 'app-activation-page');
  await button(page, EXCLUDE).focus();
  await page.keyboard.press('Enter');
  await fake(page, (f) => void f.slow(true));
  await fake(page, (f) => f.answer('ok'));
  await expect(page.getByText(': done')).toBeVisible();
  await drawn(page);
  await expect(button(page, EXCLUDE)).toBeFocused();
  await page.keyboard.press('Enter');
  expect(await fake(page, (f) => f.sent)).toEqual(['excludeArtifact']);
  await fake(page, (f) => f.slow(false));
  await expect(button(page, REACTIVATE)).toBeFocused();
  await expect(button(page, REACTIVATE)).toBeEnabled();
});

test('a space bar that is released after the answer presses nothing', async ({ page }) => {
  await open(page, PAGE, 'app-activation-page');
  await button(page, EXCLUDE).focus();
  await page.keyboard.press('Enter');
  await expectHeld(page, button(page, EXCLUDE));
  await page.keyboard.down('Space');
  await answer(page, 'ok');
  await page.keyboard.up('Space');
  expect(await fake(page, (f) => f.sent)).toEqual(['excludeArtifact']);
  await page.keyboard.press('Space');
  expect(await fake(page, (f) => f.sent)).toEqual(['excludeArtifact', 'reactivateArtifact']);
});

for (const shift of ['', 'Shift+'])
  test(`a space bar that is held across the answer presses nothing${shift && ', with Shift'}`, async ({ page }) => {
    await open(page, PAGE, 'app-activation-page');
    await button(page, EXCLUDE).focus();
    await page.keyboard.press('Enter');
    await expectHeld(page, button(page, EXCLUDE));
    if (shift) await page.keyboard.down('Shift');
    await page.keyboard.down('Space');
    await page.keyboard.down('Space');
    await answer(page, 'ok');
    await page.keyboard.down('Space');
    await page.keyboard.up('Space');
    expect(await fake(page, (f) => f.sent)).toEqual(['excludeArtifact']);
  });

test('a key that is held down with Shift sends one change', async ({ page }) => {
  await open(page, PAGE, 'app-activation-page');
  await button(page, EXCLUDE).focus();
  await page.keyboard.down('Shift');
  await page.keyboard.down('Enter');
  await answer(page, 'ok');
  await page.keyboard.down('Enter');
  await page.keyboard.up('Enter');
  expect(await fake(page, (f) => f.sent)).toEqual(['excludeArtifact']);
});

for (const [name, height] of [['', 900], [', on a scrolled page', 400]] as const)
  test(`a mouse button that goes down while Charter is asked and up after the answer presses nothing${name}`, async ({ page }) => {
    await page.setViewportSize({ width: 1280, height });
    await open(page, PAGE, 'app-activation-page', 9);
    const middle = async (b: Locator) => {
      const { x, y, width, height } = (await b.boundingBox())!;
      return [x + width / 2, y + height / 2] as const;
    };
    await button(page, EXCLUDE).scrollIntoViewIfNeeded();
    await button(page, EXCLUDE).click();
    await expectHeld(page, button(page, EXCLUDE));
    await page.mouse.move(...(await middle(button(page, EXCLUDE))));
    await page.mouse.down();
    await answer(page, 'ok');
    // The notice moves the row, and the pointer follows it.
    await page.mouse.move(...(await middle(button(page, REACTIVATE))));
    await page.mouse.up();
    await drawn(page);
    expect(await fake(page, (f) => f.sent)).toEqual(['excludeArtifact']);
    await button(page, REACTIVATE).click();
    expect(await fake(page, (f) => f.sent)).toEqual(['excludeArtifact', 'reactivateArtifact']);
  });

test('a finger that goes down while Charter is asked and up after the answer presses nothing', async ({ page }) => {
  await open(page, PAGE, 'app-activation-page');
  const touch = await page.context().newCDPSession(page);
  const at = async (b: Locator) => {
    const box = (await b.boundingBox())!;
    return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  };
  await button(page, EXCLUDE).click();
  await expectHeld(page, button(page, EXCLUDE));
  await touch.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [await at(button(page, EXCLUDE))] });
  await answer(page, 'ok');
  await touch.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await drawn(page);
  expect(await fake(page, (f) => f.sent)).toEqual(['excludeArtifact']);
  await touch.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [await at(button(page, REACTIVATE))] });
  await touch.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await expect.poll(() => fake(page, (f) => f.sent)).toEqual(['excludeArtifact', 'reactivateArtifact']);
});

test('the focus stays with the artefact when its row moves', async ({ page }) => {
  await open(page, PAGE, 'app-activation-page');
  await button(page, EXCLUDE).focus();
  await page.keyboard.press('Enter');
  await fake(page, (f) => f.turn());
  await answer(page, 'ok');
  await expect(page.locator('tbody tr', { hasText: 'DIRECTIVE' }).last()).toContainText('DIRECTIVE_001');
  await expect(button(page, REACTIVATE)).toBeFocused();
});

test('the focus stays with a button whose row moves before the activation is read', async ({ page }) => {
  await open(page, PAGE, 'app-activation-page');
  await button(page, EXCLUDE).focus();
  await page.keyboard.press('Enter');
  await fake(page, (f) => f.turn());
  await fake(page, (f) => f.slow(true, 'activation'));
  await fake(page, (f) => f.answer('ok'));
  await expect(page.locator('tbody tr', { hasText: 'DIRECTIVE' }).last()).toContainText('DIRECTIVE_001');
  await drawn(page);
  await expect(button(page, EXCLUDE)).toBeFocused();
  await expect(button(page, EXCLUDE)).toHaveAttribute('aria-disabled', 'true');
  await page.keyboard.press('Enter');
  await fake(page, (f) => f.slow(false));
  await expect(button(page, REACTIVATE)).toBeFocused();
  await expect(button(page, REACTIVATE)).toBeEnabled();
  expect(await fake(page, (f) => f.sent)).toEqual(['excludeArtifact']);
});

test('on a narrow screen the artefact that takes the focus is in sight', async ({ page }) => {
  await page.setViewportSize({ width: 400, height: 800 });
  await open(page, PAGE, 'app-activation-page');
  await page.getByRole('combobox', { name: 'State' }).selectOption('active');
  await button(page, 'Exclude directive DIRECTIVE_002').focus();
  await page.keyboard.press('Enter');
  await expectHeld(page, button(page, 'Exclude directive DIRECTIVE_002'));
  await answer(page, 'ok');
  const next = page.getByRole('link', { name: 'DIRECTIVE_003' });
  await expect(next).toBeFocused();
  await expect(next).toBeInViewport({ ratio: 1 });
});

for (const [name, how] of [['Dismiss', 'ok'], ['Dismiss', 'refused'], ['Dismiss', 'unanswered'], ['Read it again', 'stale']] as const)
  test(`"${name}" in the notice hands the focus to the chosen tab (${how})`, async ({ page }) => {
    // Small, so that a long refusal takes the tabs far from where "Dismiss" is pressed.
    if (how === 'refused') await page.setViewportSize({ width: 400, height: 400 });
    await open(page, PAGE, 'app-activation-page');
    await button(page, EXCLUDE).click();
    await answer(page, how);
    await button(page, name).focus();
    await page.keyboard.press('Enter');
    await expect(page.locator('app-write-outcome')).toHaveCount(0);
    await drawn(page);
    await expect(tab(page, 'Effective')).toBeFocused();
    await expect(tab(page, 'Effective')).toBeInViewport();
    expect((await fake(page, (f) => f.path)).slice(-2)).toEqual([name, 'Effective']);
  });

test('a refused change leaves the focus where it was', async ({ page }) => {
  await open(page, PAGE, 'app-activation-page');
  await button(page, EXCLUDE).focus();
  await page.keyboard.press('Enter');
  await expectHeld(page, button(page, EXCLUDE));
  await answer(page, 'refused');
  await expect(button(page, EXCLUDE)).toBeFocused();
  await expect(button(page, EXCLUDE)).toBeEnabled();
});

test('when the row leaves the list, the focus is on the artefact that took its place, and moves once', async ({ page }) => {
  await open(page, PAGE, 'app-activation-page');
  await page.getByRole('combobox', { name: 'State' }).selectOption('active');
  await button(page, 'Exclude directive DIRECTIVE_002').focus();
  await page.keyboard.press('Enter');
  await expectHeld(page, button(page, 'Exclude directive DIRECTIVE_002'));
  await answer(page, 'ok');
  await expect(button(page, 'Exclude directive DIRECTIVE_002')).toHaveCount(0);
  await expect(page.getByRole('link', { name: 'DIRECTIVE_003' })).toBeFocused();
  expect((await fake(page, (f) => f.path)).slice(-2)).toEqual(['Exclude directive DIRECTIVE_002', 'DIRECTIVE_003']);
});

test('when the last row leaves the list, the focus is on the section', async ({ page }) => {
  await open(page, PAGE, 'app-activation-page', 1);
  await page.getByRole('combobox', { name: 'State' }).selectOption('active');
  await button(page, EXCLUDE).focus();
  await page.keyboard.press('Enter');
  await expectHeld(page, button(page, EXCLUDE));
  await answer(page, 'ok');
  await expect(page.getByRole('group', { name: 'Effective' })).toBeFocused();
  expect((await fake(page, (f) => f.path)).slice(-2)).toEqual([EXCLUDE, 'Effective']);
});

test('a key that is held down sends one change', async ({ page }) => {
  await open(page, PAGE, 'app-activation-page');
  await button(page, EXCLUDE).focus();
  await page.keyboard.down('Enter');
  await answer(page, 'ok');
  await page.keyboard.down('Enter');
  await page.keyboard.down('Enter');
  await page.keyboard.up('Enter');
  expect(await fake(page, (f) => f.sent)).toEqual(['excludeArtifact']);
  await expect(button(page, REACTIVATE)).toBeFocused();
});

test('focus that the person moved on stays there', async ({ page }) => {
  await open(page, PAGE, 'app-activation-page');
  await button(page, EXCLUDE).focus();
  await page.keyboard.press('Enter');
  await expectHeld(page, button(page, EXCLUDE));
  await page.keyboard.press('Tab');
  const there = page.getByRole('link', { name: 'DIRECTIVE_002' });
  await expect(there).toBeFocused();
  await answer(page, 'ok');
  await expect(there).toBeFocused();
});

test('Apply keeps the focus', async ({ page }) => {
  await open(page, PAGE, 'app-activation-page');
  await tab(page, 'Presets').click();
  const apply = button(page, 'Apply starter');
  await apply.focus();
  await page.keyboard.press('Enter');
  await expectHeld(page, apply);
  await answer(page, 'ok');
  await expect(apply).toBeFocused();
  await expect(apply).toBeEnabled();
  expect((await fake(page, (f) => f.path)).slice(-1)).toEqual(['Apply starter']);
});

test('Save packs keeps the focus, also when there is nothing left to save', async ({ page }) => {
  await open(page, PAGE, 'app-activation-page');
  await tab(page, 'Packs').click();
  await page.getByRole('checkbox', { name: /^python / }).check();
  const save = button(page, 'Save packs');
  await expect(save).toBeEnabled();
  await save.focus();
  await page.keyboard.press('Enter');
  await expectHeld(page, save);
  await answer(page, 'ok');
  await expect(save).toBeFocused();
  await expect(save).toHaveAttribute('aria-disabled', 'true');
  await page.keyboard.press('Enter');
  expect(await fake(page, (f) => f.sent)).toEqual(['replaceActivation']);
});

test('Delete has the focus again while Charter is asked, and after a refusal', async ({ page }) => {
  await open(page, PAGE, 'app-activation-page');
  const remove = page.locator('header').getByRole('button', { name: 'Delete', exact: true });
  await remove.focus();
  await page.keyboard.press('Enter');
  await page.getByRole('alertdialog').getByRole('button', { name: 'Delete' }).press('Enter');
  await expect(page.getByRole('alertdialog')).toHaveCount(0);
  await expectHeld(page, remove);
  await page.keyboard.press('Enter');
  await expect(page.getByRole('alertdialog')).toHaveCount(0);
  await answer(page, 'refused');
  await expect(remove).toBeFocused();
  await expect(remove).toBeEnabled();
});

test('Create activation keeps the focus', async ({ page }) => {
  await open(page, '/activations/-/new', 'app-new-activation-page');
  await page.getByRole('checkbox', { name: /^foundation / }).check();
  const create = button(page, 'Create activation');
  // A button that is still disabled does not take the focus.
  await expect(create).toBeEnabled();
  await create.focus();
  await page.keyboard.press('Enter');
  await expect(create).toHaveAttribute('aria-disabled', 'true');
  await drawn(page);
  await expect(create).toBeFocused();
  await page.keyboard.press('Enter');
  expect(await fake(page, (f) => f.sent)).toEqual(['createActivation']);
  await fake(page, (f) => f.answer('refused'));
  await expect(page.getByText('Charter refused to create the activation')).toBeVisible();
  await drawn(page);
  await expect(create).toBeFocused();
  await expect(create).toBeEnabled();
});

test('when the activation cannot be read after the change, the focus stays in the row', async ({ page }) => {
  await open(page, PAGE, 'app-activation-page');
  // The list still answers, so the rows stay, without their buttons.
  await page.evaluate(() => {
    const port = ((window as never)['ng'] as { getComponent(e: Element): { state: { port: Record<string, () => unknown> } } }).getComponent(document.querySelector('app-activation-page')!).state.port;
    const read = port['activation'];
    let first = true;
    port['excludeArtifact'] = () => ((first = false), Promise.resolve({ kind: 'unavailable', where: 'charter', reason: 'gone' }));
    port['activation'] = () => (first ? read() : Promise.resolve({ kind: 'unavailable', where: 'charter', reason: 'gone' }));
  });
  await button(page, EXCLUDE).focus();
  await page.keyboard.press('Enter');
  await expect(button(page, EXCLUDE)).toHaveCount(0);
  await drawn(page);
  await expect(page.getByRole('link', { name: 'DIRECTIVE_001' })).toBeFocused();
});
