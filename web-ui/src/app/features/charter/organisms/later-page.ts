import { Component, ElementRef, Injector, afterNextRender, effect, inject, input, output } from '@angular/core';
import { HlmButtonImports } from '@spartan-ng/helm/button';

import { LoadingIndicator } from '../../../ui';
import type { CharterView } from '../state/charter-view';
import { CharterViewFrame } from './charter-view-frame';
import { focusPart } from './focus-part';

/**
 * What stands below a list that Charter answers page by page: the one button
 * that asks for the next page, and why that page could not be read. The button
 * stays while the page is read. When rows come, focus on it goes to the first
 * of them.
 */
@Component({
  selector: 'app-later-page',
  imports: [CharterViewFrame, HlmButtonImports, LoadingIndicator],
  host: { class: 'mt-2 block' },
  template: `
    @let v = view();
    @if (v && v.status !== 'loading') {
      <!-- That page was never read, so the button of a refusal does not say "again". -->
      <app-charter-view-frame [view]="v" readAgainLabel="Load more" (retry)="more.emit()" />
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
  /** The view of the page asked for last: null when there is nothing to say of it. */
  readonly view = input.required<CharterView<unknown> | null>();
  readonly hasMore = input.required<boolean>();
  /** The first row that the latest page brought, if it brought one. */
  readonly firstNew = input.required<() => HTMLElement | undefined>();
  readonly more = output<void>();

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
