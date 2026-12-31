import { expect, test, type Page } from '@playwright/test';

/**
 * The violations of a refusal are a table. On a narrow page they are drawn as
 * blocks below each other, and a browser may take a table drawn so for plain
 * text. So this reads the tree that the browser gives to a screen reader.
 */

const VIOLATION = { pointer: '/directives/0', code: 'artifact_reference_unresolved', detail: 'No pack holds it.' };
const TABLE = ['table', 'rowgroup', 'row', 'columnheader', 'cell'];

/** The parts of the table with their names, in order, as the browser gives them to a screen reader. */
async function parts(page: Page): Promise<string[]> {
  const cdp = await page.context().newCDPSession(page);
  const { nodes } = await cdp.send('Accessibility.getFullAXTree');
  await cdp.detach();
  const byId = new Map(nodes.map((n) => [n.nodeId, n]));
  const walk = (id: string): string[] => {
    const { ignored, role, name, childIds = [] } = byId.get(id)!;
    const named = ['columnheader', 'cell'].includes(role?.value) ? ` ${name?.value}` : '';
    return [...(!ignored && TABLE.includes(role?.value) ? [`${role?.value}${named}`] : []), ...childIds.flatMap(walk)];
  };
  return walk(nodes.find((n) => n.role?.value === 'alert')!.nodeId);
}

test('the violations are a table to a screen reader, side by side and below each other', async ({ page }) => {
  // The fixtures refuse without violations, so the script gets one on its way to the page.
  await page.route('**/*.js', async (route) => {
    const response = await route.fetch();
    const body = (await response.text()).replace(/status: ?409,/, `status: 409, violations: [${JSON.stringify(VIOLATION)}],`);
    await route.fulfill({ response, body });
  });
  await page.goto('/activations/my-project');
  await page.getByRole('button', { name: 'Exclude agent_profile generic-agent' }).click();
  const table = page.getByRole('alert').locator('table');
  await expect(table).toBeVisible();
  // Not all browsers keep the meaning of a table that is drawn as blocks, unless it is said.
  const said = () => table.evaluate((t) => [t, ...t.querySelectorAll('*')].map((e) => `${e.localName} ${e.getAttribute('role')}`));

  for (const { width, display } of [{ width: 1280, display: 'table' }, { width: 390, display: 'block' }]) {
    await page.setViewportSize({ width, height: 800 });
    await expect(table).toHaveCSS('display', display);
    expect(await parts(page), `at ${width}`).toEqual([
      'table',
      'rowgroup',
      'row',
      'columnheader Pointer',
      'columnheader Code',
      'columnheader Detail',
      'rowgroup',
      'row',
      `cell ${VIOLATION.pointer}`,
      `cell ${VIOLATION.code}`,
      `cell ${VIOLATION.detail}`,
    ]);
  }
  expect(await said()).toEqual([
    'table table',
    'thead rowgroup',
    'tr row',
    ...Array(3).fill('th columnheader'),
    'tbody rowgroup',
    'tr row',
    ...Array(3).fill('td cell'),
  ]);
});
