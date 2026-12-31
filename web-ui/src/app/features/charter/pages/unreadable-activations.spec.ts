import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideSpartanHlm } from '@spartan-ng/helm/utils';

import { CharterPort } from '../data-access/charter-port';
import type { ActivationList } from '../data-access/charter.models';
import { ok } from '../data-access/result';
import { FixtureCharterPort } from '../testing';
import { ActivationsPage } from './activations.page';

const NONE = 'Charter stores no activation yet.';
const UNREADABLE = 'Charter could not read';

async function open(activations: ActivationList) {
  const port = new FixtureCharterPort({ activations: ok(activations) });
  TestBed.configureTestingModule({
    providers: [provideRouter([]), provideSpartanHlm(), { provide: CharterPort, useValue: port }],
  });
  const fixture = TestBed.createComponent(ActivationsPage);
  await new Promise((resolve) => setTimeout(resolve, 0));
  await fixture.whenStable();
  return fixture.nativeElement as HTMLElement;
}

describe('The list of activations', () => {
  afterEach(() => TestBed.resetTestingModule());

  it('says how many Charter could not read, not that there are none, when it could read none', async () => {
    const el = await open({ items: [], unreadable: [{}, {}] });
    expect(el.textContent).not.toContain(NONE);
    expect(el.textContent).toContain(`${UNREADABLE} 2 stored activation(s).`);
    expect(el.querySelector('table')).toBeNull();
  });

  it('shows what Charter could read beside how many it could not', async () => {
    const el = await open({ items: [{ activationId: 'my-project' }], unreadable: [{}, {}] });
    expect(el.querySelector('tbody')?.textContent ?? '').toContain('my-project');
    expect(el.textContent).toContain(`${UNREADABLE} 2 stored activation(s).`);
    expect(el.textContent).not.toContain(NONE);
  });

  it.each<ActivationList>([{ items: [] }, { items: [], unreadable: [] }])(
    'says that there are none when Charter answers %j',
    async (activations) => {
      const el = await open(activations);
      expect(el.textContent).toContain(NONE);
      expect(el.textContent).not.toContain(UNREADABLE);
      expect(el.querySelector('table')).toBeNull();
    },
  );
});
