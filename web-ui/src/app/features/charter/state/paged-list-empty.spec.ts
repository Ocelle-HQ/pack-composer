import { TestBed } from '@angular/core/testing';

import type { PageInfo } from '../data-access/charter.models';
import { ok, refused, type Result } from '../data-access/result';
import { pagedList } from './paged-list';

interface Rows {
  items: string[];
  page?: PageInfo;
  pageInfo?: PageInfo;
}

/** A page of a list, which names a next page exactly when `next` is given. */
function rows(items: string[], next?: string, member: 'page' | 'pageInfo' = 'page') {
  const paging = { hasNextPage: !!next, nextPageCursor: next ?? null, pageSize: 2 };
  return ok<Rows>({ items, [member]: paging });
}

/** A list whose reads the test answers by hand. */
function setup(options: { emptyWhenNone?: boolean } = {}) {
  const asked: (string | undefined)[] = [];
  const answers: ((result: Result<Rows>) => void)[] = [];
  const list = TestBed.runInInjectionContext(() =>
    pagedList<string, string, Rows>({
      ...options,
      params: () => 'a',
      load: (_, cursor) => {
        asked.push(cursor);
        return new Promise((resolve) => answers.push(resolve));
      },
    }),
  );
  TestBed.tick();
  /** Answers the latest read. */
  const answer = async (result: Result<Rows>) => {
    answers.at(-1)!(result);
    await new Promise((resolve) => setTimeout(resolve, 0));
    TestBed.tick();
  };
  const reload = () => {
    list.reload();
    TestBed.tick();
  };
  return { list, asked, answer, reload };
}

describe('Whether a paged list is empty', () => {
  it.each(['page', 'pageInfo'] as const)(
    'is not said of a first page without items whose %s names a next one',
    async (member) => {
      const { list, answer } = setup();
      await answer(rows([], 'c1', member));
      expect(list.view()).toMatchObject({ status: 'ready', data: [] });
      expect(list.hasMore()).toBe(true);
    },
  );

  it('is not said once a later page holds items', async () => {
    const { list, answer } = setup();
    await answer(rows([], 'c1'));
    list.loadMore();
    await answer(rows(['a1']));
    expect(list.view()).toMatchObject({ status: 'ready', data: ['a1'] });
    expect(list.hasMore()).toBe(false);
  });

  it('is not said when an earlier page held items and the last page holds none', async () => {
    const { list, answer } = setup();
    await answer(rows(['a1'], 'c1'));
    list.loadMore();
    await answer(rows([]));
    expect(list.view()).toMatchObject({ status: 'ready', data: ['a1'] });
    expect(list.hasMore()).toBe(false);
  });

  it('is said when the last page comes and none held an item', async () => {
    const { list, answer } = setup();
    await answer(rows([], 'c1'));
    list.loadMore();
    await answer(rows([], 'c2'));
    list.loadMore();
    await answer(rows([]));
    expect(list.view().status).toBe('empty');
    expect(list.hasMore()).toBe(false);
  });

  it('is said of a first page without items and without a next one', async () => {
    const { list, answer } = setup();
    await answer(rows([]));
    expect(list.view().status).toBe('empty');
    expect(list.hasMore()).toBe(false);
  });

  it('is not found out by reading on: each page is read only when asked for', async () => {
    const { list, asked, answer } = setup();
    await answer(rows([], 'c1'));
    expect(asked).toEqual([undefined]);
    list.loadMore();
    await answer(rows([], 'c2'));
    expect(asked).toEqual([undefined, 'c1']);
    list.loadMore();
    expect(asked).toEqual([undefined, 'c1', 'c2']);
  });

  it('is not said when a later page is refused, and that page can be asked for again', async () => {
    const { list, asked, answer } = setup();
    await answer(rows([], 'c1'));
    list.loadMore();
    await answer(refused({ title: 'Stale input', status: 500, code: 'stale_input' }));
    expect(list.view().status).toBe('ready');
    expect(list.moreView()?.status).toBe('refused');
    expect(list.hasMore()).toBe(true);
    list.loadMore();
    expect(asked).toEqual([undefined, 'c1', 'c1']);
  });

  it('is judged anew, by the answer, when the list is read again', async () => {
    const { list, answer, reload } = setup();
    await answer(rows([], 'c1'));
    reload();
    expect(list.view()).toMatchObject({ status: 'ready', refreshing: true });
    await answer(rows([]));
    expect(list.view().status).toBe('empty');
    reload();
    await answer(rows([], 'c1'));
    expect(list.view().status).toBe('ready');
    expect(list.hasMore()).toBe(true);
  });

  it('is not said when Charter names a next page without a cursor, and nothing more is offered', async () => {
    const { list, asked, answer } = setup();
    const page = { hasNextPage: true, nextPageCursor: null, pageSize: 2 };
    await answer(ok<Rows>({ items: [], page }));
    expect(list.view().status).toBe('ready');
    expect(list.hasMore()).toBe(false);
    list.loadMore();
    expect(asked).toEqual([undefined]);
  });

  it('is never said of a list that is not to be called empty', async () => {
    const { list, answer, reload } = setup({ emptyWhenNone: false });
    await answer(rows([]));
    expect(list.view().status).toBe('ready');
    reload();
    await answer(rows([], 'c1'));
    list.loadMore();
    await answer(rows([]));
    expect(list.view().status).toBe('ready');
  });
});
