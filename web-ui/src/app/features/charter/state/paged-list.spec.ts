import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import type { PageInfo } from '../data-access/charter.models';
import { ok, refused, unavailable, type Result } from '../data-access/result';
import { pagedList } from './paged-list';

interface Rows {
  items: string[];
  page?: PageInfo;
  pageInfo?: PageInfo;
}

const turn = () => new Promise<void>((resolve) => setTimeout(resolve, 0));

/** A further page follows exactly when `next` is given. */
function rows(items: string[], next?: string, member: 'page' | 'pageInfo' = 'page') {
  const paging = { hasNextPage: !!next, nextPageCursor: next ?? null, pageSize: items.length };
  return ok<Rows>({ items, [member]: paging });
}

const PROBLEM = { title: 'Stale input', status: 400, code: 'stale_input' };

/** A list whose reads the test answers by hand, in any order. */
function setup() {
  const filter = signal('a');
  const asked: [filter: string, cursor: string | undefined][] = [];
  const answers: ((result: Result<Rows>) => void)[] = [];
  const list = TestBed.runInInjectionContext(() =>
    pagedList<string, string, Rows>({
      params: () => filter(),
      load: (params, cursor) => {
        asked.push([params, cursor]);
        return new Promise((resolve) => answers.push(resolve));
      },
    }),
  );
  TestBed.tick();
  const answer = async (read: number, result: Result<Rows>) => {
    expect(answers[read]).toBeDefined();
    answers[read](result);
    await turn();
  };
  const choose = (value: string) => {
    filter.set(value);
    TestBed.tick();
  };
  return { list, asked, answer, choose };
}

