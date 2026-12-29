import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideSpartanHlm } from '@spartan-ng/helm/utils';

import { CharterPort } from '../data-access/charter-port';
import type { Activation, Offering } from '../data-access/charter.models';
import { ok, refused, unavailable, type Result } from '../data-access/result';
import { FixtureCharterPort, FIXTURES } from '../testing';
import { ActivationPage } from './activation.page';
import { NewActivationPage } from './new-activation.page';

const MARK = 'not in the offering';
const NONE = 'Charter holds no packs to build on yet.';
const [foundation, python] = FIXTURES.offering.packs;
const GONE = { packId: 'gone', note: 'kept as it is' };

function stored(...packs: { packId: string }[]): Result<Activation> {
  return ok({ ...FIXTURES.activation, config: { ...FIXTURES.activation.config, packs } }, 200, '"sha256:etag"');
}
const offers = (...packs: Offering['packs']): Result<Offering> => ok({ packs, refusedClosures: [] });

/** Opens an activation's section "The packs it builds on"; what Charter answers can change while it is open. */
async function open(answers: ConstructorParameters<typeof FixtureCharterPort>[0] & object) {
  const port = new FixtureCharterPort(answers);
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
  const section = () => page.querySelector<HTMLElement>('[aria-labelledby="roots-heading"]')!;
  const labels = () => Array.from(section().querySelectorAll('label'));
  const idOf = (label: Element) => label.querySelector('span')!.textContent!;
  return {
    show: async (activationId: string) => {
      fixture.componentRef.setInput('activationId', activationId);
      await settle();
    },
    port,
    page,
    section,
    boxes: () => labels().map(idOf),
    ticked: () => labels().filter((l) => l.querySelector('input')!.checked).map(idOf),
    marked: () => labels().filter((l) => l.textContent?.includes(MARK)).map(idOf),
    reads: (method: keyof CharterPort) => port.calls.filter((c) => c.method === method).length,
    sent: () => port.calls.filter((c) => c.method === 'replaceActivation').map((c) => (c.args[1] as Activation['config']).packs),
    toggle: async (packId: string) => {
      const label = labels().find((l) => idOf(l) === packId);
      if (!label) throw new Error(`There is no box for ${packId}`);
      label.querySelector('input')!.click();
      await settle();
    },
    press: async (name: string) => {
      const button = Array.from(page.querySelectorAll('button')).find((b) => b.textContent?.trim() === name);
      if (!button) throw new Error(`There is no button "${name}"`);
      button.click();
      await settle();
    },
  };
}

describe('The packs an activation builds on', () => {
  afterEach(() => TestBed.resetTestingModule());

  it('are sent without the one taken out, each with all the document said of it', async () => {
    const { toggle, press, sent } = await open({ activation: stored({ packId: 'lost' }, GONE, foundation), offering: offers(foundation, python) });
    await toggle('lost');
    await press('Save packs');
    expect(sent()).toEqual([[GONE, foundation]]);
  });

  it('are shown and can be taken out when nothing is on offer', async () => {
    const { section, marked, toggle, press, sent } = await open({ activation: stored(GONE, { packId: 'foundation' }), offering: offers() });
    expect(section().textContent).toContain(NONE);
    expect(marked()).toEqual(['gone', 'foundation']);
    await toggle('foundation');
    await press('Save packs');
    expect(sent()).toEqual([[GONE]]);
  });

  it("stay as chosen when Charter refuses to store them, below Charter's words", async () => {
    const { page, ticked, toggle, press } = await open({
      activation: stored(GONE, { packId: 'foundation' }),
      offering: offers(foundation, python),
      // As a running Charter answers a document that names a pack it does not hold.
      replaceActivation: refused({
        title: 'Activation invalid',
        status: 422,
        code: 'activation_invalid',
        detail: 'The activation document names 1 thing(s) its packs do not hold.',
        violations: [{ pointer: '/packs/0/packId', code: 'unknown_pack', detail: "No pack is configured as 'gone'." }],
      }),
    });
    await toggle('python');
    await press('Save packs');
    const problem = page.querySelector('app-problem-view')!.textContent;
    for (const word of ['422 activation_invalid', '/packs/0/packId', 'unknown_pack', "No pack is configured as 'gone'."]) {
      expect(problem).toContain(word);
    }
    expect(ticked()).toEqual(['foundation', 'python', 'gone']);
  });

  it('leave nothing to show when the document names none and none is on offer', async () => {
    const { section } = await open({ activation: stored(), offering: offers() });
    expect(section().textContent).toContain(NONE);
    expect(section().querySelector('app-pack-chooser')).toBeNull();
  });

  it('do not appear on the page that creates an activation', async () => {
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideSpartanHlm(), { provide: CharterPort, useValue: new FixtureCharterPort() }],
    });
    const fixture = TestBed.createComponent(NewActivationPage);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    expect(Array.from(el.querySelectorAll('label input[type="checkbox"]'), (i) => (i as HTMLInputElement).checked)).toEqual([false, false]);
    expect(el.textContent).not.toContain(MARK);
  });
});

