import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import type { PageInfo } from '../data-access/charter.models';
import { ok, refused, unavailable, type Result } from '../data-access/result';
import { pagedList } from './paged-list';

type Rows = { items: string[]; page?: PageInfo };
type Asked = { params: string; cursor?: string; size?: number };

/** Charter gives two rows in a page of which it chooses the size. */
const rows = (items: string[], next?: string, pageSize = 2): Result<Rows> =>
  ok({ items, page: { hasNextPage: next !== undefined, nextPageCursor: next ?? null, pageSize } });

const some = (state: string, n: number, from = 1) => Array.from({ length: n }, (_, i) => `${state}${from + i}`);

/** A list whose reads the test answers, in the order they were sent. */
function setup() {
  const params = signal('a');
  const asked: Asked[] = [];
  const waiting: ((result: Result<Rows>) => void)[] = [];
  const startedOver = vi.fn();
  const list = TestBed.runInInjectionContext(() =>
    pagedList<string, string, Rows>({
      params: () => params(),
      load: (p, cursor, size) => {
        asked.push({ params: p, cursor, size });
        return new Promise((resolve) => waiting.push(resolve));
      },
      startedOver,
    }),
  );
  TestBed.tick();
  const answer = async (result: Result<Rows>) => {
    expect(waiting.length, 'reads that wait for an answer').toBeGreaterThan(0);
    waiting.shift()!(result);
    await new Promise((resolve) => setTimeout(resolve));
  };
  /** Shows pages of the old state, and has the page after them answered with `result`. */
  const showThen = async (count: number, result: Result<Rows>) => {
    for (let i = 0; i < count; i++) {
      if (i > 0) list.loadMore();
      await answer(rows(some('old', 2, i * 2 + 1), `old-${i + 1}`));
    }
    list.loadMore();
    await answer(result);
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
  return { list, asked, answer, showThen, reload, choose, startedOver };
}

const DOWN = unavailable('charter', 'down');
const LOST = refused({ title: 'Bad Request', status: 400, detail: 'another set' });

describe('pagedList, once Charter does not take its cursor any more', () => {
  afterEach(() => TestBed.resetTestingModule());

  it('says so, keeps the rows, and asks for nothing by itself', async () => {
    const { list, asked, showThen } = setup();
    expect(list.startsOver()).toBe(false);
    await showThen(2, LOST);
    expect(list.startsOver()).toBe(true);
    expect(list.moreView()).toMatchObject({ status: 'refused', problem: { detail: 'another set' } });
    expect(list.view().data).toEqual(some('old', 4));
    expect(asked).toEqual([]);
  });

  it('reads the rows shown and one page more from the start, and shows them once all are in', async () => {
    const { list, asked, answer, showThen } = setup();
    await showThen(2, LOST);
    list.loadMore();
    list.loadMore();
    expect(asked).toEqual([{ params: 'a', cursor: undefined, size: 6 }]);
    expect(list.view()).toEqual({ status: 'ready', data: some('old', 4), refreshing: true });
    expect(list.moreView()).toMatchObject({ status: 'refused', refreshing: true });
    expect(list.startsOver()).toBe(true);

    await answer(rows(some('new', 6), 'new-1', 6));
    expect(list.view()).toEqual({ status: 'ready', data: some('new', 6), refreshing: false });
    expect(list.lastPageStart()).toBe(4);
    expect(list.moreView()).toBeNull();
    expect(list.startsOver()).toBe(false);

    list.loadMore();
    expect(asked.at(-1)).toEqual({ params: 'a', cursor: 'new-1', size: undefined });
  });

  it('does the same after the first page alone, and page by page when Charter keeps to its own size', async () => {
    const { list, asked, answer, showThen } = setup();
    await showThen(1, LOST);
    list.loadMore();
    await answer(rows(some('new', 2), 'new-1'));
    expect(list.view().data).toEqual(some('old', 2));
    await answer(rows(some('new', 2, 3), 'new-2'));
    expect(asked.map((a) => a.cursor)).toEqual([undefined, 'new-1']);
    expect(list.view().data).toEqual(some('new', 4));
    expect(list.lastPageStart()).toBe(2);
  });

  it('counts the one page more in the size Charter chose, not in that of a list read again', async () => {
    const { list, asked, answer, showThen, reload } = setup();
    await showThen(3, DOWN);
    reload();
    await answer(rows(some('new', 6), 'new-1', 6));
    list.loadMore();
    await answer(LOST);
    list.loadMore();
    expect(asked.at(-1)).toEqual({ params: 'a', cursor: undefined, size: 8 });
  });

  it('shows what came when it is refused again meanwhile, and does not ask for more and more', async () => {
    const { list, asked, answer, showThen } = setup();
    await showThen(2, LOST);
    for (const state of ['new', 'newer']) {
      asked.length = 0;
      list.loadMore();
      await answer(rows(some(state, 2), `${state}-1`));
      await answer(LOST);
      expect(asked).toEqual([
        { params: 'a', cursor: undefined, size: 6 },
        { params: 'a', cursor: `${state}-1`, size: 4 },
      ]);
      expect(list.view()).toEqual({ status: 'ready', data: some(state, 2) });
      expect(list.startsOver()).toBe(true);
    }
  });

  it('tells its owner once, when it starts over', async () => {
    const { list, answer, showThen, startedOver } = setup();
    await showThen(2, LOST);
    expect(startedOver).not.toHaveBeenCalled();
    list.loadMore();
    list.loadMore();
    await answer(rows(some('new', 6), 'new-1', 6));
    list.loadMore();
    await answer(rows(some('new', 2, 7)));
    expect(startedOver).toHaveBeenCalledTimes(1);
  });

  it('asks for as many rows at the next try when Charter could not be reached for the new ones', async () => {
    const { list, asked, answer, showThen, reload } = setup();
    await showThen(2, LOST);
    list.loadMore();
    await answer(DOWN);
    expect(list.view().status).toBe('unavailable');
    expect(list.startsOver()).toBe(false);
    reload();
    expect(asked.at(-1)?.size).toBe(6);
    await answer(rows(some('new', 6)));
    expect(list.view().data).toEqual(some('new', 6));
  });

  it.each(['another choice', 'the list read again'])('shows %s, not the new start that is answered too late', async (next) => {
    const { list, answer, showThen, choose, reload } = setup();
    await showThen(2, LOST);
    list.loadMore();
    if (next === 'another choice') choose('b');
    else reload();
    await answer(rows(some('late', 6)));
    await answer(rows(some('new', 6)));
    expect(list.view().data).toEqual(some('new', 6));
  });

  it('forgets it for another choice', async () => {
    const { list, asked, answer, showThen, choose } = setup();
    await showThen(2, LOST);
    choose('b');
    expect(list.startsOver()).toBe(false);
    expect(asked).toEqual([{ params: 'b', cursor: undefined, size: undefined }]);
    await answer(rows(['b1'], 'b-1'));
    list.loadMore();
    expect(asked.at(-1)).toEqual({ params: 'b', cursor: 'b-1', size: undefined });
  });

  const OTHERS: [string, Result<never>][] = [
    ['is unavailable', DOWN],
    ['refuses with 400 and a code', refused({ title: 'Bad request', status: 400, code: 'host_bad_request' })],
    ['refuses with 401', refused({ title: 'Unauthorized', status: 401 })],
    ['refuses with 404', refused({ title: 'Not found', status: 404, code: 'activation_not_found' })],
    ['refuses with 500', refused({ title: 'Stale input', status: 500, code: 'stale_input' })],
  ];

  it.each(OTHERS)('goes on where it stopped when Charter %s', async (_, failure) => {
    const { list, asked, answer, showThen, startedOver } = setup();
    await showThen(2, failure);
    expect(list.startsOver()).toBe(false);
    list.loadMore();
    expect(asked).toEqual([{ params: 'a', cursor: 'old-2', size: undefined }]);
    await answer(rows(some('old', 2, 5)));
    expect(list.view().data).toEqual(some('old', 6));
    expect(startedOver).not.toHaveBeenCalled();
  });

  it.each(OTHERS)('goes on where a list read again stopped half-way when Charter %s', async (_, failure) => {
    const { list, asked, answer, showThen, reload } = setup();
    await showThen(3, DOWN);
    reload();
    await answer(rows(some('new', 4), 'new-1'));
    await answer(failure);
    expect(list.view().data).toEqual(some('new', 4));
    expect(list.startsOver()).toBe(false);
    list.loadMore();
    expect(asked.at(-1)).toEqual({ params: 'a', cursor: 'new-1', size: undefined });
    await answer(rows(some('new', 2, 5)));
    expect(list.view().data).toEqual(some('new', 6));
  });
});
