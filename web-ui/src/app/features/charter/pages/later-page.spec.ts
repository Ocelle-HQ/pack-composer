import { Injector, afterNextRender, effect, type Type } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideSpartanHlm } from '@spartan-ng/helm/utils';

import { CharterPort } from '../data-access/charter-port';
import type { ArtifactPage } from '../data-access/charter.models';
import { ok, refused, unavailable, type Result } from '../data-access/result';
import { ActivationState, PackState } from '../state';
import type { PagedList } from '../state/paged-list';
import { FIXTURES, FixtureCharterPort } from '../testing';
import { ActivationPage } from './activation.page';
import { PackPage } from './pack.page';

const NOTE = 'Reading Charter again…';
const PAGE = { hasNextPage: true, nextPageCursor: 'c1', pageSize: 1 };
const LAST = { hasNextPage: false, nextPageCursor: null, pageSize: 1 };

/** A Charter whose list has several pages. The test answers each read of a later one. */
class PagedCharter extends FixtureCharterPort {
  /** What the first page is answered with, when that is no list. */
  first: Result<never> | 'nothing' | null = null;
  private readonly waiting: ((page: Result<{ ids: string[]; more: boolean }>) => void)[] = [];

  letThrough(page: Result<{ ids: string[]; more: boolean }>): void {
    this.waiting.shift()!(page);
  }

  private later<T>(shape: (ids: string[], page: typeof PAGE | typeof LAST) => T): Promise<Result<T>> {
    return new Promise((resolve) =>
      this.waiting.push((page) => resolve(page.kind === 'ok' ? ok(shape(page.data.ids, page.data.more ? PAGE : LAST)) : page)),
    );
  }

  private start<T>(shape: (ids: string[], page: typeof PAGE | typeof LAST) => T): Promise<Result<T>> {
    if (this.first === 'nothing') return Promise.resolve(ok(shape([], LAST)));
    return Promise.resolve(this.first ?? ok(shape(['D_1', 'D_2'], PAGE)));
  }

  override packArtifacts(packId: string, kind?: string, pageCursor?: string) {
    void super.packArtifacts(packId, kind, pageCursor);
    const shape = (ids: string[], page: typeof PAGE | typeof LAST): ArtifactPage => ({ items: ids.map((id) => ({ kind: 'directive', id })), page });
    return pageCursor ? this.later(shape) : this.start(shape);
  }

  override effectiveArtifacts(...args: Parameters<FixtureCharterPort['effectiveArtifacts']>) {
    void super.effectiveArtifacts(...args);
    const shape = (ids: string[], pageInfo: typeof PAGE | typeof LAST) => ({
      ...FIXTURES.effective,
      items: ids.map((artifactId) => ({ ...FIXTURES.effective.items[0], artifactId })),
      pageInfo,
    });
    return args[1]?.pageCursor ? this.later(shape) : this.start(shape);
  }
}

const DOWN = unavailable('charter', 'down');
const EXPIRED = refused({ title: 'Cursor expired', status: 400 });
const FAULT = refused({ title: 'Stale input', status: 500, code: 'stale_input' });

const LISTS: { of: string; page: Type<unknown>; inputs: Record<string, string>; table: string; read: string; lists: (injector: Injector) => PagedList<unknown> }[] = [
  { of: 'a pack', page: PackPage, inputs: { packId: 'foundation' }, table: 'app-artifact-table', read: 'packArtifacts', lists: (i) => i.get(PackState).artifacts },
  { of: 'an activation', page: ActivationPage, inputs: { activationId: 'my-project' }, table: 'app-effective-table', read: 'effectiveArtifacts', lists: (i) => i.get(ActivationState).effective },
];

