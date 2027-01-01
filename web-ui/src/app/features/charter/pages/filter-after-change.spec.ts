import { LiveAnnouncer } from '@angular/cdk/a11y';
import type { Type } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { CharterPort, FETCH, provideCharterHttp } from '../data-access';
import { PackState } from '../state';
import { ActivationPage } from './activation.page';
import { PackPage } from './pack.page';

const APART = 'The list of artefacts and the rest of the page may not match. Read again to bring them together.';
const READING = 'Reading Charter again…';
const PACK = 'packs/foundation';
const ROWS = `${PACK}/artifacts`;
const ACTIVATION = 'activations/my-project';
/** Without a filter, the summary and the list of an activation are asked for in the same words. */
const EFFECTIVE = `${ACTIVATION}/artifacts`;

const problem = (status: number, title: string, headers = {}) => () =>
  new Response(JSON.stringify({ title, status, code: 'a_code' }), { status, headers });
const DOWN = problem(502, 'Charter is unavailable', { 'x-pack-composer-host': 'host_charter_unavailable' });
const REFUSED = problem(500, 'Stale input');

/**
 * A stand-in for Charter with packs that have a revision each, and activations
 * that build on the pack "foundation" and have one of their own. Rows are named
 * after what they are of, two to a page. Reads that are slow wait until the
 * test lets them through; Charter looks at what it holds only then.
 */
class Charter {
  readonly packs: Record<string, string> = { foundation: 'one', extra: 'one' };
  activation = 'one';
  /** The packs that the stored activation builds on. */
  stored = ['foundation'];
  /** How many artefacts there are. */
  count = 3;
  unmarked = false;
  slow: (path: string) => boolean = () => false;
  failure: (path: string) => (() => Response) | undefined = () => undefined;
  /** What was asked for, in order; a write with its method and the entity tag it names. */
  asked: string[] = [];
  private waiting: { path: string; answer: () => void }[] = [];

  readonly fetch = (url: string, init: RequestInit = {}): Promise<Response> => {
    const path = url.replace('/api/charter/', '');
    const write = init.method && init.method !== 'GET';
    const tag = (init.headers as Record<string, string> | undefined)?.['if-match'];
    this.asked.push(write ? `${init.method} ${path} ${tag}` : path);
    const answer = () => (write ? this.write() : this.read(path));
    if (!this.slow(write ? 'write' : path)) return Promise.resolve(answer());
    return new Promise((resolve) => this.waiting.push({ path: write ? 'write' : path, answer: () => resolve(answer()) }));
  };

  /** How many reads of a path wait. */
  waits(path: string): number {
    return this.waiting.filter((w) => w.path === path).length;
  }

  letThrough(path: string, nth = 0): void {
    const found = this.waiting.filter((w) => w.path === path)[nth];
    expect(found, `${path} waits for an answer`).toBeDefined();
    this.waiting = this.waiting.filter((w) => w !== found);
    found.answer();
  }

  private write(): Response {
    this.activation = 'written';
    return new Response(JSON.stringify({ revision: 'revision-written', applied: [] }));
  }

  private read(path: string): Response {
    const failure = this.failure(path);
    if (failure) return failure();
    const { pathname, searchParams } = new URL(path, 'http://host');
    const [, , id, part] = pathname.split('/');
    const headers: Record<string, string> = this.unmarked ? {} : { 'charter-source-fingerprint': JSON.stringify(this.packs) };
    if (path === ACTIVATION) headers['etag'] = `"${this.activation}"`;
    if (path.startsWith('activations') && searchParams.get('pageCursor') && !searchParams.get('pageCursor')!.startsWith(this.mark)) {
      return new Response(JSON.stringify({ title: 'Bad Request', status: 400 }), { status: 400 });
    }
    return new Response(JSON.stringify(path.startsWith('packs') ? this.pack(id, part, searchParams) : this.other(path, id, part, searchParams)), { headers });
  }

  private get mark(): string {
    return `${this.activation}/${this.packs['foundation']}`;
  }

  private pack(packId: string, part: string | undefined, query: URLSearchParams): unknown {
    const revision = this.packs[packId];
    if (part === 'presets') return { items: [{ id: `preset-${revision}` }] };
    if (part === 'doc') return { text: `document-${revision}` };
    if (part !== 'artifacts') return { packId, version: '1', revision: `revision-${revision}`, registrationState: 'registered' };
    const [items, page] = this.page(query, revision, '');
    return { items: items.map((id) => ({ kind: query.get('kind') ?? 'directive', id })), page };
  }

