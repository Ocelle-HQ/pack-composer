import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideSpartanHlm } from '@spartan-ng/helm/utils';

import { CharterPort } from '../data-access/charter-port';
import type { Offering } from '../data-access/charter.models';
import { ok } from '../data-access/result';
import { FixtureCharterPort, FIXTURES } from '../testing';
import { NewActivationPage } from './new-activation.page';

const NONE = 'Charter holds no packs to build on yet.';
const REFUSED = 'Charter refuses 1 pack closure';
const CLOSURE = { code: 'dependency_missing', detail: 'python needs foundation' };
const { packs } = FIXTURES.offering;

async function open(offering: Offering) {
  const port = new FixtureCharterPort({ offering: ok(offering) });
  TestBed.configureTestingModule({
    providers: [provideRouter([]), provideSpartanHlm(), { provide: CharterPort, useValue: port }],
  });
  const fixture = TestBed.createComponent(NewActivationPage);
  await new Promise((resolve) => setTimeout(resolve, 0));
  await fixture.whenStable();
  const el = fixture.nativeElement as HTMLElement;
  const chooser = () => el.querySelector('app-pack-chooser');
  return { el, chooser };
}

describe('The packs a new activation can build on', () => {
  afterEach(() => TestBed.resetTestingModule());

  it('are not called none when Charter refuses the closures of those it holds', async () => {
    const { el, chooser } = await open({ packs: [], refusedClosures: [CLOSURE] });
    expect(el.textContent).not.toContain(NONE);
    expect(el.textContent).toContain(REFUSED);
    expect(el.textContent).toContain(CLOSURE.detail);
    expect(chooser()).toBeNull();
  });

  it('are offered below the closures Charter refuses', async () => {
    const { el, chooser } = await open({ packs, refusedClosures: [CLOSURE] });
    expect(el.textContent).toContain(REFUSED);
    expect(el.textContent).toContain(CLOSURE.detail);
    expect(chooser()!.querySelectorAll('input[type="checkbox"]')).toHaveLength(packs.length);
    const closures = el.querySelector('app-refused-closures')!;
    expect(closures.compareDocumentPosition(chooser()!)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    expect(el.textContent).not.toContain(NONE);
  });

  it.each<Offering>([{ packs: [] }, { packs: [], refusedClosures: [] }])(
    'are called none when Charter answers %j',
    async (offering) => {
      const { el, chooser } = await open(offering);
      expect(el.textContent).toContain(NONE);
      expect(el.querySelector('app-refused-closures')).toBeNull();
      expect(chooser()).toBeNull();
    },
  );
});