describe('pagedList', () => {
  it("appends each further page in order, asking by Charter's cursor until none is left", async () => {
    const { list, asked, answer } = setup();
    await answer(0, rows(['a1', 'a2'], 'c1'));
    expect(list.hasMore()).toBe(true);

    list.loadMore();
    await answer(1, rows(['a3'], 'c2'));
    expect(list.view().data).toEqual(['a1', 'a2', 'a3']);

    list.loadMore();
    // A cursor alone does not mean that a further page exists.
    const paging = { hasNextPage: false, nextPageCursor: 'c3', pageSize: 1 };
    await answer(2, ok<Rows>({ items: ['a4'], page: paging }));
    expect(list.view().data).toEqual(['a1', 'a2', 'a3', 'a4']);
    expect(list.hasMore()).toBe(false);

    list.loadMore();
    expect(asked).toEqual([
      ['a', undefined],
      ['a', 'c1'],
      ['a', 'c2'],
    ]);
  });

  it('asks for nothing more while a later page is being read', async () => {
    const { list, asked, answer } = setup();
    await answer(0, rows(['a1'], 'c1'));

    list.loadMore();
    expect(list.hasMore()).toBe(false);
    list.loadMore();
    expect(asked).toHaveLength(2);

    // An empty later page can still have one after it.
    await answer(1, rows([], 'c2'));
    expect(list.hasMore()).toBe(true);
    list.loadMore();
    expect(asked).toHaveLength(3);
  });

  it.each([
    ['first page', rows(['a1'], 'a-next')],
    ["first page's refusal", refused(PROBLEM)],
  ])("drops the previous filter's %s when it arrives after the new one", async (_, late) => {
    const { list, asked, answer, choose } = setup();
    choose('b');
    await answer(1, rows(['b1'], 'b-next'));
    await answer(0, late);

    expect(list.view()).toMatchObject({ status: 'ready', data: ['b1'] });
    expect(list.moreView()).toBeNull();
    list.loadMore();
    expect(asked.at(-1)).toEqual(['b', 'b-next']);
  });

  it.each([
    ['later page', rows(['a2'], 'a-last')],
    ["later page's refusal", refused(PROBLEM)],
  ])("drops the previous filter's %s when it arrives after the new rows", async (_, late) => {
    const { list, asked, answer, choose } = setup();
    await answer(0, rows(['a1'], 'a-next'));
    list.loadMore();
    choose('b');
    list.loadMore();
    expect(asked).toHaveLength(3);
    await answer(2, rows(['b1'], 'b-next'));
    await answer(1, late);

    expect(list.view().data).toEqual(['b1']);
    expect(list.moreView()).toBeNull();
    list.loadMore();
    expect(asked.at(-1)).toEqual(['b', 'b-next']);
  });

  it("shows nothing of the previous filter while the new one's first page is read", async () => {
    const { list, answer, choose } = setup();
    choose('b');
    await answer(0, rows(['a1'], 'a-next'));
    expect(list.view()).toEqual({ status: 'loading' });

    await answer(1, rows(['b1'], 'b-next'));
    list.loadMore();
    choose('c');
    expect(list.view()).toEqual({ status: 'loading' });
    await answer(2, rows(['b2'], 'b-last'));
    expect(list.view()).toEqual({ status: 'loading' });
  });

  it('keeps the rows while the list is read again', async () => {
    const { list, answer } = setup();
    await answer(0, rows(['a1']));
    list.reload();
    TestBed.tick();
    expect(list.view()).toEqual({ status: 'ready', data: ['a1'], refreshing: true });

    await answer(1, rows(['a2']));
    expect(list.view()).toEqual({ status: 'ready', data: ['a2'], refreshing: false });
  });

  it('drops a first page asked before the list was reloaded', async () => {
    const { list, answer } = setup();
    list.reload();
    TestBed.tick();
    await answer(1, rows(['new']));
    await answer(0, rows(['old']));

    expect(list.view().data).toEqual(['new']);
  });

  it('does not repeat rows when a later page arrives after the list was reloaded', async () => {
    const { list, asked, answer } = setup();
    await answer(0, rows(['a1'], 'c1'));
    list.loadMore();
    list.reload();
    TestBed.tick();
    await answer(2, rows(['a1'], 'c1'));
    await answer(1, rows(['a2'], 'c2'));

    expect(list.view().data).toEqual(['a1']);
    list.loadMore();
    expect(asked.at(-1)).toEqual(['a', 'c1']);
    await answer(3, rows(['a2']));
    expect(list.view().data).toEqual(['a1', 'a2']);
  });

  it.each([
    ['refused', refused(PROBLEM), { status: 'refused', problem: PROBLEM }],
    [
      'unavailable',
      unavailable('charter', 'down'),
      { status: 'unavailable', source: 'charter', reason: 'down' },
    ],
  ])(
    'keeps the rows when a later page is %s, and reads that page again on request',
    async (_, failure, shown) => {
      const { list, asked, answer } = setup();
      // `pageInfo` is the other name under which Charter sends a page's cursor.
      await answer(0, rows(['a1', 'a2'], 'c1', 'pageInfo'));
      list.loadMore();
      expect(list.moreView()).toEqual({ status: 'loading' });
      await answer(1, failure);

      expect(list.moreView()).toMatchObject(shown);
      expect(list.moreView()?.refreshing).toBeFalsy();
      expect(list.view()).toMatchObject({ status: 'ready', data: ['a1', 'a2'] });
      expect(list.hasMore()).toBe(true);

      // The reason stays, marked as refreshing, and a second press asks for nothing.
      list.loadMore();
      expect(list.moreView()).toMatchObject({ ...shown, refreshing: true });
      expect(list.hasMore()).toBe(false);
      list.loadMore();
      expect(asked).toHaveLength(3);
      expect(asked.at(-1)).toEqual(['a', 'c1']);

      await answer(2, failure);
      expect(list.moreView()).toMatchObject(shown);
      expect(list.moreView()?.refreshing).toBeFalsy();
      expect(list.hasMore()).toBe(true);

      list.loadMore();
      await answer(3, rows(['a3'], undefined, 'pageInfo'));
      expect(list.view().data).toEqual(['a1', 'a2', 'a3']);
      expect(list.moreView()).toBeNull();
    },
  );
});
