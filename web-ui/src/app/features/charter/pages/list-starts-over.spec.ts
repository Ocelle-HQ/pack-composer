import { LiveAnnouncer } from '@angular/cdk/a11y';
import type { Type } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideSpartanHlm } from '@spartan-ng/helm/utils';

import { CharterPort } from '../data-access/charter-port';
import type { PageInfo } from '../data-access/charter.models';
import { ok, refused, unavailable, type Result } from '../data-access/result';
import { FIXTURES, FixtureCharterPort } from '../testing';
import { ActivationPage } from './activation.page';
import { PackPage } from './pack.page';

const NOTE = 'Reading Charter again…';
const STOPPED = 'Charter does not continue this list from here.';
const CHANGED = 'The activation or one of its packs may have changed.';
const AGAIN = 'Read the list again';
const DOWN = unavailable('charter', 'down');
const FAULT = refused({ title: 'Stale input', status: 500, code: 'stale_input' });

/**
 * A Charter that holds seven artefacts and answers them in pages of two, or as
 * many as it is asked for. It refuses a cursor from before a change, as its
 * contract says of the list of an activation.
 */
class ChangingCharter extends FixtureCharterPort {
  revision = 1;
  /** Answers the lists and the activation instead of the truth. */
  failure: Result<never> | null = null;
  /** Whether every page after the first is refused, as when somebody goes on changing it. */
  refusesEveryCursor = false;
  /** Whether the answers of the list wait for the test to let them through. */
  slow = false;
  private readonly waiting: (() => void)[] = [];

  answerNext(): void {
    this.waiting.shift()!();
  }

  private list<T>(cursor: string | undefined, size: number | undefined, shape: (ids: string[], paging: PageInfo) => T): Promise<Result<T>> {
    const answer = this.failure ?? this.page(cursor, (!this.refusesEveryCursor && size) || 2, shape);
    return this.slow ? new Promise((resolve) => this.waiting.push(() => resolve(answer))) : Promise.resolve(answer);
  }

  private page<T>(cursor: string | undefined, pageSize: number, shape: (ids: string[], paging: PageInfo) => T): Result<T> {
    const [revision, position] = cursor?.split('/') ?? [];
    if (cursor && (this.refusesEveryCursor || revision !== String(this.revision))) return refused({ title: 'Bad Request', status: 400, detail: `Not "${cursor}".` });
    const start = Number(position ?? 0);
    const ids = Array.from({ length: 7 }, (_, i) => `R${this.revision}_${i + 1}`).slice(start, start + pageSize);
    const hasNextPage = start + pageSize < 7;
    return ok(shape(ids, { hasNextPage, nextPageCursor: hasNextPage ? `${this.revision}/${start + pageSize}` : null, pageSize }));
  }

  override packArtifacts(...args: Parameters<FixtureCharterPort['packArtifacts']>) {
    void super.packArtifacts(...args);
    return this.list(args[2], undefined, (ids, page) => ({ items: ids.map((id) => ({ kind: 'directive', id })), page }));
  }

  override effectiveArtifacts(...args: Parameters<FixtureCharterPort['effectiveArtifacts']>) {
    void super.effectiveArtifacts(...args);
    const answer = { ...FIXTURES.effective, revision: `revision-${this.revision}`, summary: { active: this.revision } };
    // The page asks for its summary without a query.
    if (!args[1]) return Promise.resolve(this.failure ?? ok(answer));
    return this.list(args[1].pageCursor, args[1].pageSize, (ids, pageInfo) => ({
      ...answer,
      items: ids.map((artifactId) => ({ ...FIXTURES.effective.items[0], artifactId })),
      pageInfo,
    }));
  }

  override async activation(activationId: string) {
    const answer = await super.activation(activationId);
    return this.failure ?? answer;
  }
}

const PAGES = [
  { of: 'an activation', page: ActivationPage, inputs: { activationId: 'my-project' }, read: 'effectiveArtifacts', reason: `${STOPPED} ${CHANGED}` },
  { of: 'a pack', page: PackPage, inputs: { packId: 'foundation' }, read: 'packArtifacts', reason: STOPPED },
];

let el: HTMLElement;

async function open(page: Type<unknown>, inputs: object) {
  const port = new ChangingCharter();
  TestBed.configureTestingModule({
    providers: [provideRouter([]), provideSpartanHlm(), { provide: CharterPort, useValue: port }],
  });
  const said = vi.spyOn(TestBed.inject(LiveAnnouncer), 'announce');
  const fixture = TestBed.createComponent(page);
  for (const [name, value] of Object.entries(inputs)) fixture.componentRef.setInput(name, value);
  el = fixture.nativeElement as HTMLElement;
  document.body.append(el);
  const settle = async () => {
    for (let i = 0; i < 4; i++) {
      fixture.detectChanges();
      await new Promise((resolve) => setTimeout(resolve));
    }
  };
  await settle();
  const below = () => el.querySelector('app-later-page')!;
  const buttons = () => Array.from(below().querySelectorAll('button'));
  /** Presses the first button below the list, as the keyboard does: with the focus on it. */
  const press = async () => {
    const [button] = buttons();
    button.focus();
    button.click();
    await settle();
    return button;
  };
  const answerNext = async () => {
    port.answerNext();
    await settle();
  };
  const ids = () => Array.from(el.querySelectorAll('app-effective-table tbody tr, app-artifact-table tbody tr')).map((row) => /R\d_\d/.exec(row.textContent ?? '')?.[0]);
  const labels = () => buttons().map((b) => b.textContent?.trim());
  /** How often a sentence was said to screen readers. */
  const times = (words: string) => said.mock.calls.filter(([message]) => message === words).length;
  return { port, below, press, settle, answerNext, ids, labels, times };
}

