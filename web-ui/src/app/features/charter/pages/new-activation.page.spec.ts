import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { provideSpartanHlm } from '@spartan-ng/helm/utils';

import { CharterPort } from '../data-access/charter-port';
import { ok, refused, unavailable } from '../data-access/result';
import { FixtureCharterPort } from '../testing';
import { NewActivationPage } from './new-activation.page';

@Component({ template: '' })
class Stub {}

/** Types the id, chooses both packs offered (the later one first) and creates. */
async function create(port: FixtureCharterPort, id: string) {
  TestBed.configureTestingModule({
    providers: [
      provideRouter([
        { path: 'activations/:activationId', component: Stub },
        { path: 'activations', component: Stub },
      ]),
      provideSpartanHlm(),
      { provide: CharterPort, useValue: port },
    ],
  });
  const fixture = TestBed.createComponent(NewActivationPage);
  const settle = async () => {
    await new Promise((resolve) => setTimeout(resolve, 0));
    await fixture.whenStable();
  };
  await settle();
  const el = fixture.nativeElement as HTMLElement;
  const input = Array.from(el.querySelectorAll('label'))
    .find((l) => l.querySelector('span')?.textContent === 'Id')
    ?.querySelector('input') as HTMLInputElement;
  input.value = id;
  input.dispatchEvent(new Event('input'));
  const [first, second] = Array.from(el.querySelectorAll<HTMLInputElement>('input[type=checkbox]'));
  second.click();
  first.click();
  await settle();
  const press = async () => {
    const button = Array.from(el.querySelectorAll('button')).find(
      (b) => b.textContent?.trim() === 'Create activation',
    );
    (button as HTMLButtonElement).click();
    await settle();
  };
  await press();
  const writes = port.calls.filter((c) => c.method === 'createActivation').map((c) => c.args);
  return { el, press, writes, url: TestBed.inject(Router).url };
}

const CONFIG = { schemaVersion: 2, packs: [{ packId: 'foundation' }, { packId: 'python' }] };

describe('NewActivationPage', () => {
  afterEach(() => TestBed.resetTestingModule());

  it.each([
    ['empty', ''],
    ['only spaces', '   '],
  ])('lets Charter choose the id when it is %s, and opens it', async (_, id) => {
    const { writes, url } = await create(new FixtureCharterPort(), id);
    expect(writes).toStrictEqual([[CONFIG, undefined]]);
    expect(url).toBe('/activations/01MINTED');
  });

  it('sends a typed id trimmed and opens the id Charter answered', async () => {
    const port = new FixtureCharterPort({
      createActivation: ok(
        { activationId: 'as-charter-has-it', revision: 'r', config: CONFIG },
        201,
      ),
    });
    const { writes, url } = await create(port, '  mine  ');
    expect(writes).toStrictEqual([[CONFIG, 'mine']]);
    expect(url).toBe('/activations/as-charter-has-it');
  });

  it('offers no second create while Charter has not answered', async () => {
    const port = new FixtureCharterPort();
    let sent = 0;
    port.createActivation = () => {
      sent++;
      return new Promise(() => {});
    };
    const page = await create(port, 'mine');
    await page.press();
    expect(sent).toBe(1);
  });

  it.each([
    ['refuses', refused({ title: 'Conflict', status: 409 }), 'Conflict'],
    ['does not answer', unavailable('charter', 'ECONNREFUSED'), 'Charter could not be reached'],
  ])(
    'stays, says so and can be tried again when Charter %s the create',
    async (_, answer, shown) => {
      const port = new FixtureCharterPort({ createActivation: answer });
      const { el, press, writes, url } = await create(port, 'mine');
      expect(writes).toHaveLength(1);
      expect(el.textContent).toContain(shown);
      expect(url).toBe('/');

      await press();
      expect(port.calls.filter((c) => c.method === 'createActivation')).toHaveLength(2);
    },
  );
});
