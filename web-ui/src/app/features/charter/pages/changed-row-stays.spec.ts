import { LiveAnnouncer } from '@angular/cdk/a11y';
import type { Type } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideSpartanHlm } from '@spartan-ng/helm/utils';

import { CharterPort } from '../data-access/charter-port';
import type { Activation, PageInfo } from '../data-access/charter.models';
import { ok, refused, unavailable, type Result } from '../data-access/result';
import { PackState } from '../state';
import { FIXTURES, FixtureCharterPort } from '../testing';
import { ActivationPage } from './activation.page';
import { PackPage } from './pack.page';

const NOTE = 'Reading Charter again…';
const IDS = Array.from({ length: 250 }, (_, i) => `D_${i + 1}`);

/**
 * A Charter that holds 250 artefacts and answers them in pages of 50, or as
 * many as it is asked for. As in its contract, a cursor is refused once the
 * activation has changed.
 */
class LongCharter extends FixtureCharterPort {
  /** Whether the answers wait for the test to let them through. */
  slow = false;
  /** The artefact after which Charter does not answer. */
  failsAfter: string | null = null;
  failure: Result<never> = unavailable('charter', 'down');
  private readonly excluded = new Set<string>();
  private waiting: (() => void)[] = [];

  answerNext(): void {
    this.waiting.shift()!();
  }

  private page<T>(ids: string[], cursor: string | undefined, size = 50, shape: (id: string) => T): Result<{ items: T[]; paging: PageInfo }> {
    const [revision, last] = cursor?.split('/') ?? [];
    if (cursor && revision !== String(this.excluded.size)) return refused({ title: 'Not a cursor this list gave', status: 400 });
    if (last && last === this.failsAfter) return this.failure;
    const start = last ? ids.indexOf(last) + 1 : 0;
    const shown = ids.slice(start, start + size);
    const hasNextPage = start + size < ids.length;
    const nextPageCursor = hasNextPage ? `${this.excluded.size}/${shown.at(-1)}` : null;
    return ok({ items: shown.map(shape), paging: { hasNextPage, nextPageCursor, pageSize: size } });
  }

  private send<T>(answer: Result<T>): Promise<Result<T>> {
    if (!this.slow) return Promise.resolve(answer);
    return new Promise((resolve) => this.waiting.push(() => resolve(answer)));
  }

  override packArtifacts(packId: string, kind?: string, pageCursor?: string, pageSize?: number) {
    void super.packArtifacts(packId, kind, pageCursor, pageSize);
    const answer = this.page(IDS, pageCursor, pageSize, (id) => ({ kind: 'directive', id }));
    return this.send(answer.kind === 'ok' ? ok({ items: answer.data.items, page: answer.data.paging }) : answer);
  }

  override effectiveArtifacts(...args: Parameters<FixtureCharterPort['effectiveArtifacts']>) {
    void super.effectiveArtifacts(...args);
    const [, query = {}] = args;
    const stateOf = (id: string) => (this.excluded.has(id) ? 'inactive' : 'active');
    const ids = IDS.filter((id) => !query.state || stateOf(id) === query.state);
    const answer = this.page(ids, query.pageCursor, query.pageSize, (artifactId) => ({
      ...FIXTURES.effective.items[0],
      artifactId,
      state: stateOf(artifactId),
    }));
    const result = answer.kind === 'ok' ? ok({ ...FIXTURES.effective, items: answer.data.items, pageInfo: answer.data.paging }) : answer;
    // Only the list is slow. The page asks for its summary without a query.
    return args[1] ? this.send(result) : Promise.resolve(result);
  }

  override activation(activationId: string): Promise<Result<Activation>> {
    void super.activation(activationId);
    const config = { ...FIXTURES.activation.config, deactivated: { directive: [...this.excluded] } };
    return Promise.resolve(ok({ ...FIXTURES.activation, config }, 200, `"revision-${this.excluded.size}"`));
  }

  override excludeArtifact(...args: Parameters<FixtureCharterPort['excludeArtifact']>) {
    this.excluded.add(args[2]);
    return super.excludeArtifact(...args);
  }
}

