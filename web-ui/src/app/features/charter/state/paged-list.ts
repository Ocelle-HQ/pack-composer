import { computed, effect, signal, untracked, type Signal } from '@angular/core';

import { MAX_PAGE_SIZE, type PageInfo } from '../data-access/charter.models';
import type { Result } from '../data-access/result';
import { viewOf, type CharterView } from './charter-view';

export interface PagedList<T> {
  /** The view of the first page; refusals and unavailability of later pages show in `moreView`. */
  readonly view: Signal<CharterView<T[]>>;
  readonly moreView: Signal<CharterView<unknown> | null>;
  readonly hasMore: Signal<boolean>;
  /** Whether Charter does not go on from where the list stopped, so that `loadMore()` reads it anew. */
  readonly startsOver: Signal<boolean>;
  loadMore(): void;
  /** The index of the first item that the latest press of the button below the list brought; null when it brought none since the list was read. */
  lastPageStart(): number | null;
  /** Asks once more for a list that could not be read, and goes on with a new start that failed. */
  retry(): void;
  /** Reads the list again, and forgets such a new start: for an owner that reads the rest again itself. */
  reload(): void;
}

/** The paging of a page, under the member name the operation uses (page or pageInfo). */
function pagingOf(page: { page?: PageInfo; pageInfo?: PageInfo }): PageInfo | undefined {
  return page.page ?? page.pageInfo;
}

function reading(view: CharterView<unknown> | null): boolean {
  return view?.status === 'loading' || !!view?.refreshing;
}

/** Charter answers a cursor of another state of the list with a `400` without a code. */
function isCursorRefused(view: CharterView<unknown> | null): boolean {
  return view?.status === 'refused' && view.problem?.status === 400 && !view.problem.code;
}

function nextCursor(page: { page?: PageInfo; pageInfo?: PageInfo }): string | null {
  const paging = pagingOf(page);
  return paging?.hasNextPage ? paging.nextPageCursor : null;
}

/**
 * A list Charter answers page by page, as a signal. Pages are fetched by the
 * cursor Charter gives; the list restarts whenever `params` changes. Reading
 * the same list again brings as many rows as were shown.
 */
