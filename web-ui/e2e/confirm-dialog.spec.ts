import { expect, test, type Page } from '@playwright/test';
import axe, { type AxeResults } from 'axe-core';

import { ownFonts } from './own-fonts';

/** The question before an activation is deleted, at any window and text size. */

const LONG_ID = 'a'.repeat(40);

/** Windows, with text at 200%, in which the dialog does not fit. */
const SMALL = [
  { width: 320, height: 500 },
  { width: 320, height: 300 },
  { width: 640, height: 200 },
];

const dialog = (page: Page) => page.getByRole('alertdialog');
/** The part that has the edge and the background. */
const frame = (page: Page) => page.locator('[data-slot=alert-dialog-content]');
const title = (page: Page) => dialog(page).getByRole('heading');
const button = (page: Page, name: string) =>
  dialog(page).getByRole('button', { name, exact: true });
/** The button of the page that asks for the deletion. */
const opener = (page: Page) =>
  page.getByRole('main').getByRole('button', { name: 'Delete', exact: true });

test.beforeEach(async ({ page }) => {
  // Fixtures answer everything; a live host behind the development proxy must not.
  await page.route('**/api/charter/**', (route) => route.abort());
  await page.route('**/host/**', (route) => route.abort());
});

interface Look {
  width: number;
  height: number;
  /** The size of the text in percent. */
  text: number;
}

const setText = (page: Page, size: number) =>
  page.evaluate((percent) => {
    document.documentElement.style.fontSize = `${percent}%`;
  }, size);

/** Opens the question, as a person with a keyboard does unless told otherwise. */
async function ask(
  page: Page,
  { width, height, text }: Look,
  id = 'my-project',
  press = () => opener(page).press('Enter'),
): Promise<void> {
  await page.setViewportSize({ width, height });
  await page.goto(`/activations/${id}`);
  await setText(page, text);
  await expect(opener(page)).toBeEnabled();
  await expect(page.locator('html')).toHaveAttribute('data-theme', test.info().project.name);
  await press();
  await expect(title(page)).toHaveText(`Delete activation ${id}?`);
  await settle(page);
}

/** Until the page has its fonts, and all that moves has come to rest. */
async function settle(page: Page): Promise<void> {
  await ownFonts(page);
  await page.evaluate(async () => {
    await Promise.allSettled(document.getAnimations().map((animation) => animation.finished));
  });
}

/** What is wider than the dialog, or outside it at the sides. */
const tooWide = (page: Page) =>
  frame(page).evaluate((element) => {
    const edge = element.getBoundingClientRect();
    return [element, ...element.querySelectorAll('*')]
      .filter((part) => {
        const at = part.getBoundingClientRect();
        return (
          part.scrollWidth > part.clientWidth + 1 ||
          at.left < edge.left - 1 ||
          at.right > edge.right + 1
        );
      })
      .map((part) => `${part.getAttribute('data-slot')}: ${part.scrollWidth}`);
  });

/** Runs axe on the dialog; a line for each element it faults or cannot decide about. */
async function scan(page: Page): Promise<string[]> {
  // As text: a function that names the imported `axe` does not survive compilation.
  const results = await page.evaluate<AxeResults>(
    `${axe.source}\n;axe.run(document.querySelector('[role=alertdialog]'))`,
  );
  return [...results.violations, ...results.incomplete].flatMap((rule) =>
    rule.nodes.map((node) => `${rule.id}: ${node.target.join(' ')} — ${node.failureSummary}`),
  );
}

/** Both ends of the dialog can be brought on screen, and so all that lies between them. */
async function expectBothEnds(page: Page, scroll: (down: boolean) => Promise<void>): Promise<void> {
  await scroll(true);
  await expect(button(page, 'Cancel')).toBeInViewport({ ratio: 1 });
  await expect(button(page, 'Delete')).toBeInViewport({ ratio: 1 });
  await scroll(false);
  // Until it has come to rest: a scroll that is still going on would swallow the next one.
  await expect.poll(() => frame(page).evaluate((element) => element.scrollTop)).toBe(0);
  await expect(title(page)).toBeInViewport({ ratio: 1 });
}

