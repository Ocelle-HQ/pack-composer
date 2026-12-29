import { Injector, computed, createEnvironmentInjector, effect, runInInjectionContext, signal, type EnvironmentInjector, type Signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { charterResource, viewOf, type CharterView } from './charter-view';
import { ok, refused, unavailable, type Result } from '../data-access/result';

describe('viewOf', () => {
  it('is loading before an answer', () => {
    expect(viewOf(undefined).status).toBe('loading');
  });
  it('is ready, or empty when the caller says the answer holds nothing', () => {
    expect(viewOf(ok({ items: [1] }), (d) => d.items.length === 0).status).toBe('ready');
    expect(viewOf(ok({ items: [] }), (d) => d.items.length === 0).status).toBe('empty');
  });
  it('keeps a refusal apart from unavailability', () => {
    const problem = { title: 'Forbidden', status: 403, code: 'scope_missing' };
    expect(viewOf(refused(problem))).toEqual({ status: 'refused', problem });
    expect(viewOf(unavailable('charter', 'down'))).toMatchObject({ status: 'unavailable', source: 'charter', reason: 'down' });
  });
});

describe('charterResource', () => {
  /** The reads sent so far, each answered by the test. */
  interface Read {
    readonly params: unknown;
    answer(value: string): void;
    refuse(): void;
    fail(): void;
  }
  let reads: Read[];
  const load = (params: unknown): Promise<Result<string>> =>
    new Promise((resolve, reject) => {
      reads.push({
        params,
        answer: (value) => resolve(ok(value)),
        refuse: () => resolve(refused({ title: 'Forbidden', status: 403 })),
        fail: () => reject(new Error('a fault')),
      });
    });
  const read = <P>(params: () => P | undefined, injector: Injector = TestBed.inject(Injector)) =>
    runInInjectionContext(injector, () => charterResource<P, string>({ params, load }));
  /** Lets effects and answers run until nothing is left to do. */
  const settle = async () => {
    for (let i = 0; i < 3; i++) {
      TestBed.tick();
      await new Promise((resolve) => setTimeout(resolve));
    }
  };
  /** Everything a view shows, from now on. */
  const watch = (view: Signal<CharterView<string>>): string[] => {
    const seen: string[] = [];
    TestBed.runInInjectionContext(() =>
      effect(() => void seen.push(`${view().status} ${view().data ?? '-'}${view().refreshing ? ', refreshing' : ''}`)),
    );
    return seen;
  };

  beforeEach(() => (reads = []));
  afterEach(() => TestBed.resetTestingModule());

  it('reads again after a request made during a re-read, and never shows the older answer', async () => {
    const res = read(() => 'a');
    const shown = watch(res.view);
    await settle();
    reads[0].answer('first');
    await settle();
    res.reload();
    await settle();
    res.reload();
    await settle();
    reads[1].answer('older');
    await settle();
    expect(shown).toEqual(['loading -', 'ready first', 'ready first, refreshing']);
    expect(reads).toHaveLength(3);
    reads[2].answer('newest');
    await settle();
    expect(shown.slice(3)).toEqual(['ready newest']);
  });

  it('reads again after a request made during the first load, and keeps loading until then', async () => {
    const res = read(() => 'a');
    await settle();
    res.reload();
    await settle();
    reads[0].answer('older');
    await settle();
    expect(res.view()).toEqual({ status: 'loading' });
    expect(reads).toHaveLength(2);
    reads[1].answer('newest');
    await settle();
    expect(res.view()).toMatchObject({ status: 'ready', data: 'newest' });
  });

  it('counts a request made after the older answer came and before it is shown', async () => {
    const res = read(() => 'a');
    await settle();
    // Every step between the answer and its display, one request at each in turn.
    for (let steps = 0; steps < 8; steps++) {
      const before = reads.length;
      reads[before - 1].answer(`older ${steps}`);
      for (let i = 0; i < steps; i++) await Promise.resolve();
      res.reload();
      await settle();
      expect(reads, `asked ${steps} steps after the answer`).toHaveLength(before + 1);
      const { status, refreshing } = res.view();
      expect(status === 'loading' || refreshing, `shown ${steps} steps after the answer`).toBe(true);
    }
  });

  it('reads again when the older read failed or was refused', async () => {
    const res = read(() => 'a');
    await settle();
    res.reload();
    await settle();
    reads[0].fail();
    await settle();
    expect(res.view()).toEqual({ status: 'loading' });
    res.reload();
    await settle();
    reads[1].refuse();
    await settle();
    expect(res.view()).toEqual({ status: 'loading' });
    expect(reads).toHaveLength(3);
    reads[2].answer('newest');
    await settle();
    expect(res.view()).toMatchObject({ status: 'ready', data: 'newest' });
  });

  it('asks Charter once more, one read at a time, however often it is asked', async () => {
    const res = read(() => 'a');
    await settle();
    reads[0].answer('first');
    await settle();
    let looks = 0;
    const dependent = computed(() => (looks++, res.view().data));
    dependent();
    for (let i = 0; i < 10; i++) {
      res.reload();
      await settle();
      dependent();
    }
    expect(reads).toHaveLength(2);
    expect(looks).toBe(2); // the answer, and the same answer refreshing
    reads[1].answer('older');
    await settle();
    expect(reads).toHaveLength(3);
    reads[2].answer('newest');
    await settle();
    expect(res.view()).toMatchObject({ status: 'ready', data: 'newest' });
    expect(reads).toHaveLength(3);
  });

  it('reads another choice at once and from the start, and drops the read that waited', async () => {
    const choice = signal('a');
    const res = read(() => choice());
    await settle();
    reads[0].answer('of a');
    await settle();
    res.reload();
    await settle();
    res.reload();
    await settle();
    choice.set('b');
    expect(res.view()).toEqual({ status: 'loading' });
    await settle();
    expect(reads.map((r) => r.params)).toEqual(['a', 'a', 'b']);
    reads[1].answer('of a, late');
    await settle();
    expect(res.view()).toEqual({ status: 'loading' });
    reads[2].answer('of b');
    await settle();
    expect(res.view()).toMatchObject({ status: 'ready', data: 'of b' });
    expect(reads).toHaveLength(3);
  });

  it('is only loading when a choice left before its answer is made again', async () => {
    const choice = signal<string | undefined>('a');
    const res = read(() => choice());
    await settle();
    expect(res.view()).toEqual({ status: 'loading' });
    for (const next of [undefined, 'a']) {
      choice.set(next);
      await settle();
    }
    expect(res.view()).toEqual({ status: 'loading' });
  });

  it('does not send the read that waited once the page is left', async () => {
    const page: EnvironmentInjector = createEnvironmentInjector([], TestBed.inject(Injector) as EnvironmentInjector);
    const res = read(() => 'a', page);
    await settle();
    res.reload();
    await settle();
    page.destroy();
    reads[0].answer('late');
    await settle();
    expect(reads).toHaveLength(1);
  });

  it('does not send the read that waited once nothing is chosen any more', async () => {
    const choice = signal<string | undefined>('a');
    const res = read(() => choice());
    await settle();
    res.reload();
    await settle();
    choice.set(undefined);
    await settle();
    reads[0].answer('late');
    await settle();
    expect(reads).toHaveLength(1);
    expect(res.view()).toEqual({ status: 'loading' });
  });

  it('sends nothing while nothing is chosen, and reads a choice once', async () => {
    const choice = signal<string | undefined>(undefined);
    const res = read(() => choice());
    await settle();
    res.reload();
    await settle();
    expect(reads).toHaveLength(0);
    expect(res.view()).toEqual({ status: 'loading' });
    choice.set('a');
    await settle();
    reads[0].answer('of a');
    await settle();
    expect(reads).toHaveLength(1);
    expect(res.view()).toMatchObject({ status: 'ready', data: 'of a' });
  });

  it('keeps an answer that nobody had looked at before it is read again', async () => {
    const res = read(() => 'a');
    await settle();
    reads[0].answer('first');
    await settle();
    res.reload();
    await settle();
    expect(res.view()).toMatchObject({ status: 'ready', data: 'first', refreshing: true });
  });
});