  private other(path: string, activationId: string, part: string | undefined, query: URLSearchParams): unknown {
    const packs = ['foundation', 'extra'].map((packId) => ({ packId, version: '1', dependsOn: [], registrationState: 'registered' }));
    if (path === 'offering') return { packs };
    if (path === 'offering/kinds') {
      const _links = { artifacts: { href: '' }, effective: { href: '' } };
      return { kinds: ['directive', 'tactic'].map((kind) => ({ kind, artifact: true, activatable: true, _links })) };
    }
    if (part === 'packs') return { packs: [packs[0]] };
    const marks = { activationId, revision: `revision-${this.activation}`, governanceFingerprint: `governance-${this.packs['foundation']}` };
    if (part === 'tensions') return { ...marks, tensions: [], findings: [] };
    if (part === 'skipped') return { ...marks, report: {} };
    if (part !== 'artifacts') return { ...marks, config: { schemaVersion: 2, packs: this.stored.map((packId) => ({ packId })) } };
    const [items, pageInfo] = this.page(query, this.mark.replace('/', '.'), this.mark);
    return {
      ...marks,
      summary: { active: 3 },
      items: items.map((artifactId) => ({ kind: query.get('kind') ?? 'directive', artifactId, packId: 'foundation', state: 'active', _links: { 'effective-artifact': { href: '' } } })),
      pageInfo,
    };
  }

  private page(query: URLSearchParams, name: string, mark: string): [string[], object] {
    const start = Number(query.get('pageCursor')?.split('@')[1] ?? 0);
    const size = Number(query.get('pageSize') ?? 2);
    const ids = Array.from({ length: this.count }, (_, i) => `${name}-${i + 1}`).slice(start, start + size);
    const hasNextPage = start + size < this.count;
    return [ids, { hasNextPage, nextPageCursor: hasNextPage ? `${mark}@${start + size}` : null, pageSize: size }];
  }
}

interface Shown {
  readonly of: string;
  readonly page: Type<unknown>;
  readonly input: string;
  readonly id: string;
  readonly note: string;
  /** The words around the list that name a revision. */
  readonly facts: (revision: string) => string;
  readonly rows: (revision: string, count: number) => string[];
  readonly change: (charter: Charter, revision: string) => void;
  /** The list, narrowed to a kind. */
  readonly narrowed: (kind: string) => string;
  /** All that "Read again" asks for, with the list as it is narrowed. */
  readonly all: (list: string) => string[];
  /** The read of the facts, and which of those that wait for it at the first load. */
  readonly factsPath: string;
  readonly listPath: string;
}

const count = (n: number) => Array.from({ length: n }, (_, i) => i + 1);

const OF_PACK: Shown = {
  of: 'a pack',
  page: PackPage,
  input: 'packId',
  id: 'foundation',
  note: `This pack may have changed while the page was open. ${APART}`,
  facts: (revision) => `revision-${revision}`,
  rows: (revision, n) => count(n).map((i) => `${revision}-${i}`),
  change: (charter, revision) => (charter.packs['foundation'] = revision),
  narrowed: (kind) => `${ROWS}?kind=${kind}`,
  all: (list) => [PACK, `${PACK}/doc`, `${PACK}/presets`, list],
  factsPath: PACK,
  listPath: ROWS,
};

const OF_ACTIVATION: Shown = {
  of: 'an activation',
  page: ActivationPage,
  input: 'activationId',
  id: 'my-project',
  note: `This activation or one of its packs may have changed while the page was open. ${APART}`,
  facts: (revision) => `revision-${revision}`,
  rows: (revision, n) => count(n).map((i) => `${revision}.one-${i}`),
  change: (charter, revision) => (charter.activation = revision),
  narrowed: (kind) => `${EFFECTIVE}?kind=${kind}`,
  all: (list) => [ACTIVATION, EFFECTIVE, `${ACTIVATION}/packs`, `${ACTIVATION}/skipped`, `${ACTIVATION}/tensions`, `${PACK}/presets`, list],
  factsPath: ACTIVATION,
  listPath: EFFECTIVE,
};

/** An activation of which only a pack is replaced. */
const OF_ACTIVATION_PACK: Shown = {
  ...OF_ACTIVATION,
  of: 'an activation, by one of its packs,',
  facts: (revision) => `governance-${revision}`,
  rows: (revision, n) => count(n).map((i) => `one.${revision}-${i}`),
  change: OF_PACK.change,
};

const PAGES = [OF_PACK, OF_ACTIVATION];

let el: HTMLElement;

