import type { Page } from '@playwright/test';

/**
 * Waits until the page has its own fonts. Until they are in, it shows another
 * one, which is wider, so what is measured before then is not what stays.
 * They are asked for here, because a page asks for a font only once it draws
 * text with it. A font that cannot be loaded fails the check.
 */
export const ownFonts = (page: Page) =>
  page.evaluate(async () => {
    await Promise.all([...document.fonts].map((font) => font.load()));
  });