/**
 * Presses an arrow key until the dialog is at its end, each time once the browser has ended the scroll before it: a
 * press in the last moments of a scroll is now and then dropped by Chromium, in any scrolling box of the application.
 */
async function pressToEnd(page: Page, down: boolean): Promise<void> {
  const left = () =>
    frame(page).evaluate(
      (element, toBottom) =>
        toBottom
          ? element.scrollHeight - element.clientHeight - element.scrollTop
          : element.scrollTop,
      down,
    );
  while ((await left()) >= 1) {
    const ended = await frame(page).evaluateHandle((element) => {
      const seen = { scroll: false };
      element.addEventListener('scrollend', () => (seen.scroll = true), { once: true });
      return seen;
    });
    await page.keyboard.press(down ? 'ArrowDown' : 'ArrowUp');
    await expect
      .poll(() => ended.evaluate((seen) => seen.scroll), {
        message: 'the key scrolls the dialog',
        intervals: [20],
      })
      .toBe(true);
  }
}

for (const { width, height } of SMALL) {
  test.describe(`${width} x ${height} with text at 200%`, () => {
    const look = { width, height, text: 200 };

    test('the dialog stays in the window and opens at the question', async ({ page }) => {
      await ask(page, look);

      const box = (await frame(page).boundingBox())!;
      expect(box.y).toBeGreaterThanOrEqual(0);
      expect(box.y + box.height).toBeLessThanOrEqual(height);
      expect(await tooWide(page)).toEqual([]);
      await expect(title(page)).toBeInViewport({ ratio: 1 });
      await expect(title(page)).toBeFocused();
      await expect(title(page), 'the focus can be seen').not.toHaveCSS('outline-style', 'none');
    });

    test('wheel and arrow keys reach the question and both buttons', async ({ page }) => {
      await ask(page, look);

      await expectBothEnds(page, (down) => pressToEnd(page, down));
      await page.mouse.move(width / 2, height / 2);
      await expectBothEnds(page, (down) => page.mouse.wheel(0, down ? 2_000 : -2_000));
    });

    for (const [key, round] of Object.entries({
      Tab: ['Cancel', 'Delete', 'Cancel'],
      'Shift+Tab': ['Delete', 'Cancel', 'Delete'],
    })) {
      test(`${key} goes round the buttons, each on screen`, async ({ page }) => {
        await ask(page, look);

        for (const name of round) {
          await page.keyboard.press(key);
          await expect(button(page, name)).toBeFocused();
          await expect(button(page, name)).toBeInViewport({ ratio: 1 });
        }
      });
    }
  });
}

test.describe('by touch', () => {
  test.use({ hasTouch: true });

  for (const { width, height } of SMALL) {
    test(`a finger reaches the question and both buttons: ${width} x ${height}`, async ({
      page,
    }) => {
      await ask(page, { width, height, text: 200 });
      const session = await page.context().newCDPSession(page);
      const touch = (type: 'touchStart' | 'touchMove' | 'touchEnd', y?: number) =>
        session.send('Input.dispatchTouchEvent', {
          type,
          touchPoints: y === undefined ? [] : [{ x: width / 2, y }],
        });
      const swipe = async (from: number, to: number) => {
        await touch('touchStart', from);
        for (let step = 1; step <= 10; step++) {
          await touch('touchMove', from + ((to - from) * step) / 10);
        }
        await touch('touchEnd');
      };

      await expectBothEnds(page, async (down) => {
        const [low, high] = [height - 20, 20];
        for (let i = 0; i < 4; i++) await (down ? swipe(low, high) : swipe(high, low));
      });
      await button(page, 'Cancel').tap();
      await expect(dialog(page)).toHaveCount(0);
    });
  }
});

for (const text of [100, 200]) {
  test(`a long id is shown in full with text at ${text}%`, async ({ page }) => {
    await ask(page, { width: 320, height: 640, text }, LONG_ID);

    expect(await tooWide(page)).toEqual([]);
  });
}