export function pagedList<P, T, R extends { items: T[]; page?: PageInfo; pageInfo?: PageInfo }>(options: {
  params: () => P | undefined;
  /** Reads a page: the first without a cursor, in the size Charter chooses without a size. */
  load: (params: P, cursor?: string, size?: number) => Promise<Result<R>>;
  emptyWhenNone?: boolean;
  /** Called when rows are in after the list had to start over: what else was read before may be old, too. */
  startedOver?: () => void;
}): PagedList<T> {
  const first = signal<CharterView<T[]>>({ status: 'loading' });
  const more = signal<CharterView<unknown> | null>(null);
  const cursor = signal<string | null>(null);
  const reloadToken = signal(0);
  let generation = 0;
  let current: P | undefined;
  /** Whether the list is empty: no item in any page so far, and no next page by the last answer. */
  const isEmpty = (items: T[], last: R) => (options.emptyWhenNone ?? true) && items.length === 0 && !pagingOf(last)?.hasNextPage;
  let lastPageStart: number | null = null;
  /**
   * How many rows a list read again asks for, and in how many requests at most:
   * what "Load more" brought, and one page more once the list starts over.
   */
  let wanted = 0;
  let pages = 1;
  /** How many rows Charter gives in a page when it is asked for no size. */
  let pageSize = 0;
  /** Whether the list starts over, and no row of that is in yet. `retry()` goes on with it; any other reading ends it. */
  let startingOver = false;

  /**
   * Reads `wanted` rows in at most `pages` requests, from the first page on: a
   * cursor from before a change is refused after it. The new rows are shown once
   * all are in, so old and new never mix.
   * Rows after the first `shownBefore` count as a later page.
   */
  const read = async (params: P, gen: number, shownBefore: number) => {
    const items: T[] = [];
    let next: string | null = null;
    let asked = 0;
    let result: Result<R>;
    do {
      const missing = wanted - items.length;
      const size = missing > 0 ? Math.min(missing, MAX_PAGE_SIZE) : undefined;
      result = await options.load(params, next ?? undefined, size);
      if (gen !== generation) return;
      asked++;
      if (result.kind === 'ok') {
        items.push(...result.data.items);
        next = nextCursor(result.data);
        if (size === undefined) pageSize = pagingOf(result.data)?.pageSize ?? pageSize;
      }
    } while (result.kind === 'ok' && next !== null && items.length < wanted && asked < pages);

    if (result.kind !== 'ok' && asked > 1) {
      // What could be read is shown, and `next` still names the page that could not.
      first.set({ status: 'ready', data: items });
      more.set(viewOf(result));
    } else {
      const view = viewOf(result, (r) => isEmpty(items, r));
      first.set({ ...view, data: view.data && items, refreshing: false } as CharterView<T[]>);
      more.set(null);
    }
    if (items.length > shownBefore) lastPageStart = shownBefore;
    cursor.set(next);
    if (startingOver && (result.kind === 'ok' || asked > 1)) {
      startingOver = false;
      options.startedOver?.();
    }
  };

  /** Reads the list from its first page on. `forTheRest`: the button below the rows asked, so what stands there stays. */
  const start = (params: P | undefined, again: boolean, forTheRest = false) => {
    const gen = ++generation;
    current = params;
    lastPageStart = null;
    if (!again) {
      wanted = 0;
      pages = 1;
      startingOver = false;
    }
    // Reading the same list again keeps the rows shown, marked as refreshing;
    // a read for other params starts empty, so two choices never mix.
    first.update((v) => (again && v.status !== 'loading' ? { ...v, refreshing: true } : { status: 'loading' }));
    more.update((v) => (forTheRest && v ? { ...v, refreshing: true } : null));
    cursor.set(null);
    if (params === undefined) return;
    void read(params, gen, (forTheRest && untracked(first).data?.length) || Infinity);
  };

  let lastKey: string | undefined;
  effect(() => {
    const params = options.params();
    reloadToken();
    const key = JSON.stringify(params ?? null);
    const again = key === lastKey;
    lastKey = key;
    untracked(() => start(params, again));
  });

  return {
    view: first.asReadonly(),
    moreView: more.asReadonly(),
    hasMore: computed(() => cursor() !== null && first().status === 'ready' && !reading(more())),
    startsOver: computed(() => isCursorRefused(more())),
    loadMore: () => {
      const c = cursor();
      if (c === null || current === undefined || reading(more())) return;
      if (isCursorRefused(more())) {
        // Only the first page leads on. The person asked for more, so one page more than is shown.
        const enough = (untracked(first).data?.length ?? 0) + pageSize;
        if (enough > wanted) {
          wanted = enough;
          pages++;
        }
        startingOver = true;
        return start(current, true, true);
      }
      const gen = generation;
      // After a failure the reason stays, marked as refreshing, until the answer is in.
      more.update((v) => (v ? { ...v, refreshing: true } : { status: 'loading' }));
      void options.load(current, c).then((result) => {
        if (gen !== generation) return;
        if (result.kind !== 'ok') {
          more.set(viewOf(result));
          return;
        }
        lastPageStart = untracked(first).data?.length ?? 0;
        more.set(null);
        first.update((v) => {
          const data = [...(v.data ?? []), ...result.data.items];
          return { ...v, status: isEmpty(data, result.data) ? 'empty' : 'ready', data };
        });
        cursor.set(nextCursor(result.data));
        wanted = Math.max(wanted, untracked(first).data?.length ?? 0);
        pages++;
      });
    },
    lastPageStart: () => lastPageStart,
    retry: () => reloadToken.update((n) => n + 1),
    reload: () => {
      startingOver = false;
      reloadToken.update((n) => n + 1);
    },
  };
}
