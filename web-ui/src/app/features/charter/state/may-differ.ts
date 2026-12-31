import { computed, linkedSignal, type Signal } from '@angular/core';

import type { CharterView } from './charter-view';

/**
 * How a list and what was read beside it compare: `reading` while an answer
 * that decides it is on the way, `unknown` when there is nothing to compare.
 */
export type Comparison = 'same' | 'differ' | 'reading' | 'unknown';

export interface MayDiffer {
  /** Whether the list and what is around it may be of different revisions. */
  readonly mayDiffer: Signal<boolean>;
  /** Whether that is being found out. */
  readonly comparing: Signal<boolean>;
}

export function isReading(view: CharterView<unknown>): boolean {
  return view.status === 'loading' || !!view.refreshing;
}

/**
 * Says whether list and facts may differ, for the pack or activation of an id.
 * They are read apart, so for a moment they differ without a reason to say so.
 * Until both are in, and when one could not be read, it stays as it was.
 */
export function mayDiffer(id: () => string | undefined, comparison: () => Comparison): MayDiffer {
  const now = computed(comparison);
  return {
    mayDiffer: linkedSignal<{ id: string | undefined; now: Comparison }, boolean>({
      source: () => ({ id: id(), now: now() }),
      computation: (source, previous) => {
        if (source.now === 'same' || source.now === 'differ') return source.now === 'differ';
        return !!previous && previous.source.id === source.id && previous.value;
      },
    }).asReadonly(),
    comparing: computed(() => now() === 'reading'),
  };
}
