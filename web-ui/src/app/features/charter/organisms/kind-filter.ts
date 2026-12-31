import {
  Component,
  ElementRef,
  Injector,
  afterNextRender,
  computed,
  effect,
  inject,
  input,
  linkedSignal,
  model,
  output,
  untracked,
  viewChild,
} from '@angular/core';
import { HlmButtonImports } from '@spartan-ng/helm/button';

import { LoadingIndicator } from '../../../ui';
import type { CharterView } from '../state/charter-view';
import { ProblemView } from './problem-view';

/**
 * The filters of a list: the kind first, then those the page puts beside it.
 * While the kinds are read it says so, and when they could not be read it says
 * why and offers to ask again. The list needs no kinds, so the filter stays
 * usable and offers every kind.
 */
@Component({
  selector: 'app-kind-filter',
  imports: [HlmButtonImports, LoadingIndicator, ProblemView],
  host: { class: 'flex flex-col gap-3' },
  template: `
    @let v = view();
    <div class="flex flex-wrap gap-4">
      <label class="flex min-w-0 items-center gap-2 text-sm">
        <span>Kind</span>
        <select #select class="min-w-0 border-input bg-background rounded-md border px-2 py-1 text-sm" [value]="kind()" (change)="kind.set(select.value)">
          <option value="">every kind</option>
          @for (k of names(); track k) {
            <option [value]="k" [selected]="k === kind()">{{ k }}</option>
          }
        </select>
      </label>
      <ng-content />
      @if (v.status === 'loading') {
        <app-loading-indicator label="Reading the kinds" />
      }
    </div>
    @if (unread()) {
      @if (v.status === 'refused') {
        <app-problem-view [problem]="v.problem!" context="Charter refused to list the kinds" />
      } @else {
        <p class="text-destructive text-sm" role="alert">The kinds to filter by could not be read. {{ v.reason }}</p>
      }
      <div class="flex flex-wrap items-center gap-3">
        <button #again hlmBtn variant="outline" size="sm" type="button" (click)="retry.emit()">Try again</button>
        <p class="text-muted-foreground text-xs" role="status">
          @if (v.refreshing) {
            Reading the kinds again…
          } @else if (unreadBefore()) {
            The kinds still could not be read.
          }
        </p>
      </div>
    }
  `,
})
export class KindFilter {
  readonly view = input.required<CharterView<unknown>>();
  /** The kinds to offer, by Charter's names. */
  readonly names = input.required<readonly string[]>();
  /** The chosen kind; empty for every kind. */
  readonly kind = model('');
  readonly retry = output<void>();

  protected readonly unread = computed(() => isUnread(this.view()));
  /** Whether the kinds could not be read before this view either. */
  protected readonly unreadBefore = linkedSignal<CharterView<unknown>, boolean>({
    source: this.view,
    computation: (_, previous) => previous !== undefined && isUnread(previous.source),
  });

  private readonly select = viewChild.required<ElementRef<HTMLSelectElement>>('select');
  private readonly button = viewChild<string, ElementRef<HTMLButtonElement>>('again', { read: ElementRef });

  constructor() {
    const injector = inject(Injector);
    // Once the kinds are answered the button goes, and the focus with it if the button has it. This runs before the
    // button goes. The person may have scrolled on, so the page stays where it is.
    effect(() => {
      if (this.unread()) return;
      const button = untracked(this.button)?.nativeElement;
      if (!button || button !== button.ownerDocument.activeElement) return;
      afterNextRender(() => this.select().nativeElement.focus({ preventScroll: true }), { injector });
    });
  }
}

function isUnread(view: CharterView<unknown>): boolean {
  return view.status === 'refused' || view.status === 'unavailable';
}
