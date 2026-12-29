import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import type { PageInfo } from '../data-access/charter.models';
import { ok, refused, unavailable, type Result } from '../data-access/result';
import { pagedList } from './paged-list';

type Rows = { items: string[]; page?: PageInfo };
type Asked = { params: string; cursor?: string; size?: number };

const rows = (items: string[], next?: string): Result<Rows> =>
  ok({ items, page: { hasNextPage: next !== undefined, nextPageCursor: next ?? null, pageSize: 2 } });

/** `n` rows named after the state of the list they are read from, such as `new3`. */
const some = (state: string, n: number, from = 1) => Array.from({ length: n }, (_, i) => `${state}${from + i}`);

/** A list whose reads the test answers, in the order they were sent. */
function setup() {
  const params = signal('a');
  const asked: Asked[] = [];
  const waiting: ((result: Result<Rows>) => void)[] = [];
  const list = TestBed.runInInjectionContext(() =>
    pagedList<string, string, Rows>({
      params: () => params(),
      load: (p, cursor, size) => {
        asked.push({ params: p, cursor, size });
        return new Promise((resolve) => waiting.push(resolve));
      },
    }),
  );
  TestBed.tick();
  const answer = async (result: Result<Rows>) => {
    expect(waiting.length, 'reads that wait for an answer').toBeGreaterThan(0);
    waiting.shift()!(result);
    await new Promise((resolve) => setTimeout(resolve));
  };
  /** Loads pages of the old state, `perPage` rows each, with more to come. */
  const show = async (count: number, perPage: number) => {
    for (let i = 0; i < count; i++) {
      if (i > 0) list.loadMore();
      await answer(rows(some('old', perPage, i * perPage + 1), `old-${i + 1}`));
    }
    asked.length = 0;
  };
  const reload = () => {
    list.reload();
    TestBed.tick();
  };
  const choose = (value: string) => {
    params.set(value);
    TestBed.tick();
  };
  return { list, asked, answer, show, reload, choose };
}

const DOWN = unavailable('charter', 'down');
const EXPIRED = refused({ title: 'Cursor expired', status: 400 });

