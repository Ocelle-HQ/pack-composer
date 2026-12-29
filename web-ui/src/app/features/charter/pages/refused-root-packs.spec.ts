import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideSpartanHlm } from '@spartan-ng/helm/utils';

import { CharterPort } from '../data-access/charter-port';
import type { Activation, Offering } from '../data-access/charter.models';
import { ok, refused, type Result } from '../data-access/result';
import { FixtureCharterPort, FIXTURES } from '../testing';
import { ActivationPage } from './activation.page';

const NONE = 'Charter holds no packs to build on yet.';
const REFUSED = 'Charter refuses 1 pack closure';
const CLOSURE = { code: 'dependency_missing', detail: 'java needs foundation', root: 'java' };
const { packs } = FIXTURES.offering;

/** Opens an activation and looks only at the section "The packs it builds on". */
async function open(offering: Result<Offering>, activation: Activation = FIXTURES.activation) {
  const port = new FixtureCharterPort({ offering, activation: ok(activation, 200, '"sha256:etag"') });
  TestBed.configureTestingModule({
    providers: [provideRouter([]), provideSpartanHlm(), { provide: CharterPort, useValue: port }],
  });
  const fixture = TestBed.createComponent(ActivationPage);
  fixture.componentRef.setInput('activationId', 'my-project');
  const settle = async () => {
    await new Promise((resolve) => setTimeout(resolve, 0));
    await fixture.whenStable();
  };
  await settle();
  const page = fixture.nativeElement as HTMLElement;
  const section = page.querySelector<HTMLElement>('[aria-labelledby="roots-heading"]')!;
  const chooser = () => section.querySelector('app-pack-chooser');
  /** A list to choose from, with its button, that holds nothing to choose. */
  const emptyChoosers = () =>
    Array.from(section.querySelectorAll('app-pack-chooser')).filter((c) => !c.querySelector('input[type="checkbox"]'));
  const closures = () => section.querySelector('app-refused-closures');
  return { port, section, chooser, emptyChoosers, closures, settle };
}

describe('The packs an activation can build on', () => {
  afterEach(() => TestBed.resetTestingModule());

  it('are not shown as an empty list when Charter refuses the closures of those it holds', async () => {
    const { section, emptyChoosers } = await open(ok({ packs: [], refusedClosures: [CLOSURE] }));
    expect(section.textContent).toContain(REFUSED);
    expect(section.textContent).toContain(CLOSURE.detail);
    expect(section.textContent).not.toContain(NONE);
    expect(emptyChoosers()).toEqual([]);
  });

  it('are offered below the closures Charter refuses', async () => {
    const { section, chooser, closures } = await open(ok({ packs, refusedClosures: [CLOSURE] }));
    expect(section.textContent).toContain(REFUSED);
    expect(section.textContent).toContain(CLOSURE.detail);
    expect(section.textContent).not.toContain(NONE);
    expect(chooser()!.querySelectorAll('input[type="checkbox"]')).toHaveLength(packs.length);
    expect(closures()!.compareDocumentPosition(chooser()!)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    // Under the section's own h2, so that the boxes below do not seem to belong to the refusal.
    expect(closures()!.querySelector('h2')).toBeNull();
    expect(closures()!.querySelector('h3')!.textContent).toContain(REFUSED);
  });

  it('are offered without a word of refusal when Charter refuses none', async () => {
    const { chooser, closures } = await open(ok({ packs, refusedClosures: [] }));
    expect(chooser()).not.toBeNull();
    expect(closures()).toBeNull();
  });

  it.each<Offering>([{ packs: [] }, { packs: [], refusedClosures: [] }])(
    'are called none when Charter answers %j',
    async (offering) => {
      const { section, emptyChoosers, closures } = await open(ok(offering));
      expect(section.textContent).toContain(NONE);
      expect(closures()).toBeNull();
      expect(emptyChoosers()).toEqual([]);
    },
  );

  it('are not known when Charter refuses to read the offering, and the section says so', async () => {
    const { section, emptyChoosers } = await open(refused({ title: 'Forbidden', status: 403 }));
    expect(section.textContent).toContain('Charter refused to read the offering');
    expect(section.textContent).toContain('Forbidden');
    expect(emptyChoosers()).toEqual([]);
  });
});

describe('A pack an activation builds on that is not on offer', () => {
  afterEach(() => TestBed.resetTestingModule());

  it.each([
    ['its closure is refused', [CLOSURE]],
    ['the offering does not name it', []],
  ])('is kept by a save when %s', async (_, refusedClosures) => {
    const java = { packId: 'java', note: 'kept as it is' };
    const config = { ...FIXTURES.activation.config, packs: [java, { packId: 'foundation' }] };
    const { port, chooser, settle } = await open(ok({ packs, refusedClosures }), {
      ...FIXTURES.activation,
      config,
    });
    const labels = Array.from(chooser()!.querySelectorAll('label'));
    expect(labels.map((l) => l.querySelector('span')!.textContent)).toEqual(['foundation', 'python', 'java']);
    labels[1].querySelector('input')!.click();
    await settle();
    chooser()!.querySelector('button')!.click();
    await settle();
    expect(port.calls.filter((c) => c.method === 'replaceActivation').map((c) => c.args)).toEqual([
      ['my-project', { ...config, packs: [java, { packId: 'foundation' }, { packId: 'python' }] }, '"sha256:etag"'],
    ]);
  });
});