async function open(shown: Shown, charter = new Charter()) {
  TestBed.configureTestingModule({
    providers: [provideRouter([]), provideCharterHttp(), { provide: FETCH, useValue: charter.fetch }],
  });
  const said = vi.spyOn(TestBed.inject(LiveAnnouncer), 'announce');
  const fixture = TestBed.createComponent(shown.page);
  el = fixture.nativeElement as HTMLElement;
  document.body.append(el);
  /** Whether the note was drawn at any moment since the last look. */
  let seen = false;
  const settle = async () => {
    for (let i = 0; i < 8; i++) {
      fixture.detectChanges();
      seen ||= el.textContent!.includes(APART);
      await new Promise((resolve) => setTimeout(resolve));
    }
  };
  const show = async (id: string) => {
    fixture.componentRef.setInput(shown.input, id);
    await settle();
  };
  await show(shown.id);

  const filter = (nth = 0) => el.querySelectorAll('select')[nth];
  /** Chooses in a filter as the keyboard does. Gives what Charter was asked for then. */
  const choose = async (value: string, nth = 0) => {
    charter.asked = [];
    filter(nth).focus();
    filter(nth).value = value;
    filter(nth).dispatchEvent(new Event('change'));
    await settle();
    return charter.asked;
  };
  const noteBox = () => el.querySelector('app-changed-note');
  const note = () => noteBox()?.querySelector('app-announced-note')?.textContent ?? '';
  const press = async (button: HTMLButtonElement) => {
    charter.asked = [];
    button.focus();
    button.click();
    await settle();
    return [...charter.asked].sort();
  };
  const named = (words: string, within: Element = el) =>
    Array.from(within.querySelectorAll('button')).filter((b) => b.textContent?.trim() === words);
  const pressNote = () => {
    const buttons = Array.from(noteBox()?.querySelectorAll('button') ?? []);
    expect(buttons.map((b) => b.textContent?.trim())).toEqual(['Read again']);
    return press(buttons[0]);
  };
  const letThrough = async (path: string, nth = 0) => {
    charter.letThrough(path, nth);
    await settle();
  };
  /** Lets everything through that waits, and what follows it. */
  const letAllThrough = async (...paths: string[]) => {
    charter.slow = () => false;
    for (const path of paths) while (charter.waits(path)) await letThrough(path);
  };
  const ids = () => Array.from(el.querySelectorAll('tbody tr:has(a)'), (row) => row.querySelector('a')!.textContent!.trim())
    .filter((id) => /-\d$/.test(id));
  const header = () => el.querySelector('header')?.textContent ?? '';
  const times = (words: string) => said.mock.calls.filter(([message]) => message === words).length;
  const expectApart = (facts: string, rows: string[]) => {
    expect(ids()).toEqual(rows);
    expect(header()).toContain(shown.facts(facts));
    expect(note()).toBe(shown.note);
    expect(named('Read again', noteBox()!)).toHaveLength(1);
  };
  const expectTogether = (revision: string, rows: string[]) => {
    expect(ids()).toEqual(rows);
    expect(header()).toContain(shown.facts(revision));
    expect(note()).toBe('');
    expect(noteBox()?.querySelector('button')).toBeFalsy();
  };
  return {
    charter,
    /** Whether the page of a pack is still finding out if list and facts match. */
    comparing: () => (Reflect.get(fixture.debugElement.injector.get(PackState), 'revisions') as { comparing: () => boolean } | undefined)?.comparing(),
    settle, show, filter, choose, note, noteBox, press, pressNote, named, letThrough, letAllThrough, ids, header, times, expectApart, expectTogether,
    /** Whether the note was drawn at any moment, however short. */
    wasSeen: () => seen,
  };
}

afterEach(() => {
  el.remove();
  TestBed.resetTestingModule();
});

/** A page whose list was narrowed after a change. */
async function filtered(shown: Shown, charter = new Charter()) {
  const view = await open(shown, charter);
  shown.change(charter, 'two');
  await view.choose('tactic');
  return view;
}