describe('pagedList, read again after more than one page', () => {
  afterEach(() => TestBed.resetTestingModule());

  it('asks for as many rows as were shown at once, and shows them', async () => {
    const { list, asked, answer, show, reload } = setup();
    await show(2, 2);
    reload();
    expect(asked).toEqual([{ params: 'a', cursor: undefined, size: 4 }]);
    expect(list.view()).toEqual({ status: 'ready', data: some('old', 4), refreshing: true });
    expect(list.hasMore()).toBe(false);

    await answer(rows(some('new', 4), 'new-1'));
    expect(list.view()).toEqual({ status: 'ready', data: some('new', 4), refreshing: false });
    expect(list.hasMore()).toBe(true);
    expect(list.lastPageStart()).toBeNull();
    list.loadMore();
    expect(asked.at(-1)).toEqual({ params: 'a', cursor: 'new-1', size: undefined });
  });

  it('asks for 200 rows at most in one request, and shows the old rows until the last is in', async () => {
    const { list, asked, answer, show, reload } = setup();
    await show(9, 50);
    reload();
    const old = { status: 'ready', data: some('old', 450), refreshing: true };
    await answer(rows(some('new', 200), 'new-1'));
    expect(list.view()).toEqual(old);
    await answer(rows(some('new', 200, 201), 'new-2'));
    expect(list.view()).toEqual(old);
    await answer(rows(some('new', 50, 401), 'new-3'));
    expect(list.view().data).toEqual(some('new', 450));
    expect(asked).toEqual([
      { params: 'a', cursor: undefined, size: 200 },
      { params: 'a', cursor: 'new-1', size: 200 },
      { params: 'a', cursor: 'new-2', size: 50 },
    ]);
  });

  it('asks on when Charter answers fewer rows than asked for, but not more often than before', async () => {
    const { list, asked, answer, show, reload } = setup();
    await show(3, 2);
    reload();
    await answer(rows(some('new', 2), 'new-1'));
    await answer(rows(some('new', 1, 3), 'new-2'));
    await answer(rows(some('new', 1, 4), 'new-3'));
    expect(asked.map((a) => [a.cursor, a.size])).toEqual([[undefined, 6], ['new-1', 4], ['new-2', 3]]);
    expect(list.view()).toMatchObject({ data: some('new', 4), refreshing: false });
    expect(list.hasMore()).toBe(true);

    // The rows that did not come are not forgotten.
    reload();
    expect(asked.at(-1)?.size).toBe(6);
  });

  it('shows all of a list that has become shorter', async () => {
    const { list, answer, show, reload } = setup();
    await show(3, 2);
    reload();
    await answer(rows(some('new', 3)));
    expect(list.view().data).toEqual(some('new', 3));
    expect(list.hasMore()).toBe(false);

    reload();
    await answer(rows([]));
    expect(list.view()).toMatchObject({ status: 'empty', refreshing: false });
  });

  it('brings as many rows each time, however few requests the time before took', async () => {
    const { list, asked, answer, show, reload } = setup();
    await show(2, 2);
    for (const state of ['new', 'newer']) {
      reload();
      expect(asked.at(-1)?.size).toBe(4);
      await answer(rows(some(state, 4), 'next'));
      expect(list.view().data).toEqual(some(state, 4));
    }
  });

  it('shows what came when a later part is unavailable, says why, and reads on from there', async () => {
    const { list, asked, answer, show, reload } = setup();
    await show(3, 100);
    reload();
    await answer(rows(some('new', 200), 'new-1'));
    await answer(DOWN);
    expect(list.view()).toEqual({ status: 'ready', data: some('new', 200) });
    expect(list.moreView()?.status).toBe('unavailable');
    expect(list.hasMore()).toBe(true);

    list.loadMore();
    expect(asked.at(-1)).toEqual({ params: 'a', cursor: 'new-1', size: undefined });
    await answer(rows(some('new', 50, 201), 'new-2'));
    expect(list.view().data).toEqual(some('new', 250));
    expect(list.moreView()).toBeNull();

    // Read again, it brings all 300.
    reload();
    expect(asked.at(-1)).toEqual({ params: 'a', cursor: undefined, size: 200 });
    await answer(rows(some('newer', 200), 'newer-1'));
    expect(asked.at(-1)).toEqual({ params: 'a', cursor: 'newer-1', size: 100 });
  });

  it('shows what came when Charter no longer takes the cursor, says why, and then starts anew', async () => {
    const { list, asked, answer, show, reload } = setup();
    await show(3, 100);
    reload();
    await answer(rows(some('new', 200), 'new-1'));
    await answer(EXPIRED);
    expect(list.view()).toEqual({ status: 'ready', data: some('new', 200) });
    expect(list.moreView()?.status).toBe('refused');
    expect(list.hasMore()).toBe(true);

    // Charter refuses that cursor for good once somebody else changed the activation.
    list.loadMore();
    expect(asked.at(-1)).toEqual({ params: 'a', cursor: undefined, size: 200 });
    expect(list.view()).toEqual({ status: 'ready', data: some('new', 200), refreshing: true });
    expect(list.moreView()).toMatchObject({ status: 'refused', refreshing: true });
    list.loadMore();
    expect(asked).toHaveLength(3);
    await answer(rows(some('newer', 200), 'newer-1'));
    await answer(rows(some('newer', 100, 201), 'newer-2'));
    expect(list.view().data).toEqual(some('newer', 300));
    expect(list.moreView()).toBeNull();
    expect(list.lastPageStart()).toBe(200);

    // From then on it reads on as ever.
    list.loadMore();
    expect(asked.at(-1)?.cursor).toBe('newer-2');
    await answer(EXPIRED);
    list.loadMore();
    expect(asked.at(-1)?.cursor).toBe('newer-2');
  });

  for (const [name, refusal] of [
    ['a failure of Charter', refused({ title: 'Storage failed', status: 500 })],
    ['a token without the right', refused({ title: 'Forbidden', status: 403 })],
    ['a 400 with a code', refused({ title: 'Bad Request', status: 400, code: 'SOME_CODE' })],
  ] as const) {
    it(`reads on from there after any other refusal: ${name}`, async () => {
      const { list, asked, answer, show, reload } = setup();
      await show(3, 100);
      reload();
      await answer(rows(some('new', 200), 'new-1'));
      await answer(refusal);

      // Refused again, the rows stay, and the button leads to the same place.
      for (const result of [refusal, rows(some('new', 100, 201), 'new-2')]) {
        list.loadMore();
        expect(asked.at(-1)).toEqual({ params: 'a', cursor: 'new-1', size: undefined });
        expect(list.view()).toEqual({ status: 'ready', data: some('new', 200) });
        expect(list.moreView()).toMatchObject({ status: 'refused', refreshing: true });
        await answer(result);
      }
      expect(list.view().data).toEqual(some('new', 300));
      expect(list.moreView()).toBeNull();
      expect(list.lastPageStart()).toBe(200);
    });
  }

  it('starts anew too when the cursor of a part that was unavailable is refused then', async () => {
    const { list, asked, answer, show, reload } = setup();
    await show(3, 100);
    reload();
    await answer(rows(some('new', 200), 'new-1'));
    await answer(DOWN);
    list.loadMore();
    expect(asked.at(-1)?.cursor).toBe('new-1');
    await answer(EXPIRED);
    list.loadMore();
    expect(asked.at(-1)).toEqual({ params: 'a', cursor: undefined, size: 200 });

    // Fewer rows than were shown: none of them is new below the others.
    await answer(rows(some('newer', 150)));
    expect(list.view().data).toEqual(some('newer', 150));
    expect(list.lastPageStart()).toBeNull();
    expect(list.moreView()).toBeNull();
  });

  it('brings as many rows back once a list that failed can be read', async () => {
    const { list, asked, answer, show, reload } = setup();
    await show(3, 100);
    reload();
    await answer(DOWN);
    expect(list.view().status).toBe('unavailable');
    expect(list.moreView()).toBeNull();
    expect(list.hasMore()).toBe(false);

    reload();
    expect(asked.at(-1)).toEqual({ params: 'a', cursor: undefined, size: 200 });
    await answer(rows(some('new', 200), 'new-1'));
    expect(asked.at(-1)).toEqual({ params: 'a', cursor: 'new-1', size: 100 });
    await answer(rows(some('new', 100, 201), 'new-2'));
    expect(list.view().data).toEqual(some('new', 300));
  });

  it('starts anew when it is read again meanwhile, and asks no further for the one before', async () => {
    const { list, asked, answer, show, reload } = setup();
    await show(5, 50);
    reload();
    reload();
    expect(asked).toHaveLength(2);
    await answer(rows(some('stale', 200), 'stale-1'));
    expect(asked).toHaveLength(2);
    expect(list.view()).toEqual({ status: 'ready', data: some('old', 250), refreshing: true });
    await answer(rows(some('new', 200), 'new-1'));
    await answer(rows(some('new', 50, 201)));
    expect(list.view().data).toEqual(some('new', 250));
  });

  it('drops a later page asked for before, and asks for none meanwhile', async () => {
    const { list, asked, answer, show, reload } = setup();
    await show(2, 2);
    list.loadMore();
    reload();
    list.loadMore();
    expect(asked).toHaveLength(2);
    await answer(rows(some('old', 2, 5), 'old-3'));
    expect(list.view()).toEqual({ status: 'ready', data: some('old', 4), refreshing: true });
    await answer(rows(some('new', 4), 'new-1'));
    expect(list.view().data).toEqual(some('new', 4));
    expect(list.hasMore()).toBe(true);
  });

  it('counts the pages of each choice for itself', async () => {
    const { list, asked, answer, show, choose, reload } = setup();
    await show(5, 2);
    choose('b');
    await answer(rows(['b1', 'b2'], 'b-1'));
    list.loadMore();
    await answer(rows(['b3', 'b4'], 'b-2'));
    asked.length = 0;

    // Charter answers fewer rows than asked for: two pages were asked for before, so it is asked twice.
    reload();
    await answer(rows(['b1'], 'b-1'));
    await answer(rows(['b2'], 'b-2'));
    expect(asked).toHaveLength(2);
    expect(list.view()).toMatchObject({ data: ['b1', 'b2'], refreshing: false });
  });

  it('starts with the first page for another choice, also when the person comes back', async () => {
    const { list, asked, answer, show, choose, reload } = setup();
    await show(3, 2);
    for (const params of ['b', 'a']) {
      choose(params);
      expect(list.view()).toEqual({ status: 'loading' });
      expect(asked.at(-1)).toEqual({ params, cursor: undefined, size: undefined });
      await answer(rows([`${params}1`], 'next'));
      reload();
      expect(asked.at(-1)).toEqual({ params, cursor: undefined, size: undefined });
      await answer(rows([`${params}1`], 'next'));
      expect(list.view().data).toEqual([`${params}1`]);
      list.loadMore();
      await answer(rows([`${params}2`], 'next'));
      reload();
      expect(asked.at(-1)?.size).toBe(2);
      await answer(rows([`${params}1`, `${params}2`], 'next'));
    }
    expect(asked).toHaveLength(8);
  });
});
