import type { Page } from '@playwright/test';

/**
 * Gives the refusal of a change these violations. The fixtures refuse without
 * any, so the script gets them on its way to the page. Call before `goto`.
 */
export const withViolations = (page: Page, ...violations: object[]) =>
  page.route('**/*.js', async (route) => {
    const response = await route.fetch();
    const body = (await response.text()).replace(/status: ?409,/, `status: 409, violations: ${JSON.stringify(violations)},`);
    await route.fulfill({ response, body });
  });
