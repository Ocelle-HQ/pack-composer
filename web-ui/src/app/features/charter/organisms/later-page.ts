import { Component, ElementRef, Injector, afterNextRender, computed, effect, inject, input, output } from '@angular/core';
import { HlmButtonImports } from '@spartan-ng/helm/button';

import { AnnouncedNote, LoadingIndicator } from '../../../ui';
import type { CharterView } from '../state/charter-view';
import { CharterViewFrame } from './charter-view-frame';
import { focusPart } from './focus-part';

/**
 * What stands below a list that Charter answers page by page: the one button
 * that asks for the next page, and why that page added nothing. The button
 * stays while the page is read. When rows come, focus on it goes to the first
 * of them.
 */
@Component({
  selector: 'app-later-page',
  imports: [AnnouncedNote, CharterViewFrame, HlmButtonImports, LoadingIndicator],
  host: { class: 'mt-2 block' },
  template: `
    @let v = view();
    @if (v && v.status !== 'loading') {
      @if (startsOver() && !v.refreshing) {
        <!-- While the list is read, the note that says so takes this place. So this is said again when it comes back. -->
        <app-announced-note class="mb-1" [message]="stopped()" />
      }
      <!-- That page was never read, so the button of a refusal does not say "again", unless it is the list it reads. -->
      <app-charter-view-frame [view]="v" [readAgainLabel]="startsOver() ? 'Read the list again' : 'Load more'" (retry)="more.emit()">
        @if (v.status === 'ready') {
          <!-- Nothing was refused, so the frame brings no button. -->
          <button hlmBtn variant="outline" size="sm" type="button" (click)="more.emit()">Read the list again</button>
        }
      </app-charter-view-frame>
    } @else if (v || hasMore()) {
      <div class="flex items-center gap-3">
        <button hlmBtn variant="outline" size="sm" type="button" (click)="more.emit()">Load more</button>
        @if (v) {
          <app-loading-indicator />
        }
      </div>
    }
  `,
})
export class LaterPage {
  /** The view of the page asked for last: null when there is nothing to say of it, ready when its rows do not belong to the list. */
  readonly view = input.required<CharterView<unknown> | null>();
  readonly hasMore = input.required<boolean>();
  /** Whether the list cannot go on from where it stopped, so that asking for more reads it anew. */
  readonly startsOver = input.required<boolean>();
  /** What may be the reason when Charter does not go on, as a sentence. */
  readonly possibleReason = input('');
  /** The first row that the latest page brought, if it brought one. */
  readonly firstNew = input.required<() => HTMLElement | undefined>();
  readonly more = output<void>();

  protected readonly stopped = computed(() =>
    this.view()?.status === 'ready'
      ? 'The pack may have changed meanwhile, so no more rows were added.'
      : `Charter does not continue this list from here. ${this.possibleReason()}`.trim(),
  );

  constructor() {
    const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const injector = inject(Injector);
    // This runs before the change is drawn, while the button pressed is still there.
    effect(() => {
      const answered = this.view() === null;
      this.hasMore();
      const { activeElement: pressed, body } = host.ownerDocument;
      if (!host.contains(pressed)) return;
      afterNextRender(
        () => {
          const { activeElement } = host.ownerDocument;
          // Somebody chose another place meanwhile.
          if (activeElement !== body && activeElement !== pressed) return;
          const target = (answered && this.firstNew()()) || host.querySelector('button');
          if (target) target.focus({ preventScroll: true });
          else focusPart(host, 'After the list');
        },
        { injector },
      );
    });
  }
}
