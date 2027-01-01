import { TestBed } from '@angular/core/testing';

import type { PageInfo } from '../data-access/charter.models';
import { ok, refused, unavailable, type Result } from '../data-access/result';
import { pagedList } from './paged-list';

type Rows = { items: string[]; page?: PageInfo };

const rows = (items: string[], next?: string): Result<Rows> =>
  ok({ items, page: { hasNextPage: next !== undefined, nextPageCursor: next ?? null, pageSize: 2 } });

/** A list whose reads the test answers, in the order they were sent. */
function setup() {
  const asked: (string | undefined)[] = [];
  const waiting: ((result: Result<Rows>) => void)[] = [];
  const list = TestBed.runInInjectionContext(() =>
    pagedList<string, string, Rows>({
      params: () => 'a',
      load: (_, cursor) => {
        asked.push(cursor);
        return new Promise((resolve) => waiting.push(resolve));
      },
    }),
  );
  TestBed.tick();
  const answer = async (result: Result<Rows>) => {
    waiting.shift()!(result);
    await new Promise((resolve) => setTimeout(resolve));
  };
  return { list, asked, answer };
}

describe('pagedList, a later page asked for again', () => {
  afterEach(() => TestBed.resetTestingModule());

  const failures: [string, Result<never>, object][] = [
    ['refused', refused({ title: 'Stale input', status: 400, code: 'stale_input' }), { status: 'refused', problem: { title: 'Stale input' } }],
    ['unavailable', unavailable('charter', 'down'), { status: 'unavailable', source: 'charter', reason: 'down' }],
  ];
  for (const [name, failure, shown] of failures) {
    it(`keeps why it was ${name}, marked as refreshing, until the answer is in`, async () => {
      const { list, asked, answer } = setup();
      await answer(rows(['a1'], 'c1'));
      list.loadMore();
      expect(list.moreView()).toEqual({ status: 'loading' });
      await answer(failure);
      expect(list.moreView()).toMatchObject(shown);
      expect(list.moreView()?.refreshing).toBeFalsy();

      list.loadMore();
      expect(list.moreView()).toMatchObject({ ...shown, refreshing: true });
      expect(list.hasMore()).toBe(false);
      list.loadMore();
      expect(asked).toEqual([undefined, 'c1', 'c1']);

      await answer(failure);
      expect(list.moreView()).toMatchObject(shown);
      expect(list.moreView()?.refreshing).toBeFalsy();
      expect(list.hasMore()).toBe(true);

      list.loadMore();
      await answer(rows(['a2'], 'c2'));
      expect(list.moreView()).toBeNull();
      expect(list.view().data).toEqual(['a1', 'a2']);
      expect(list.hasMore()).toBe(true);
    });
  }
});