describe('Reading an activation again', () => {
  afterEach(() => TestBed.resetTestingModule());

  it('reads the offering too, and the boxes follow it', async () => {
    const answers = { offering: offers(foundation) };
    const { boxes, press, reads } = await open(answers);
    answers.offering = offers(foundation, python);
    await press('Read again');
    expect(boxes()).toEqual(['foundation', 'python']);
    expect(reads('offering')).toBe(2);
  });

  it('reads the offering too after a stale revision', async () => {
    const answers = { offering: offers(foundation, python), replaceActivation: refused({ title: 'Precondition Failed', status: 412 }) };
    const { marked, toggle, press, reads } = await open(answers);
    await toggle('python');
    await press('Save packs');
    expect(reads('offering')).toBe(1);
    answers.offering = offers(foundation);
    await press('Read it again');
    expect(marked()).toEqual(['python']);
  });

  it('keeps a choice that is not saved, also while the offering cannot be read', async () => {
    const answers = { offering: offers(foundation, python) };
    const { section, boxes, ticked, toggle, press } = await open(answers);
    await toggle('python');
    answers.offering = unavailable('charter', 'ECONNREFUSED');
    await press('Read again');
    expect(section().textContent).toContain('Charter is unavailable');
    expect(boxes()).toEqual([]);
    answers.offering = offers(foundation, python);
    await press('Read again');
    expect(ticked()).toEqual(['foundation', 'python']);
  });

  it.each([
    ['is refused', refused({ title: 'Pack unreadable', status: 500, detail: 'The activation builds on a pack that is not held.' }), 'The activation builds on a pack that is not held.', 'Read again'],
    ['is not answered', unavailable('network', 'Failed to fetch'), 'The local host did not answer.', 'Try again'],
  ])('says so among the packs when the read %s, and keeps a choice that is not saved', async (_, failure, words, again) => {
    const answers: { activation: Result<Activation> } = { activation: stored({ packId: 'foundation' }) };
    const { section, boxes, ticked, toggle, press } = await open(answers);
    await toggle('python');
    answers.activation = failure;
    await press('Read again');
    expect(section()?.textContent ?? '').toContain(words);
    expect(boxes()).toEqual([]);
    answers.activation = stored({ packId: 'foundation' });
    await press(again);
    expect(ticked()).toEqual(['foundation', 'python']);
  });

  it('says that the choice starts again when other packs are stored after a read that failed', async () => {
    const answers: { activation: Result<Activation> } = { activation: stored({ packId: 'foundation' }) };
    const { section, ticked, toggle, press } = await open(answers);
    await toggle('python');
    answers.activation = unavailable('network', 'Failed to fetch');
    await press('Read again');
    answers.activation = stored({ packId: 'gone' });
    await press('Read again');
    expect(ticked()).toEqual(['gone']);
    expect(section().textContent).toContain('The stored packs changed, so your choice starts again from them.');
  });

  it('says once in the section that Charter is being read again', async () => {
    const { port, section, press } = await open({});
    const lines = () => Array.from(section().querySelectorAll('[role="status"]')).filter((s) => s.textContent === 'Reading Charter again…').length;
    const answer: (() => void)[] = [];
    const activation = port.activation.bind(port);
    const offering = port.offering.bind(port);
    port.activation = (id) => new Promise((resolve) => answer.push(() => resolve(activation(id))));
    port.offering = () => new Promise((resolve) => answer.push(() => resolve(offering())));
    const read = press('Read again');
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(answer).toHaveLength(2);
    expect(lines()).toBe(1);
    answer.forEach((a) => a());
    await read;
    expect(lines()).toBe(0);
  });

  it('starts from what is stored when it is another activation', async () => {
    const answers: { activation: Result<Activation> } = { activation: stored({ packId: 'foundation' }) };
    const { section, show, ticked, toggle } = await open(answers);
    await toggle('python');
    answers.activation = unavailable('network', 'Failed to fetch');
    await show('other');
    answers.activation = stored({ packId: 'foundation' });
    await show('third');
    expect(ticked()).toEqual(['foundation']);
    expect(section().textContent).not.toContain('starts again');
  });

  it('does not read the offering after a write', async () => {
    const { toggle, press, reads } = await open({});
    await toggle('python');
    await press('Save packs');
    expect(reads('activation')).toBe(2);
    expect(reads('offering')).toBe(1);
  });

  it('takes no tick and no save until the answer is in, since it could drop them', async () => {
    const { port, page, section, toggle, press } = await open({});
    const controls = () => Array.from(section().querySelectorAll('input, button'), (c) => c.matches(':disabled'));
    await toggle('python');
    expect(controls()).toEqual([false, false, false]);
    let answer!: () => void;
    const read = port.activation.bind(port);
    port.activation = (id) => new Promise((resolve) => (answer = () => resolve(read(id))));
    const saved = press('Save packs');
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(page.textContent).toContain('Build on foundation, python: done');
    expect(controls()).toEqual([true, true, true]);
    answer();
    await saved;
    expect(controls()).toEqual([false, false, false]);
  });
});