for (const name of ['Cancel', 'Delete']) {
  test(`${name} stays on screen with the focus when the window shrinks or the text grows`, async ({
    page,
  }) => {
    await ask(page, { width: 390, height: 844, text: 100 });
    if (name === 'Delete') await page.keyboard.press('Tab');
    await expect(button(page, name)).toBeFocused();

    await page.setViewportSize({ width: 390, height: 120 });
    await expect(button(page, name)).toBeInViewport({ ratio: 1 });

    await page.setViewportSize({ width: 390, height: 400 });
    await setText(page, 200);
    await expect(button(page, name)).toBeInViewport({ ratio: 1 });
    await expect(button(page, name)).toBeFocused();
  });
}

for (const name of ['Cancel', 'Delete']) {
  test(`${name} is wholly on screen once it has grown with the text`, async ({ page }) => {
    await ask(page, { width: 390, height: 400, text: 100 });
    if (name === 'Delete') await page.keyboard.press('Tab');

    await setText(page, 200);
    // The buttons take a moment to grow, longer than the dialog.
    await settle(page);

    await expect(button(page, name)).toBeFocused();
    await expect(button(page, name)).toBeInViewport({ ratio: 1 });
    const { y, height } = (await button(page, name).boundingBox())!;
    expect(y + height, 'with room for the ring around it').toBeLessThanOrEqual(400 - 3);
  });
}

test('a person who reads keeps their place when the window changes', async ({ page }) => {
  await ask(page, { width: 320, height: 500, text: 200 });
  await page.mouse.move(160, 100);
  await page.mouse.wheel(0, 2_000);
  await expect(button(page, 'Cancel')).toBeInViewport({ ratio: 1 });

  const place = () => frame(page).evaluate((element) => element.scrollTop);
  const before = await place();
  expect(before).toBeGreaterThan(0);
  await page.setViewportSize({ width: 320, height: 480 });
  await expect(frame(page)).toHaveCSS('height', '480px');
  expect(await place()).toBe(before);
});

test('a person with a mouse keeps the question when the window shrinks', async ({ page }) => {
  await ask(page, { width: 390, height: 400, text: 100 }, 'my-project', () => opener(page).click());
  await expect(button(page, 'Cancel')).toBeFocused();

  await page.setViewportSize({ width: 390, height: 120 });
  await expect(frame(page)).toHaveCSS('height', '120px');
  // The dialog follows a change of size in the next frame, if at all.
  await page.waitForTimeout(200);
  expect(await frame(page).evaluate((element) => element.scrollTop)).toBe(0);
});

for (const { width, height } of [
  { width: 320, height: 640 },
  { width: 1280, height: 720 },
]) {
  test(`where it fits (${width} x ${height}) it does not scroll and the focus starts on Cancel`, async ({
    page,
  }) => {
    await ask(page, { width, height, text: 100 });

    await expect(button(page, 'Cancel')).toBeFocused();
    await expect(title(page)).not.toHaveAttribute('tabindex');
    const { inner, outer } = await frame(page).evaluate((element: HTMLElement) => ({
      inner: [element.scrollWidth, element.scrollHeight],
      outer: [element.offsetWidth, element.offsetHeight],
    }));
    expect(inner).toEqual(outer);
  });
}

for (const look of [
  { width: 320, height: 500, text: 200 },
  { width: 1280, height: 720, text: 100 },
]) {
  test.describe(`${look.width} x ${look.height} with text at ${look.text}%`, () => {
    test('Escape leaves the question, and Cancel gives the focus back', async ({ page }) => {
      await ask(page, look);
      await page.keyboard.press('Escape');
      await expect(dialog(page)).toBeVisible();
      await button(page, 'Cancel').press('Enter');

      await expect(dialog(page)).toHaveCount(0);
      await expect(opener(page)).toBeFocused();
    });

    test('Delete deletes', async ({ page }) => {
      await ask(page, look);
      await button(page, 'Delete').press('Enter');

      await expect(dialog(page)).toHaveCount(0);
      await expect(page).toHaveURL('/activations');
    });

    test('no accessibility error', async ({ page }) => {
      await ask(page, look);

      expect(await scan(page)).toEqual([]);
    });
  });
}
