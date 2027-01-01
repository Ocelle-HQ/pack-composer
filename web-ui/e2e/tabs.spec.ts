import { expect, test } from '@playwright/test';

import { ownFonts } from './own-fonts';

/** Rows of tabs on narrow windows and with enlarged text. */
const PAGES = [
  { url: '/activations/my-project', tabs: 6 },
  { url: '/packs/foundation', tabs: 3 },
  { url: '/register', tabs: 2 },
];

for (const { url, tabs } of PAGES) {
  test(`${url}: every tab is inside the window`, async ({ page }) => {
    await page.goto(url);
    // A tab changes its size over time, and would be measured on the way.
    await page.addStyleTag({ content: '* { transition: none !important; }' });
    await ownFonts(page);
    await expect(page.getByRole('tab')).toHaveCount(tabs);
    for (const width of [320, 360, 390, 600, 768, 1280]) {
      await page.setViewportSize({ width, height: 640 });
      for (const textSize of [100, 200]) {
        const row = await page.evaluate((size) => {
          const root = document.documentElement;
          root.style.fontSize = `${size}%`;
          const box = document.querySelector('[role=tablist]')!.getBoundingClientRect();
          const all = [...document.querySelectorAll('[role=tab]')];
          return {
            page: root.scrollWidth,
            tops: [...new Set(all.map((tab) => Math.round(tab.getBoundingClientRect().top)))],
            // Inside the row, and high enough to press.
            wrong: all
              .filter((tab) => {
                const { left, right, top, bottom, height } = tab.getBoundingClientRect();
                const inside =
                  left >= box.left && right <= box.right && top >= box.top && bottom <= box.bottom;
                return !inside || box.right > root.clientWidth || height < 24;
              })
              .map((tab) => tab.textContent),
          };
        }, textSize);
        const at = `${width} px, text ${textSize}%`;
        expect.soft(row.wrong, `outside at ${at}`).toEqual([]);
        if (textSize === 100) {
          expect.soft(row.page, `width of the page at ${at}`).toBe(width);
          if (width >= 768) expect.soft(row.tops, `one row at ${at}`).toHaveLength(1);
        }
      }
    }
  });
}
