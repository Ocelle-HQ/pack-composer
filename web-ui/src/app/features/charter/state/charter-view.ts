import { computed, linkedSignal, resource, signal, untracked, type Signal } from '@angular/core';

import type { Problem } from '../data-access/charter.models';
import type { Result } from '../data-access/result';

/** The five view states every Charter-backed section can be in. */
export type ViewStatus = 'loading' | 'ready' | 'empty' | 'refused' | 'unavailable';

export interface CharterView<T> {
  readonly status: ViewStatus;
  readonly data?: T;
  readonly etag?: string;
  /** Charter's mark of all packs it held for this answer. */
  readonly fingerprint?: string;
  /** Charter's (or the host's) problem, unchanged, when refused or unavailable. */
  readonly problem?: Problem;
  /** Why it is unavailable, and who could not answer. */
  readonly reason?: string;
  readonly source?: 'host' | 'charter' | 'network';
  /** True while the same read is being made again; the data shown is the previous answer. */
  readonly refreshing?: boolean;
}

/** Maps a port result onto a view state. */
export function viewOf<T>(result: Result<T> | undefined, isEmpty?: (data: T) => boolean): CharterView<T> {
  if (!result) return { status: 'loading' };
  switch (result.kind) {
    case 'ok':
      return {
        status: isEmpty?.(result.data) ? 'empty' : 'ready',
        data: result.data,
        etag: result.etag,
        fingerprint: result.fingerprint,
      };
    case 'refused':
      return { status: 'refused', problem: result.problem };
    case 'unavailable':
      return { status: 'unavailable', reason: result.reason, source: result.source, problem: result.problem };
  }
}

/** Whether both could not be read, and a person is told the same of why. */
export function failedAlike(a: CharterView<unknown>, b: CharterView<unknown>): boolean {
  return (a.status === 'refused' || a.status === 'unavailable') && whatIsSaid(a) === whatIsSaid(b);
}

/** What a failure says, to compare two: without the problem's type and address, and with a reason from the host or Charter, because the frame shows those and no reason of the network. */
function whatIsSaid({ status, source, reason, problem }: CharterView<unknown>): string {
  const { type: _type, instance: _instance, ...words } = problem ?? {};
  return JSON.stringify([status, source, source === 'network' ? null : reason, words]);
}

export interface CharterResource<T> {
  readonly view: Signal<CharterView<T>>;
  /** How often `reload()` was called. A view that is neither loading nor refreshing answers the last call. */
  readonly reloads: Signal<number>;
  reload(): void;
}

/**
 * A read from Charter as a signal. The loader is re-run whenever `params`
 * changes; `undefined` params mean "nothing to read yet". The previous answer
 * is not shown while a read for other params loads. Reading the same params
 * again keeps the previous answer, marked as refreshing, until the new one is in.
 *
 * `reload()` always leads to a read that starts after it. While the same read
 * is still under way, the next one waits for it, so Charter is asked one at a
 * time however often it is called; the answer waited for is older than the
 * request, so it is not shown.
 */
export function charterResource<P, T>(options: {
  params: () => P | undefined;
  load: (params: P) => Promise<Result<T>>;
  isEmpty?: (data: T) => boolean;
}): CharterResource<T> {
  const params = computed(options.params);
  const asked = signal(0);
  /** The latest read sent; its answer may be in. */
  let latest: { params: P; answer: Promise<unknown> } | undefined;

  const res = resource({
    // A new object for each request to read, so that Angular drops the answer
    // of the one before. Its own reload() does nothing while a read is under way.
    params: () => {
      const request = { params: params(), asked: asked() };
      return request.params === undefined ? undefined : request;
    },
    loader: async ({ params: request, abortSignal }) => {
      const p = request.params as P;
      if (latest?.params === p) await latest.answer.catch(() => undefined);
      // Overtaken while it waited: a later request reads in its place, or nothing
      // is chosen any more, for which Angular does not abort.
      if (abortSignal.aborted || untracked(params) !== p) return undefined;
      const answer = options.load(p);
      latest = { params: p, answer };
      return answer;
    },
  });

  const current = computed<CharterView<T>>(() => {
    if (res.isLoading()) return { status: 'loading' };
    if (res.status() === 'error') {
      // A port never throws; reaching here is a fault in this interface.
      return { status: 'unavailable', source: 'host', reason: String(res.error()) };
    }
    return viewOf(res.hasValue() ? res.value() : undefined, options.isEmpty);
  });

  const view = linkedSignal<{ params: P | undefined; now: CharterView<T> }, CharterView<T>>({
    source: () => ({ params: params(), now: current() }),
    computation: ({ params: p, now }, previous) => {
      if (now.status !== 'loading' || !previous || previous.source.params !== p) return now;
      // The same read again (after a write, or "Read again"): keep showing the
      // previous answer, marked as refreshing, so the section and its focus stay.
      return previous.value.status === 'loading' ? now : { ...previous.value, refreshing: true };
    },
  });

  return {
    view: view.asReadonly(),
    reloads: asked.asReadonly(),
    reload: () => {
      // Signals are lazy: take in the answer that is there, or it could not be kept.
      untracked(view);
      asked.update((n) => n + 1);
    },
  };
}
