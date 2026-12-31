import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import type { PageInfo } from '../data-access/charter.models';
import { ok, type Result } from '../data-access/result';
import { pagedList } from '../state/paged-list';

export type Rows = { items: string[]; page?: PageInfo };

/** A page of rows. Charter chooses two for its size, unless it is asked for more. */
export const rows = (items: string[], next?: string, pageSize = 2): Result<Rows> =>
  ok({ items, page: { hasNextPage: next !== undefined, nextPageCursor: next ?? null, pageSize } });

/** `n` rows named after the state of the list they are read from, such as `new3`. */
export const some = (state: string, n: number, from = 1) => Array.from({ length: n }, (_, i) => `${state}${from + i}`);

/** A list whose reads the test answers, in the order they were sent. */
export function answeredList(more: Partial<Parameters<typeof pagedList<string, string, Rows>>[0]> = {}) {
  const params = signal('a');
  const asked: { params: string; cursor?: string; size?: number }[] = [];
  const waiting: ((result: Result<Rows>) => void)[] = [];
  const list = TestBed.runInInjectionContext(() =>
    pagedList<string, string, Rows>({
      params: () => params(),
      load: (p, cursor, size) => {
        asked.push({ params: p, cursor, size });
        return new Promise((resolve) => waiting.push(resolve));
      },
      ...more,
    }),
  );
  TestBed.tick();
  const answer = async (result: Result<Rows>) => {
    const next = waiting.shift();
    if (!next) throw new Error('No read waits for an answer.');
    next(result);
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