describe.each([...PAGES, OF_ACTIVATION_PACK])('After a filter on $of that changed meanwhile', (shown) => {
  it('the page says once, between filter and list, that they may not match, and offers one button', async () => {
    const { filter, noteBox, times, expectApart } = await filtered(shown);
    expectApart('one', shown.rows('two', 2));
    expect(times(shown.note)).toBe(1);
    const list = el.querySelector('app-artifact-table, app-effective-table')!;
    expect(filter().compareDocumentPosition(noteBox()!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(noteBox()!.compareDocumentPosition(list) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });
});

describe.each(PAGES)('The note after a filter on $of', (shown) => {
  it('its button reads everything again, keeps the focus meanwhile, and then gives it to the list', async () => {
    const { charter, pressNote, note, letAllThrough, times, expectTogether } = await filtered(shown);
    const list = shown.narrowed('tactic');
    charter.slow = (path) => path === list;
    // The packs on offer are of no revision of the activation, so it is left open whether they are read, too.
    expect((await pressNote()).filter((path) => path !== 'offering')).toEqual(shown.all(list).sort());
    expect(note()).toBe(READING);
    expect(document.activeElement?.textContent?.trim()).toBe('Read again');
    // A second press does nothing now, and the button says so.
    expect(document.activeElement?.getAttribute('aria-disabled')).toBe('true');
    expect(await pressNote()).toEqual([]);
    await letAllThrough(list);
    expectTogether('two', shown.rows('two', 2));
    expect(document.activeElement?.tagName).toBe('APP-CHARTER-VIEW-FRAME');
    expect(document.activeElement?.contains(el.querySelector('tbody'))).toBe(true);
    expect(document.activeElement?.getAttribute('aria-label')).toBe(shown.input === 'packId' ? 'Artefacts' : 'Effective artefacts');
    expect(times(shown.note)).toBe(1);
  });

  it('comes for a list of one page and for an empty one', async () => {
    const charter = new Charter();
    charter.count = 1;
    const { choose, note, expectApart } = await filtered(shown, charter);
    expectApart('one', shown.rows('two', 1));
    charter.count = 0;
    await choose('directive');
    expect(note()).toContain(shown.note);
  });
});

// The note is one component. What follows is its own, so it is shown on one page.
describe('The note', () => {
  const shown = OF_PACK;

  it.each(['on the filter', 'nowhere'])('leaves the focus where it was put after the press: %s', async (place) => {
    const { charter, filter, pressNote, letAllThrough, expectTogether } = await filtered(shown);
    const list = shown.narrowed('tactic');
    charter.slow = (path) => path === list;
    await pressNote();
    if (place === 'nowhere') (document.activeElement as HTMLElement).blur();
    else filter().focus();
    const chosen = document.activeElement;
    await letAllThrough(list);
    expectTogether('two', shown.rows('two', 2));
    expect(document.activeElement).toBe(chosen);
  });

  it('stays after another filter, and is not said again', async () => {
    const { choose, times, expectApart } = await filtered(shown);
    await choose('directive');
    expectApart('one', shown.rows('two', 2));
    expect(times(shown.note)).toBe(1);
  });
});

describe('After the filter for the state of an activation that changed meanwhile', () => {
  it('the page says that they may not match', async () => {
    const { charter, choose, expectApart } = await open(OF_ACTIVATION);
    charter.activation = 'two';
    await choose('active', 1);
    expectApart('one', OF_ACTIVATION.rows('two', 2));
  });
});

describe.each(PAGES)('When $of changes while it is read', (shown) => {
  it.each([0, 1])('the first load says that facts and list may not match, whichever is newer (%i)', async (older) => {
    const charter = new Charter();
    const paths = shown === OF_PACK ? [PACK, ROWS] : [EFFECTIVE, EFFECTIVE];
    charter.slow = (path) => paths.includes(path);
    const { ids, header, note, letThrough, letAllThrough } = await open(shown, charter);
    await letThrough(paths[older], shown === OF_PACK ? 0 : older);
    shown.change(charter, 'two');
    await letAllThrough(...paths);
    const listIsNew = ids()[0] === shown.rows('two', 1)[0];
    expect(header()).toContain(shown.facts(listIsNew ? 'one' : 'two'));
    expect(ids()).toEqual(shown.rows(listIsNew ? 'two' : 'one', 2));
    expect(note()).toContain(shown.note);
  });

  it.each(['the facts', 'the list'])('a press that finds %s newer again leaves the note and says it again, and one more ends it', async (newer) => {
    const { charter, choose, pressNote, letThrough, letAllThrough, note, times, expectTogether } = await open(shown);
    shown.change(charter, 'two');
    await choose('tactic');
    const list = shown.narrowed('tactic');
    charter.slow = (path) => path === list || path === shown.factsPath;
    await pressNote();
    const [first, last] = newer === 'the list' ? [shown.factsPath, list] : [list, shown.factsPath];
    await letThrough(first);
    shown.change(charter, 'three');
    await letAllThrough(last, shown.factsPath);
    expect(note()).toBe(shown.note);
    expect(times(shown.note)).toBe(2);
    expect(document.activeElement?.textContent?.trim()).toBe('Read again');
    await pressNote();
    expectTogether('three', shown.rows('three', 2));
  });
});

describe.each(PAGES)('When the list of $of starts over', (shown) => {
  /** A list that Charter or the page does not continue, because of a change. */
  async function stopped(charter = new Charter()) {
    const view = await open(shown, charter);
    shown.change(charter, 'two');
    await view.press(view.named('Load more')[0]);
    return view;
  }

  it('it is read alone, and the note says that the rest may be older, until that is read', async () => {
    const { charter, named, press, pressNote, note, times, expectApart, expectTogether } = await stopped();
    expect(note()).toBe('');
    // What the page tells is what is there when the button is pressed.
    shown.change(charter, 'three');
    expect(await press(named('Read the list again')[0])).toEqual([`${shown.listPath}?pageSize=4`]);
    expectApart('one', shown.rows('three', 3));
    expect(times(shown.note)).toBe(1);
    expect(document.activeElement?.textContent).toBe(shown.rows('three', 3)[2]);
    await pressNote();
    expectTogether('three', shown.rows('three', 3));
    expect(document.activeElement?.tagName).toBe('APP-CHARTER-VIEW-FRAME');
  });

  it('the note is there also when that is read only at the next try', async () => {
    const { charter, named, press, note, expectApart } = await stopped();
    charter.failure = () => DOWN;
    expect(await press(named('Read the list again')[0])).toEqual([`${shown.listPath}?pageSize=4`]);
    expect(note()).toBe('');
    charter.failure = () => undefined;
    expect(await press(named('Try again')[0])).toEqual([`${shown.listPath}?pageSize=4`]);
    expectApart('one', shown.rows('two', 3));
  });

  /** The facts were read late, and the list then started over: both are of the same revision, but the rest is not. */
  async function caughtUp() {
    const charter = new Charter();
    const facts = [shown.factsPath, ...(shown === OF_PACK ? [] : [EFFECTIVE])];
    charter.slow = (path) => facts.includes(path);
    const view = await open(shown, charter);
    // The list of an activation is the later of two reads in the same words.
    if (shown === OF_ACTIVATION) await view.letThrough(EFFECTIVE, 1);
    shown.change(charter, 'two');
    await view.letAllThrough(...facts);
    expect(view.header()).toContain(shown.facts('two'));
    expect(view.ids()).toEqual(shown.rows('one', 2));
    await view.press(view.named('Load more')[0]);
    await view.press(view.named('Read the list again')[0]);
    expect(view.ids()).toEqual(shown.rows('two', 3));
    return view;
  }

  it('the note stays when the list has caught up with the facts, because the rest has not', async () => {
    const { note, pressNote, expectTogether } = await caughtUp();
    expect(note()).toBe(shown.note);
    await pressNote();
    expectTogether('two', shown.rows('two', 3));
  });

  it('the note is there also when the facts could not be read', async () => {
    const charter = new Charter();
    charter.failure = (path) => (path === shown.factsPath ? DOWN : undefined);
    const { named, press, note } = await stopped(charter);
    await press(named('Read the list again')[0]);
    expect(note()).toBe(shown.note);
  });

  it('the note stays after another filter, although list and facts agree', async () => {
    const { choose, note } = await caughtUp();
    await choose('tactic');
    expect(note()).toBe(shown.note);
  });

  it('the note does not come along to another one', async () => {
    const { named, press, show, note, wasSeen } = await stopped();
    await press(named('Read the list again')[0]);
    expect(wasSeen()).toBe(true);
    await show(shown === OF_PACK ? 'extra' : 'other-project');
    expect(note()).toBe('');
  });
});

describe('The note after the list of an activation started over', () => {
  /** The button at the top of the page, which reads everything again. */
  const top = () => Array.from(el.querySelectorAll('header button')).find((b) => b.textContent?.trim() === 'Read again') as HTMLButtonElement;

  async function startedOver() {
    const view = await open(OF_ACTIVATION);
    view.charter.activation = 'two';
    await view.press(view.named('Load more')[0]);
    await view.press(view.named('Read the list again')[0]);
    expect(view.note()).toBe(OF_ACTIVATION.note);
    return view;
  }

  it('goes after "Read again" at the top, once that is answered', async () => {
    const { charter, press, note, letAllThrough, expectTogether } = await startedOver();
    charter.slow = (path) => path === ACTIVATION;
    await press(top());
    expect(note()).toBe(OF_ACTIVATION.note);
    await letAllThrough(ACTIVATION);
    expectTogether('two', OF_ACTIVATION.rows('two', 3));
  });

  it('goes after a change that the person makes, once the page is read again', async () => {
    const { charter, press, named, settle, note, letAllThrough, expectTogether } = await startedOver();
    el.querySelectorAll<HTMLInputElement>('app-pack-chooser input')[1].click();
    await settle();
    charter.slow = (path) => path === ACTIVATION;
    await press(named('Save packs')[0]);
    expect(note()).toBe(OF_ACTIVATION.note);
    await letAllThrough(ACTIVATION);
    expectTogether('written', OF_ACTIVATION.rows('written', 3));
  });

  it('stays when what was asked for before is answered after', async () => {
    const { charter, press, named, note, letAllThrough } = await open(OF_ACTIVATION);
    charter.slow = (path) => path === `${PACK}/presets`;
    await press(top());
    charter.activation = 'two';
    await press(named('Load more')[0]);
    await press(named('Read the list again')[0]);
    await letAllThrough(`${PACK}/presets`);
    expect(note()).toBe(OF_ACTIVATION.note);
  });
});

describe('When the parts of an activation are not of one revision', () => {
  it('says so when only the stored document, which a write names, is newer', async () => {
    const charter = new Charter();
    charter.slow = (path) => path === ACTIVATION;
    const { letAllThrough, expectApart } = await open(OF_ACTIVATION, charter);
    charter.activation = 'two';
    await letAllThrough(ACTIVATION);
    expectApart('one', OF_ACTIVATION.rows('one', 2));
  });

  it.each([0, 1])('says so when only the summary or only the list is older than the document (%i)', async (older) => {
    const charter = new Charter();
    charter.slow = (path) => path === ACTIVATION || path === EFFECTIVE;
    const { letThrough, letAllThrough, note } = await open(OF_ACTIVATION, charter);
    await letThrough(EFFECTIVE, older);
    charter.activation = 'two';
    await letAllThrough(EFFECTIVE, ACTIVATION);
    expect(note()).toContain(OF_ACTIVATION.note);
  });
});

describe.each(PAGES)('A note on $of that something may not match', (shown) => {
  it.each(['the facts', 'the list'])('stays with its button and the focus when a press cannot read %s, and goes when it can', async (what) => {
    const { charter, pressNote, note, expectTogether } = await filtered(shown);
    // The first is the facts of a pack, or the document of an activation.
    const path = what === 'the facts' ? shown.factsPath : shown.narrowed('tactic');
    charter.failure = (p) => (p === path ? DOWN : undefined);
    await pressNote();
    expect(note()).toBe(shown.note);
    expect(document.activeElement?.textContent?.trim()).toBe('Read again');
    charter.failure = () => undefined;
    await pressNote();
    expectTogether('two', shown.rows('two', 2));
  });

  it('comes when "Read the list again" failed and another kind is chosen', async () => {
    const { charter, named, press, choose, expectApart } = await open(shown);
    shown.change(charter, 'two');
    await press(named('Load more')[0]);
    charter.failure = () => DOWN;
    await press(named('Read the list again')[0]);
    charter.failure = () => undefined;
    await choose('tactic');
    expectApart('one', shown.rows('two', 2));
  });

  it('stands beside the word that the list does not go on, and its button ends both', async () => {
    const { charter, named, press, pressNote, note, expectTogether } = await filtered(shown);
    shown.change(charter, 'three');
    await press(named('Load more')[0]);
    expect(note()).toContain(shown.note);
    expect(named('Read the list again')).toHaveLength(1);
    await pressNote();
    expectTogether('three', shown.rows('three', 2));
    expect(named('Read the list again')).toHaveLength(0);
  });

  it('does not come along to another one', async () => {
    const { charter, show, note, letAllThrough } = await filtered(shown);
    expect(note()).toContain(shown.note);
    const [id, facts] = shown === OF_PACK ? ['extra', 'packs/extra'] : ['other-project', 'activations/other-project'];
    charter.slow = (path) => path === facts;
    await show(id);
    expect(note()).toBe('');
    await letAllThrough(facts);
    expect(note()).toBe('');
  });
});

describe('A note on a pack', () => {
  it.each([
    { how: 'not answered', failure: DOWN },
    { how: 'refused', failure: REFUSED },
  ])('comes when the question about its revision is $how', async ({ failure }) => {
    const { charter, choose, expectApart } = await open(OF_PACK);
    charter.packs['foundation'] = 'two';
    charter.failure = (path) => (path === PACK ? failure : undefined);
    await choose('tactic');
    expectApart('one', OF_PACK.rows('two', 2));
  });

  it('comes without a fingerprint, too', async () => {
    const charter = new Charter();
    charter.unmarked = true;
    const { choose, expectApart } = await open(OF_PACK, charter);
    charter.packs['foundation'] = 'two';
    await choose('tactic');
    expectApart('one', OF_PACK.rows('two', 2));
  });

  it('does not come back for a moment while the pack is asked about after a press', async () => {
    const { charter, choose, pressNote, letThrough, letAllThrough, note, times, expectTogether } = await open(OF_PACK);
    charter.packs['foundation'] = 'two';
    await choose('tactic');
    const list = OF_PACK.narrowed('tactic');
    charter.slow = (path) => path === list || path === PACK;
    await pressNote();
    await letThrough(PACK);
    charter.packs['extra'] = 'two';
    await letThrough(list);
    expect(charter.waits(PACK)).toBe(1);
    expect(note()).toBe(READING);
    await letAllThrough(PACK);
    expectTogether('two', OF_PACK.rows('two', 2));
    expect(times(OF_PACK.note)).toBe(1);
  });

  it('is settled for the latest list, though the question for an earlier one is answered last', async () => {
    const { charter, comparing, choose, letAllThrough } = await open(OF_PACK);
    charter.packs['extra'] = 'two';
    charter.slow = (path) => path === PACK;
    await choose('tactic');
    charter.packs['extra'] = 'one';
    await choose('directive');
    expect(comparing()).toBe(false);
    await letAllThrough(PACK);
    expect(comparing()).toBe(false);
  });

  it('does not come from the question about the pack that was shown before', async () => {
    const { charter, show, choose, letAllThrough, note, wasSeen } = await open(OF_PACK);
    charter.packs['foundation'] = 'two';
    charter.slow = (path) => path === PACK;
    await choose('tactic');
    await show('extra');
    await letAllThrough(PACK);
    expect(note()).toBe('');
    expect(wasSeen()).toBe(false);
  });
});

describe('When a pack is replaced and put back while it is read again', () => {
  it('the note stays, because the list came in between', async () => {
    const { charter, pressNote, letThrough, ids, header, note } = await filtered(OF_PACK);
    charter.slow = (path) => path === PACK;
    await pressNote();
    charter.packs['foundation'] = 'one';
    await letThrough(PACK);
    charter.slow = () => false;
    while (charter.waits(PACK)) await letThrough(PACK);
    expect(ids()).toEqual(OF_PACK.rows('two', 2));
    expect(header()).toContain(OF_PACK.facts('one'));
    expect(note()).toBe(OF_PACK.note);
  });
});

describe('When the question about a pack breaks', () => {
  it('the page says that list and facts may not match', async () => {
    const charter = new Charter();
    charter.count = 1;
    const { choose, note } = await open(OF_PACK, charter);
    vi.spyOn(TestBed.inject(CharterPort), 'pack').mockRejectedValue(new Error('broken'));
    charter.packs['extra'] = 'two';
    await choose('tactic');
    expect(note()).toBe(OF_PACK.note);
  });
});

describe('Nothing is said on a pack that did not change', () => {
  it('when it was changed and put back', async () => {
    const { charter, choose, wasSeen } = await open(OF_PACK);
    charter.packs['foundation'] = 'two';
    charter.packs['foundation'] = 'one';
    charter.packs['extra'] = 'two';
    await choose('tactic');
    expect(wasSeen()).toBe(false);
  });

  it('when another pack changes once more before the question is answered', async () => {
    const { charter, choose, comparing, letAllThrough, wasSeen } = await open(OF_PACK);
    charter.packs['extra'] = 'two';
    charter.slow = (path) => path === PACK;
    await choose('tactic');
    charter.packs['extra'] = 'three';
    await letAllThrough(PACK);
    expect(comparing()).toBe(false);
    expect(wasSeen()).toBe(false);
  });

  it('when no fingerprint comes with the answers, and it is asked about once', async () => {
    const charter = new Charter();
    charter.unmarked = true;
    const { choose, wasSeen } = await open(OF_PACK, charter);
    expect(await choose('tactic')).toEqual([OF_PACK.narrowed('tactic'), PACK]);
    expect(wasSeen()).toBe(false);
  });
});

describe.each(PAGES)('Nothing is said on $of', (shown) => {
  it('when nothing changed, and a filter asks for the list alone and keeps the focus', async () => {
    const { filter, choose, wasSeen } = await open(shown);
    const before = filter();
    expect(await choose('tactic')).toEqual([shown.narrowed('tactic')]);
    expect(await choose('directive')).toEqual([shown.narrowed('directive')]);
    expect(document.activeElement).toBe(before);
    expect(wasSeen()).toBe(false);
  });

  it('when another pack changed, and it is asked about once at most', async () => {
    const { charter, choose, wasSeen } = await open(shown);
    charter.packs['extra'] = 'two';
    expect(await choose('tactic')).toEqual([shown.narrowed('tactic'), ...(shown === OF_PACK ? [PACK] : [])]);
    expect(await choose('directive')).toEqual([shown.narrowed('directive')]);
    expect(wasSeen()).toBe(false);
  });

  it('when facts that could not be read come later', async () => {
    const charter = new Charter();
    charter.failure = (path) => (path === shown.factsPath ? DOWN : undefined);
    const { named, press, wasSeen } = await open(shown, charter);
    charter.failure = () => undefined;
    for (const button of named('Try again')) await press(button);
    expect(wasSeen()).toBe(false);
  });
});

describe('A write to an activation', () => {
  /** Ticks another pack and leaves it unsaved. */
  function tick() {
    const box = el.querySelectorAll<HTMLInputElement>('app-pack-chooser input')[1];
    box.click();
    return () => Array.from(el.querySelectorAll<HTMLInputElement>('app-pack-chooser input'), (i) => i.checked);
  }

  it('keeps the packs chosen and names the revision that was shown, after a change and a filter', async () => {
    const { charter, settle, choose, named, press, header } = await open(OF_ACTIVATION);
    const ticked = tick();
    await settle();
    charter.activation = 'two';
    expect(await choose('tactic')).toEqual([OF_ACTIVATION.narrowed('tactic')]);
    expect(ticked()).toEqual([true, true]);
    expect(header()).toContain('revision-one');
    expect((await press(named('Save packs')[0])).filter((asked) => asked.startsWith('PUT'))).toEqual([`PUT ${ACTIVATION} "one"`]);
  });

  it('keeps the packs chosen and names the revision that was shown, after a change and a list that started over', async () => {
    const { charter, settle, named, press, note } = await open(OF_ACTIVATION);
    charter.stored = ['extra'];
    charter.activation = 'two';
    const ticked = tick();
    await settle();
    await press(named('Load more')[0]);
    await press(named('Read the list again')[0]);
    expect(ticked()).toEqual([true, true]);
    expect(el.textContent).not.toContain('your choice starts again');
    expect(note()).toBe(OF_ACTIVATION.note);
    expect((await press(named('Save packs')[0])).filter((asked) => asked.startsWith('PUT'))).toEqual([`PUT ${ACTIVATION} "one"`]);
  });

  it.each([
    { last: 'the document', path: ACTIVATION },
    { last: 'the list and its summary', path: EFFECTIVE },
  ])('is not reported as a change, whatever comes in last: $last', async ({ path }) => {
    const { charter, settle, named, press, letAllThrough, expectTogether, wasSeen } = await open(OF_ACTIVATION);
    tick();
    await settle();
    charter.slow = (p) => p === path;
    await press(named('Save packs')[0]);
    while (charter.waits(path)) await letAllThrough(path);
    expectTogether('written', OF_ACTIVATION.rows('written', 2));
    expect(wasSeen()).toBe(false);
  });

  it('is not reported as a change when a filter is chosen before it is answered', async () => {
    const { charter, settle, choose, named, press, letAllThrough, expectTogether, wasSeen } = await open(OF_ACTIVATION);
    tick();
    await settle();
    charter.slow = (p) => p === 'write';
    await press(named('Save packs')[0]);
    // Charter has made the change; its answer is still on the way.
    charter.activation = 'written';
    await choose('tactic');
    expect(wasSeen()).toBe(false);
    await letAllThrough('write');
    expectTogether('written', OF_ACTIVATION.rows('written', 2));
    expect(wasSeen()).toBe(false);
  });

  it('is not reported as a change when the list cannot be read after it', async () => {
    const { charter, settle, named, press, header, wasSeen } = await open(OF_ACTIVATION);
    tick();
    await settle();
    await press(named('Save packs')[0]);
    expect(header()).toContain('revision-written');
    charter.failure = (path) => (path.startsWith(`${EFFECTIVE}?`) ? DOWN : undefined);
    await press(named('Read again')[0]);
    expect(wasSeen()).toBe(false);
  });
});
