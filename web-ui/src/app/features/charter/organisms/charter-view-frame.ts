import { Component, ElementRef, Injector, afterNextRender, inject, input, output, viewChild, type OnChanges } from '@angular/core';
import { HlmButtonImports } from '@spartan-ng/helm/button';

import { AnnouncedNote, EmptyState, ErrorState, LoadingIndicator } from '../../../ui';
import type { CharterView } from '../state/charter-view';
import { focusPart } from './focus-part';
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
    @switch (v.status) {
      @case ('loading') {
        <app-loading-indicator [label]="loadingLabel()" />
      }
      @case ('empty') {
        <app-empty-state [message]="emptyMessage()" />
      }
      @case ('refused') {
        <app-problem-view [problem]="v.problem!" [context]="refusedContext()" />
        <button #again hlmBtn size="sm" variant="outline" type="button" class="mt-2" (click)="retry.emit()">{{ readAgainLabel() }}</button>
      }
      @case ('unavailable') {
        <app-error-state
          #again
          [message]="unavailableMessage(v)"
          retryLabel="Try again"
          (retry)="retry.emit()"
        />
        @if (v.problem?.detail) {
          <p class="text-muted-foreground mt-2 text-center text-xs">{{ v.problem?.detail }}</p>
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
  readonly retry = output<void>();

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

  private readonly again = viewChild<string, ElementRef<HTMLElement>>('again', { read: ElementRef });

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly injector = inject(Injector);

  /**
   * Looks where the focus is before the new view is drawn. Not an effect: by
   * the time that runs, the page has removed what it shows only with an answer.
   */
  ngOnChanges(): void {
    const { activeElement, body } = this.host.ownerDocument;
    // Content stays while the section is ready, and looks after its own focus.
    const goes = this.view().status === 'ready' ? this.again()?.nativeElement : this.host;
    if (!goes?.contains(activeElement)) return;
    afterNextRender(
      () => {
        // Still where it was, or on what somebody else chose.
        if (this.host.ownerDocument.activeElement !== body) return;
        const next = this.again()?.nativeElement;
        if (next) (next.querySelector('button') ?? next).focus({ preventScroll: true });
        else focusPart(this.host, "Charter's answer");
      },
      { injector: this.injector },
    );
  }
}
