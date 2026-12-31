import { routes } from './app.routes';
import { CHARTER_ROUTES } from './features/charter/charter.routes';
import { AppShell } from './layout/app-shell';

describe('the top-level routes', () => {
  it('are the shell with the Charter routes, and the catch-all redirect', async () => {
    expect(routes, 'a new page must also be listed in e2e/accessibility.spec.ts').toStrictEqual([
      { path: '', component: AppShell, loadChildren: expect.any(Function) },
      { path: '**', redirectTo: '' },
    ]);
    const load = routes[0].loadChildren as () => Promise<unknown>;
    expect(await load()).toBe(CHARTER_ROUTES);
  });
});
