import { TestBed } from '@angular/core/testing';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { provideSpartanHlm } from '@spartan-ng/helm/utils';

import { CharterPort } from '../data-access/charter-port';
import type { Activation, ActivationList } from '../data-access/charter.models';
import { ok, refused, unavailable, type Result } from '../data-access/result';
import { FIXTURES, FixtureCharterPort } from '../testing';
import { ActivationPage } from './activation.page';

const NOT_CURRENT = refused({ title: 'Precondition Failed', status: 412 });
const LOCKED = refused({ title: 'Artifact locked', status: 409 });
const UNSERVED = refused({ title: 'Pack unreadable', status: 500 });
const NO_ANSWER = unavailable('charter', 'socket hang up');
const CHANGED = ok({ revision: 'sha256:bbb', applied: [], cleared: [], skipped: {}, warnings: [] });

const at = (revision: string): Result<Activation> => ok(FIXTURES.activation, 200, `"${revision}"`);
const listAt = (revision: string): Result<ActivationList> => ok({ items: [{ activationId: 'one', revision }], unreadable: [] });

const STALE = 'The activation changed since this page read it. Nothing was written.';
const STALE_IN_LIST = "The activation is no longer at the revision Charter's list gave. Nothing was deleted.";

describe('The notice that a write was made from an old state', () => {
  let harness: RouterTestingHarness;
  let port: FixtureCharterPort;
  /** What Charter answers from now on. */
  let activation: Result<Activation>;
  let list: Result<ActivationList>;
  let change: Result<unknown>;
  /** The reads of the activation that wait for their answer, while they are held back. */
  let held: (() => void)[] | null;

  const page = () => harness.fixture.nativeElement as HTMLElement;
  const text = () => (page().textContent ?? '').replace(/\s+/g, ' ');
  const nameOf = (e: Element | null) => e?.getAttribute('aria-label') ?? e?.textContent?.trim() ?? '';
  const button = (name: string, root: ParentNode = page()) => Array.from(root.querySelectorAll('button')).find((b) => nameOf(b) === name)!;
  const focused = () => (document.activeElement === document.body ? 'nothing' : nameOf(document.activeElement));

  async function settle(): Promise<void> {
    for (let i = 0; i < 4; i++) {
      harness.detectChanges();
      await new Promise((resolve) => setTimeout(resolve));
    }
  }
  async function press(name: string, root?: ParentNode): Promise<void> {
    const b = button(name, root);
    b.focus();
    b.click();
    await settle();
  }
  /** Lets the held reads answer with what Charter says now. */
  async function answerReads(): Promise<void> {
    const waiting = held!;
    held = null;
    waiting.forEach((answer) => answer());
    await settle();
  }
  async function goTo(id: string): Promise<void> {
    await harness.navigateByUrl(`/activations/${id}`);
    await settle();
  }

  async function open(): Promise<void> {
    port = new FixtureCharterPort();
    vi.spyOn(port, 'activation').mockImplementation(() => {
      const answer = activation;
      return held ? new Promise((resolve) => held!.push(() => resolve(activation))) : Promise.resolve(answer);
    });
    vi.spyOn(port, 'activations').mockImplementation(() => Promise.resolve(list));
    vi.spyOn(port, 'excludeArtifact').mockImplementation(() => Promise.resolve(change as never));
    vi.spyOn(port, 'deleteActivation').mockImplementation(() => Promise.resolve(change as never));
    TestBed.configureTestingModule({
      providers: [
        provideRouter([{ path: 'activations/:activationId', component: ActivationPage }], withComponentInputBinding()),
        provideSpartanHlm(),
        { provide: CharterPort, useValue: port },
      ],
    });
    harness = await RouterTestingHarness.create();
    document.body.append(page());
    await goTo('one');
  }
  const EXCLUDE = () => Array.from(page().querySelectorAll('button')).map(nameOf).find((n) => n.startsWith('Exclude '))!;

  beforeEach(() => {
    [activation, list, change, held] = [at('sha256:aaa'), listAt('sha256:aaa'), NOT_CURRENT, null];
  });
  afterEach(() => page().remove());

  // Both buttons read all of the page again. What can come of it is shown with "Read again".
  for (const name of ['Read again', 'Read it again']) {
    it(`stays after "${name}" until the activation is read again, and is gone then`, async () => {
      await open();
      await press(EXCLUDE());
      held = [];
      activation = at('sha256:bbb');
      await press(name);
      expect(text()).toContain(STALE);
      await answerReads();
      expect(text()).not.toContain(STALE);
      await press(EXCLUDE());
      expect(vi.mocked(port.excludeArtifact).mock.lastCall?.at(-1)).toBe('"sha256:bbb"');
    });
  }

  it('is gone too when the activation is at the same revision', async () => {
    await open();
    await press(EXCLUDE());
    expect(text()).toContain(STALE);
    await press('Read again');
    expect(text()).not.toContain(STALE);
  });

  for (const [what, answer] of [['is refused', UNSERVED], ['is not answered', NO_ANSWER]] as const) {
    it(`stays when reading ${what}, and goes once it is answered`, async () => {
      await open();
      await press(EXCLUDE());
      activation = answer;
      await press('Read again');
      expect(text()).toContain(STALE);
      expect(focused()).toBe('Read again');
      activation = at('sha256:bbb');
      await press('Read again');
      expect(text()).not.toContain(STALE);
    });
  }

  it('leaves the focus on "Read again"', async () => {
    await open();
    await press(EXCLUDE());
    await press('Read again');
    expect(text()).not.toContain(STALE);
    expect(focused()).toBe('Read again');
  });

  it('keeps the focus on "Read it again" until it goes, then hands it to the chosen tab', async () => {
    await open();
    await press(EXCLUDE());
    await press('Packs');
    held = [];
    await press('Read it again');
    expect(focused()).toBe('Read it again');
    await answerReads();
    expect(focused()).toBe('Packs');
  });

  it('goes when a section reads the activation again', async () => {
    await open();
    await press(EXCLUDE());
    await press('Document');
    activation = NO_ANSWER;
    await press('Read again');
    expect(text()).toContain(STALE);
    activation = at('sha256:bbb');
    await press('Try again');
    expect(text()).not.toContain(STALE);
    // The section takes the focus of its button, as it does without a notice.
    expect(focused()).toBe('The packs it builds on');
  });

  it('leaves the focus in a confirmation that is open', async () => {
    await open();
    await press(EXCLUDE());
    held = [];
    await press('Read again');
    await press('Delete');
    button('Cancel', document.querySelector('hlm-alert-dialog-content')!).focus();
    await answerReads();
    expect(text()).not.toContain(STALE);
    expect(focused()).toBe('Cancel');
  });

  it('is told anew when a second change, made while the activation was read again, is refused after that', async () => {
    await open();
    await press(EXCLUDE());
    held = [];
    await press('Read again');
    let answer!: () => void;
    vi.mocked(port.excludeArtifact).mockImplementation(() => new Promise((resolve) => (answer = () => resolve(NOT_CURRENT))));
    await press(EXCLUDE());
    await answerReads();
    expect(text()).not.toContain(STALE);
    answer();
    await settle();
    expect(text()).toContain(STALE);
    await press('Read again');
    expect(text()).not.toContain(STALE);
  });

  it('is not taken away by a read that was asked for before the write', async () => {
    await open();
    held = [];
    await press('Read again');
    await press(EXCLUDE());
    expect(text()).toContain(STALE);
    await answerReads();
    expect(text()).toContain(STALE);
    await press('Read again');
    expect(text()).not.toContain(STALE);
  });

  it('is told to a person who comes back to the activation, and goes once it is read again', async () => {
    await open();
    // An earlier reading does not count for what is told later.
    await press('Read again');
    let answer!: () => void;
    vi.mocked(port.excludeArtifact).mockImplementation(() => new Promise((resolve) => (answer = () => resolve(NOT_CURRENT))));
    await press(EXCLUDE());
    await goTo('two');
    answer();
    await settle();
    await goTo('one');
    expect(text()).toContain(STALE);
    await press('Read again');
    expect(text()).not.toContain(STALE);
  });

  for (const [what, answer, words] of [
    ['that a change is done', CHANGED, ': done'],
    ['that a change was refused for another reason', LOCKED, 'was refused'],
    ['that it is not known whether a change happened', NO_ANSWER, 'it is not known whether the write happened'],
  ] as const) {
    it(`is the only one that goes: a notice ${what} stays`, async () => {
      await open();
      change = answer;
      await press(EXCLUDE());
      expect(text()).toContain(words);
      await press('Read again');
      expect(text()).toContain(words);
    });
  }

  describe("about the revision that Charter's list gave", () => {
    beforeEach(async () => {
      activation = UNSERVED;
      await open();
      await press('Delete');
      await press('Delete', document.querySelector('hlm-alert-dialog-content')!);
      expect(text()).toContain(STALE_IN_LIST);
    });

    for (const name of ['Read again', 'Read it again']) {
      it(`goes after "${name}" once the list is read again, although the activation is refused as before`, async () => {
        held = [];
        list = listAt('sha256:bbb');
        await press(name);
        expect(text()).toContain(STALE_IN_LIST);
        await answerReads();
        expect(text()).not.toContain(STALE_IN_LIST);
      });
    }

    it('goes once the activation is read', async () => {
      activation = at('sha256:bbb');
      await press('Read again');
      expect(text()).not.toContain(STALE_IN_LIST);
    });

    it('stays when neither can be read, and leaves the focus to the section that reads the list then', async () => {
      list = NO_ANSWER;
      await press('Read again');
      expect(text()).toContain(STALE_IN_LIST);
      list = listAt('sha256:bbb');
      await press('Try again');
      expect(text()).not.toContain(STALE_IN_LIST);
      expect(focused()).toBe('Charter refused to read this activation');
    });

    it('stays when only the activation was asked for and is refused as before', async () => {
      await press('Document');
      const again = Array.from(page().querySelectorAll('button')).filter((b) => nameOf(b) === 'Read it again').at(-1)!;
      again.click();
      await settle();
      expect(text()).toContain(STALE_IN_LIST);
    });
  });
});
