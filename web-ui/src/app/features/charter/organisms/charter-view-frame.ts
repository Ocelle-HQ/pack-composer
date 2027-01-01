import { Component, ElementRef, Injector, inject, input, output, signal, viewChild, type OnChanges, type SimpleChanges } from '@angular/core';
import { HlmButtonImports } from '@spartan-ng/helm/button';

import { AnnouncedNote, EmptyState, ErrorState, LoadingIndicator } from '../../../ui';
import type { CharterView } from '../state/charter-view';
import { focusPart, handFocusOn } from './focus-part';
import { ProblemView } from './problem-view';

/**
 * The four states of a Charter-backed section that are not its content:
 * loading, empty, refused (Charter's problem, rendered) and unavailable
 * (Charter or the host could not answer, which is not the same as empty).
 * Projects its content only when ready. While the same thing is read again,
 * it says so above whatever it shows. Focus on something that an answer takes
 * away, such as the button that asks again, is not lost.
 */
@Component({
  selector: 'app-charter-view-frame',
  imports: [AnnouncedNote, EmptyState, ErrorState, HlmButtonImports, LoadingIndicator, ProblemView],
  host: { class: 'block' },
  template: `
    @let v = view();
    <!-- Beside the states, not in one: every previous answer can be read again, and what shows it stays in place. -->
    @if (v.refreshing) {
      <app-announced-note class="mb-1" message="Reading Charter again…" />
    }
    <!-- A reading that fails as before leaves the alert as it was, so nothing would be said. Only said: the words stand below. -->
    @if (failedAsBefore(); as words) {
      <app-announced-note class="sr-only" aria-hidden="true" [message]="words" />
    }
    @switch (v.status) {
      @case ('loading') {
        <app-loading-indicator [label]="loadingLabel()" />
      }
      @case ('empty') {
        <app-empty-state [message]="emptyMessage()" />
      }
      @case ('refused') {
        <app-problem-view [problem]="v.problem!" [context]="refusedContext()" />
        <button #again hlmBtn size="sm" variant="outline" type="button" class="mt-2 aria-disabled:opacity-60" [attr.aria-disabled]="oneAtATime() && v.refreshing ? 'true' : null" (click)="retry.emit()">{{ readAgainLabel() }}</button>
      }
      @case ('unavailable') {
        <app-error-state
          #again
          [message]="unavailableMessage(v)"
          [retryLabel]="retryLabel()"
          [unavailable]="oneAtATime() && !!v.refreshing"
          (retry)="retry.emit()"
        />
        @if (unavailableDetail(v); as detail) {
          <p class="text-muted-foreground mt-2 text-center text-xs">{{ detail }}</p>
        }
      }
      @default {
        <ng-content />
      }
    }
  `,
})
export class CharterViewFrame implements OnChanges {
  readonly view = input.required<CharterView<unknown>>();
  /** What the button of a refused section says. */
  readonly readAgainLabel = input('Read it again');
  readonly loadingLabel = input('Loading');
  readonly emptyMessage = input('Charter answered, and there is nothing here.');
  readonly refusedContext = input<string | null>(null);
  readonly retryLabel = input('Try again');
  /** Whether a press is ignored while the answer to the last one is on the way. Its button says so then. */
  readonly oneAtATime = input(false);
  readonly retry = output<void>();

  /** The problem's detail, else Charter's reason; nothing that the message already says. */
  protected unavailableDetail(v: CharterView<unknown>): string | undefined {
    const detail = v.problem?.detail ?? (v.source === 'charter' ? v.reason : undefined);
    return detail === this.unavailableMessage(v) ? undefined : detail;
  }

  protected unavailableMessage(v: CharterView<unknown>): string {
    switch (v.source) {
      case 'charter':
        return 'Charter is unavailable. This is not an empty answer: nothing could be read.';
      case 'network':
        return 'The local host did not answer. Is it still running?';
      default:
        return v.reason ?? 'The local host could not answer.';
    }
  }

  protected readonly failedAsBefore = signal('');

  private readonly again = viewChild<string, ElementRef<HTMLElement>>('again', { read: ElementRef });

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly injector = inject(Injector);

  /**
   * Looks where the focus is before the new view is drawn. Not an effect: by
   * the time that runs, the page has removed what it shows only with an answer.
   */
  ngOnChanges({ view }: SimpleChanges): void {
    if (view) this.failedAsBefore.set(this.sameFailure(view.previousValue, this.view()));
    // The last phase: what stands in the section may know a better place, such as the first new row of a list.
    handFocusOn(this.host, this.injector, 'read', (_, lost) => {
      if (!lost) return;
      const next = this.again()?.nativeElement;
      if (next) (next.querySelector('button') ?? next).focus({ preventScroll: true });
      else focusPart(this.host, this.sectionName() || 'Answer');
    });
  }

  /** The heading or tab that names the section this stands in, if one does. */
  private sectionName(): string | undefined {
    const id = this.host.closest('[aria-labelledby]')?.getAttribute('aria-labelledby');
    return id ? this.host.ownerDocument.getElementById(id)?.textContent?.trim() : undefined;
  }

  /** What to say when a reading ends in the failure that was shown while it went on; empty otherwise, and in a hidden tab. */
  private sameFailure(before: CharterView<unknown> | undefined, now: CharterView<unknown>): string {
    if (!before?.refreshing || now.refreshing || before.status !== now.status || this.host.closest('[hidden]')) return '';
    const words = this.failureWords(now);
    // A refusal that changed below its heading is drawn anew, and its alert says it.
    if (now.status === 'refused' && refusalSaid(now) !== refusalSaid(before)) return '';
    return words === this.failureWords(before) ? words : '';
  }

  /** The heading of a failure, as shown; empty for a view that is none. */
  private failureWords(v: CharterView<unknown>): string {
    if (v.status === 'unavailable') return this.unavailableMessage(v);
    if (v.status !== 'refused') return '';
    const context = this.refusedContext();
    return context ? `${context}: ${v.problem!.title}` : v.problem!.title;
  }
}

/** What a refusal shows, without the problem's type and address. */
function refusalSaid(v: CharterView<unknown>): string {
  const { type: _type, instance: _instance, ...words } = v.problem ?? {};
  return JSON.stringify(words);
}