describe.each(LISTS)('The next page of the artefacts of $of', ({ page, inputs, table, read, lists }) => {
  let el: HTMLElement;

  afterEach(() => {
    el.remove();
    TestBed.resetTestingModule();
  });

  async function open() {
    const port = new PagedCharter();
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideSpartanHlm(), { provide: CharterPort, useValue: port }],
    });
    const fixture = TestBed.createComponent(page);
    for (const [name, value] of Object.entries(inputs)) fixture.componentRef.setInput(name, value);
    el = fixture.nativeElement as HTMLElement;
    document.body.append(el);
    const settle = async () => {
      for (let i = 0; i < 3; i++) {
        fixture.detectChanges();
        await new Promise((resolve) => setTimeout(resolve));
      }
    };
    await settle();
    const list = () => el.querySelector(table)!.parentElement!;
    const buttons = () => Array.from(list().querySelectorAll('button')).filter((b) => !b.closest('table'));
    const labels = () => buttons().map((b) => b.textContent?.trim());
    /** Presses the first button below the list, as the keyboard does: with the focus on it. */
    const press = async () => {
      const [button] = buttons();
      button.focus();
      button.click();
      await settle();
      return button;
    };
    const answer = async (result: Parameters<PagedCharter['letThrough']>[0]) => {
      port.letThrough(result);
      await settle();
    };
    const reads = () => port.calls.filter((c) => c.method === read).length;
    const { injector } = fixture.debugElement;
    const reload = async (first: PagedCharter['first'] = null) => {
      port.first = first;
      lists(injector).reload();
      await settle();
    };
    return { list, labels, buttons, press, answer, reads, reload, injector };
  }

  const FAILURES = [
    { name: 'is unavailable', failure: DOWN, said: 'Charter is unavailable', label: 'Try again' },
    { name: 'refuses', failure: FAULT, said: 'Stale input', label: 'Load more' },
  ];

  it.each(FAILURES)('has one button, not two, when Charter $name', async ({ failure, said, label }) => {
    const { list, labels, press, answer } = await open();
    await press();
    await answer(failure);
    expect(list().textContent).toContain(said);
    expect(labels()).toEqual([label]);
  });

  it.each(FAILURES)('keeps the reason and the focus on the button while it is read, when Charter $name', async ({ failure, said }) => {
    const { list, press, answer, reads } = await open();
    await press();
    await answer(failure);
    expect(list().textContent).not.toContain(NOTE);
    const before = reads();

    const button = await press();
    expect(reads()).toBe(before + 1);
    expect(list().textContent).toContain(said);
    expect(list().textContent).toContain(NOTE);
    expect(document.activeElement).toBe(button);

    await answer(failure);
    expect(list().textContent).toContain(said);
    expect(list().textContent).not.toContain(NOTE);
    expect(document.activeElement).toBe(button);
  });

  it('keeps "Load more" and its focus while the page is read for the first time', async () => {
    const { list, labels, press, answer, reads } = await open();
    const before = reads();
    const button = await press();
    expect(labels()).toEqual(['Load more']);
    expect(list().querySelector('app-loading-indicator')).not.toBeNull();
    expect(document.activeElement).toBe(button);
    button.click();
    expect(reads()).toBe(before + 1);
    await answer(DOWN);
    expect(document.activeElement?.textContent?.trim()).toBe('Try again');
  });

  describe.each([
    { when: 'the first press', fails: false },
    { when: 'asking again', fails: true },
  ])('after $when', ({ fails }) => {
    async function pressed() {
      const view = await open();
      if (fails) {
        await view.press();
        await view.answer(DOWN);
      }
      await view.press();
      return view;
    }

    it.each([true, false])('moves the focus to the first artefact that came, with more to come: %s', async (more) => {
      const { list, labels, answer } = await pressed();
      const focus = vi.spyOn(HTMLElement.prototype, 'focus');
      await answer(ok({ ids: ['D_3', 'D_4'], more }));
      expect(list().textContent).not.toContain('Charter is unavailable');
      expect(labels()).toEqual(more ? ['Load more'] : []);
      expect(document.activeElement?.textContent).toBe('D_3');
      expect(focus.mock.calls).toEqual([[{ preventScroll: true }]]);
      focus.mockRestore();
    });

    it('has the focus on "Load more" when nothing came but there is more', async () => {
      const { answer } = await pressed();
      await answer(ok({ ids: [], more: true }));
      expect(document.activeElement?.textContent?.trim()).toBe('Load more');
    });

    it('has the focus below the list when nothing came and there is no more', async () => {
      const { list, labels, answer } = await pressed();
      await answer(ok({ ids: [], more: false }));
      expect(labels()).toEqual([]);
      expect(document.activeElement).toBe(list().querySelector('app-later-page'));
      expect(document.activeElement?.getAttribute('aria-label')).toBe('After the list');
    });

    it('leaves the focus alone when the person moved it, or dropped it', async () => {
      const { list, answer, press } = await pressed();
      const link = list().querySelector('a')!;
      link.focus();
      await answer(ok({ ids: ['D_3'], more: true }));
      expect(list().textContent).toContain('D_3');
      expect(document.activeElement).toBe(link);

      const button = await press();
      button.blur();
      await answer(ok({ ids: ['D_4'], more: false }));
      expect(list().textContent).toContain('D_4');
      expect(document.activeElement).toBe(document.body);
    });
  });

  it('leaves the focus where the page itself put it when the answer was drawn', async () => {
    const { list, press, answer, injector } = await open();
    await press();
    const link = list().querySelector('a')!;
    const { moreView } = lists(injector);
    effect(
      () => {
        if (moreView() === null) afterNextRender({ earlyRead: () => link.focus() }, { injector });
      },
      { injector },
    );
    await answer(ok({ ids: ['D_3'], more: true }));
    expect(list().textContent).toContain('D_3');
    expect(document.activeElement).toBe(link);
  });

  it('keeps the focus below the list when that is read anew meanwhile', async () => {
    const { list, labels, press, answer, reload } = await open();
    await press();
    await answer(ok({ ids: ['D_3'], more: true }));
    await press();
    await reload();
    // First the page that was pressed for, which is of no use any more, then the rest of the list read anew.
    await answer(ok({ ids: ['D_3'], more: true }));
    await answer(ok({ ids: ['D_4'], more: true }));
    expect(list().textContent).not.toContain('D_3');
    expect(list().textContent).toContain('D_4');
    expect(labels()).toEqual(['Load more']);
    // Not on a row: nobody asked for one after that.
    expect(document.activeElement?.textContent?.trim()).toBe('Load more');
  });

  it('keeps the focus of "Load more" when the list is read anew before it is pressed', async () => {
    const { buttons, reload } = await open();
    buttons()[0].focus();
    await reload();
    expect(document.activeElement?.textContent?.trim()).toBe('Load more');
  });

  it.each([
    { how: 'is unavailable', first: DOWN, label: 'Try again' },
    { how: 'refuses', first: EXPIRED, label: 'Read it again' },
  ])('has the focus on "$label" when the list is read anew meanwhile and Charter $how', async ({ first, label }) => {
    const { press, reload } = await open();
    await press();
    await reload(first);
    expect(document.activeElement?.textContent?.trim()).toBe(label);
  });

  it('has the focus on the section when the list is read anew meanwhile and holds nothing any more', async () => {
    const { press, reload } = await open();
    await press();
    await reload('nothing');
    expect(document.activeElement?.getAttribute('aria-label')).toBe('Answer');
  });
});