afterEach(() => {
  el.remove();
  TestBed.resetTestingModule();
});

describe.each(PAGES)('A list that Charter does not continue: the artefacts of $of', ({ page, inputs, read, reason }) => {
  async function refusedPlace() {
    const view = await open(page, inputs);
    view.port.revision = 2;
    await view.press();
    return view;
  }

  it("says so beside Charter's refusal, and has one button that reads the list again", async () => {
    const { below, ids, labels, times } = await refusedPlace();
    expect(below().querySelector('app-announced-note')?.textContent).toBe(reason);
    expect(below().querySelector('app-problem-view')?.textContent).toContain('Not "1/2".');
    expect(labels()).toEqual([AGAIN]);
    expect(document.activeElement?.textContent?.trim()).toBe(AGAIN);
    expect(times(reason)).toBe(1);
    expect(ids()).toEqual(['R1_1', 'R1_2']);
  });

  it('brings the list anew with the next rows, and goes on from there', async () => {
    const { ids, labels, press } = await refusedPlace();
    await press();
    expect(ids()).toEqual(['R2_1', 'R2_2', 'R2_3', 'R2_4']);
    expect(document.activeElement?.textContent).toBe('R2_3');
    expect(labels()).toEqual(['Load more']);

    await press();
    await press();
    expect(ids()).toEqual([1, 2, 3, 4, 5, 6, 7].map((n) => `R2_${n}`));
    expect(labels()).toEqual([]);
  });

  it('keeps rows, refusal, button and focus until the list is in', async () => {
    const { port, below, ids, labels, press, answerNext } = await refusedPlace();
    port.slow = true;
    const button = await press();
    expect(ids()).toEqual(['R1_1', 'R1_2']);
    expect(below().textContent).toContain('Not "1/2".');
    expect(below().textContent).toContain(NOTE);
    expect(labels()).toEqual([AGAIN]);
    expect(document.activeElement).toBe(button);
    await answerNext();
    if (read === 'packArtifacts') await answerNext();
    expect(document.activeElement?.textContent).toBe('R2_3');
  });

  it('says it again when Charter refuses again, and asks for nothing without a press', async () => {
    const { port, ids, labels, press, settle, times } = await refusedPlace();
    const reads = () => port.calls.filter((c) => c.method === read && c.args[1] !== undefined).length;
    port.refusesEveryCursor = true;
    await press();
    expect(ids()).toEqual(['R2_1', 'R2_2']);
    expect(labels()).toEqual([AGAIN]);
    expect(times(reason)).toBe(2);
    const before = reads();
    await settle();
    expect(reads()).toBe(before);
  });

  it('goes on where it stopped after another refusal, without a word of this', async () => {
    const { port, below, ids, labels, press } = await open(page, inputs);
    port.failure = FAULT;
    await press();
    expect(below().textContent).toContain('Stale input');
    expect(below().textContent).not.toContain(STOPPED);
    expect(labels()).toEqual(['Load more']);
    port.failure = null;
    await press();
    expect(ids()).toEqual(['R1_1', 'R1_2', 'R1_3', 'R1_4']);
  });
});

describe('What the page of an activation says around such a list', () => {
  const header = () => el.querySelector('header')!.textContent;
  const documents = (port: ChangingCharter) => port.calls.filter((c) => c.method === 'activation').length;

  async function refusedPlace() {
    const view = await open(ActivationPage, { activationId: 'my-project' });
    view.port.revision = 2;
    await view.press();
    return view;
  }

  it('is read again once the new rows are in, and not before', async () => {
    const { port, press, answerNext } = await refusedPlace();
    const before = documents(port);
    port.slow = true;
    await press();
    expect(header()).toContain('revision-1');
    expect(documents(port)).toBe(before);
    await answerNext();
    expect(header()).toContain('revision-2');
    expect(documents(port)).toBe(before + 1);
  });

  it('stays while Charter cannot be reached, and is read again when the list can', async () => {
    const { port, ids, press, settle } = await refusedPlace();
    port.failure = DOWN;
    await press();
    expect(header()).toContain('revision-1');
    port.failure = null;
    const again = Array.from(el.querySelectorAll('button')).find((b) => b.textContent?.trim() === 'Try again')!;
    again.click();
    await settle();
    expect(ids()).toEqual(['R2_1', 'R2_2', 'R2_3', 'R2_4']);
    expect(header()).toContain('revision-2');
  });

  it('is left alone by another choice, and read once by "Read again", when the new start has failed', async () => {
    const { port, ids, press, settle } = await refusedPlace();
    port.failure = DOWN;
    await press();
    port.failure = null;
    const before = documents(port);
    const [kind] = Array.from(el.querySelectorAll('select'));
    kind.value = Array.from(kind.options).at(-1)!.value;
    kind.dispatchEvent(new Event('change'));
    await settle();
    expect(ids()).toEqual(['R2_1', 'R2_2']);
    expect(documents(port)).toBe(before);

    port.revision = 3;
    await press();
    port.failure = DOWN;
    await press();
    port.failure = null;
    Array.from(el.querySelectorAll('button')).find((b) => b.textContent?.trim() === 'Read again')!.click();
    await settle();
    expect(ids()).toEqual(['R3_1', 'R3_2', 'R3_3', 'R3_4']);
    expect(documents(port)).toBe(before + 1);
  });
});