describe('A list of which more than one page is shown', () => {
  let el: HTMLElement;

  afterEach(() => {
    el.remove();
    TestBed.resetTestingModule();
  });

  async function open(page: Type<unknown>, inputs: Record<string, string>) {
    const port = new LongCharter();
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideSpartanHlm(), { provide: CharterPort, useValue: port }],
    });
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
    const press = async (name: string) => {
      const button = Array.from(el.querySelectorAll('button')).find((b) => (b.getAttribute('aria-label') ?? b.textContent?.trim()) === name);
      expect(button, name).toBeDefined();
      button!.click();
      await settle();
    };
    const choose = async (label: string, value: string) => {
      const select = Array.from(el.querySelectorAll('label')).find((l) => l.textContent?.includes(label))!.querySelector('select')!;
      select.value = value;
      select.dispatchEvent(new Event('change'));
      await settle();
    };
    const rows = () => Array.from(el.querySelectorAll('app-effective-table tbody tr, app-artifact-table tbody tr'));
    /** The row of an artefact. */
    const row = (id: string) => rows().find((r) => r.querySelector('a')?.textContent === id);
    const count = () => rows().length;
    const answerNext = async () => {
      port.answerNext();
      await settle();
    };
    return { port, fixture, press, choose, row, count, settle, answerNext };
  }

  const activation = () => open(ActivationPage, { activationId: 'my-project' });

  it('is as long after a change as before, with the changed row in it', async () => {
    const { port, press, row, count, answerNext } = await activation();
    await press('Load more');
    expect(count()).toBe(100);
    port.slow = true;
    await press('Exclude directive D_80');
    expect(count()).toBe(100);
    expect(row('D_80')?.textContent).not.toContain('inactive');
    expect(el.textContent).toContain(NOTE);

    await answerNext();
    expect(count()).toBe(100);
    expect(row('D_80')?.textContent).toContain('inactive');
    expect(el.textContent).not.toContain(NOTE);
  });

  it('is as long after a second change, also when that comes before the list is read again', async () => {
    const { port, press, row, count, answerNext } = await activation();
    await press('Load more');
    await press('Exclude directive D_80');
    port.slow = true;
    await press('Exclude directive D_81');
    await press('Exclude directive D_82');
    await answerNext();
    expect(row('D_81')?.textContent).not.toContain('inactive');
    await answerNext();
    expect(count()).toBe(100);
    for (const id of ['D_80', 'D_81', 'D_82']) expect(row(id)?.textContent).toContain('inactive');
  });

  it('keeps the row itself, so that what is in it stays where it is', async () => {
    const { press, row } = await activation();
    await press('Load more');
    const before = row('D_80');
    await press('Exclude directive D_80');
    expect(row('D_80')).toBe(before);
  });

  it('is as long after "Read again" as before', async () => {
    const { press, count } = await activation();
    await press('Load more');
    await press('Read again');
    expect(count()).toBe(100);
    await press('Load more');
    expect(count()).toBe(150);
  });

  it('loses only the changed row when the filter no longer lets it in', async () => {
    const { press, choose, row, count } = await activation();
    await choose('State', 'active');
    await press('Load more');
    await press('Exclude directive D_80');
    expect(row('D_80')).toBeUndefined();
    expect(row('D_79')).toBeDefined();
    expect(row('D_81')).toBeDefined();
    expect(count()).toBe(100);
  });

  it('shows old rows only until all new ones are in', async () => {
    const { port, press, row, count, answerNext } = await activation();
    for (let i = 0; i < 4; i++) await press('Load more');
    expect(count()).toBe(250);
    port.slow = true;
    await press('Exclude directive D_80');
    await answerNext();
    expect(count()).toBe(250);
    expect(row('D_80')?.textContent).not.toContain('inactive');
    await answerNext();
    expect(count()).toBe(250);
    expect(row('D_80')?.textContent).toContain('inactive');
  });

  it('shows what could be read again, why not all, and reads the rest when asked', async () => {
    const { port, press, count } = await activation();
    for (let i = 0; i < 4; i++) await press('Load more');
    port.failsAfter = 'D_200';
    await press('Read again');
    expect(count()).toBe(200);
    expect(el.querySelector('app-later-page')?.textContent).toContain('Charter is unavailable');
    const announce = vi.spyOn(TestBed.inject(LiveAnnouncer), 'announce');
    await press('Try again');
    expect(announce).toHaveBeenLastCalledWith(expect.stringContaining('Charter is unavailable'), 'polite', expect.any(Number));
    port.failsAfter = null;
    await press('Try again');
    expect(count()).toBe(250);
    expect(el.querySelector('app-later-page')?.textContent?.trim()).toBe('');
  });

  it('keeps the reason and the focus on its button when a refused part is asked for, and then goes to the first new row', async () => {
    const { port, press, count, answerNext } = await activation();
    for (let i = 0; i < 4; i++) await press('Load more');
    port.failsAfter = 'D_200';
    port.failure = refused({ title: 'Belongs to another set', status: 400 });
    await press('Read again');
    expect(count()).toBe(200);
    port.failsAfter = null;
    port.slow = true;
    const below = () => el.querySelector('app-later-page')!;
    const button = below().querySelector('button')!;
    button.focus();
    await press('Read the list again');
    expect(below().textContent).toContain('Belongs to another set');
    expect(document.activeElement).toBe(button);
    await answerNext();
    expect(document.activeElement).toBe(button);
    await answerNext();
    expect(count()).toBe(250);
    expect(below().textContent).not.toContain('Belongs to another set');
    expect(document.activeElement?.textContent).toBe('D_201');
  });

  it('starts with one page for another filter', async () => {
    const { press, choose, count } = await activation();
    await press('Load more');
    await choose('State', 'active');
    expect(count()).toBe(50);
  });

  it('is as long as before on the page of a pack too', async () => {
    const { port, fixture, press, count, settle } = await open(PackPage, { packId: 'foundation' });
    await press('Load more');
    port.calls.length = 0;
    fixture.debugElement.injector.get(PackState).artifacts.reload();
    await settle();
    expect(count()).toBe(100);
    // In one request, for as many rows as were shown.
    expect(port.calls.filter((c) => c.method === 'packArtifacts').map((c) => c.args)).toEqual([['foundation', undefined, undefined, 100]]);
  });
});
