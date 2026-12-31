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
  const retry = () => {
    list.retry();
    TestBed.tick();
  };
  const choose = (value: string) => {
    params.set(value);
    TestBed.tick();
  };
  return { list, asked, answer, showThen, reload, retry, choose, startedOver };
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

  it('tells its owner once the new rows are in, not before', async () => {
    const { list, answer, showThen, startedOver } = setup();
    await showThen(2, LOST);
    list.loadMore();
    expect(startedOver).not.toHaveBeenCalled();
    await answer(rows(some('new', 6), 'new-1', 6));
    expect(startedOver).toHaveBeenCalledTimes(1);

    list.loadMore();
    await answer(rows(some('new', 2, 7)));
    expect(startedOver).toHaveBeenCalledTimes(1);
  });

  it('tells its owner also when only a part of the new rows came', async () => {
    const { list, answer, showThen, startedOver } = setup();
    await showThen(2, LOST);
    list.loadMore();
    await answer(rows(some('new', 2), 'new-1'));
    expect(startedOver).not.toHaveBeenCalled();
    await answer(DOWN);
    expect(startedOver).toHaveBeenCalledTimes(1);
  });

  it('tells its owner after the next try when Charter could not be reached for the new rows', async () => {
    const { list, asked, answer, showThen, reload, retry, startedOver } = setup();
    await showThen(2, LOST);
    list.loadMore();
    await answer(DOWN);
    expect(list.view().status).toBe('unavailable');
    expect(list.startsOver()).toBe(false);
    retry();
    await answer(DOWN);
    expect(startedOver).not.toHaveBeenCalled();

    retry();
    expect(asked.at(-1)?.size).toBe(6);
    await answer(rows(some('new', 6)));
    expect(startedOver).toHaveBeenCalledTimes(1);
    reload();
    await answer(rows(some('new', 6)));
    expect(startedOver).toHaveBeenCalledTimes(1);
  });

  it.each([
    { next: 'another choice', start: 'has failed' },
    { next: 'another choice', start: 'is under way' },
    { next: 'a list read again as a whole', start: 'has failed' },
    { next: 'a list read again as a whole', start: 'is under way' },
  ])('tells its owner nothing of $next when the new start $start', async ({ next, start }) => {
    const { list, answer, showThen, choose, reload, startedOver } = setup();
    await showThen(2, LOST);
    list.loadMore();
    if (start === 'has failed') await answer(DOWN);
    if (next === 'another choice') choose('b');
    else reload();
    // The answer to a new start that was under way comes too late.
    if (start === 'is under way') await answer(rows(some('late', 6)));
    await answer(rows(some('new', 6)));
    expect(list.view().data).toEqual(some('new', 6));
    expect(startedOver).not.toHaveBeenCalled();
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
