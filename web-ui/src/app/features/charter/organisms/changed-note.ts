import { Component, ElementRef, Injector, computed, effect, inject, input, linkedSignal, output } from '@angular/core';
import { HlmButtonImports } from '@spartan-ng/helm/button';

import { AnnouncedNote } from '../../../ui';
import { focusPart, handFocusOn } from './focus-part';

/**
 * Says that a list and the rest of its page may not match, and offers to read
 * all of it again. Nothing is read without a press. When the button goes while
 * it has the focus, the focus goes to the list.
 */
@Component({
  selector: 'app-changed-note',
  imports: [AnnouncedNote, HlmButtonImports],
  host: { class: 'block empty:hidden' },
  template: `
    @if (show()) {
      <div class="flex flex-wrap items-center justify-between gap-2 rounded-md border border-caution-border bg-caution-surface p-3">
        <div class="grid text-sm *:col-start-1 *:row-start-1">
          <!-- While a press is answered the sentence gives way, so it is said again if it still holds. Its room stays, so that the button keeps its place in the note. -->
          @if (pressed()) {
            <p class="invisible" aria-hidden="true">{{ message() }}</p>
            <app-announced-note class="text-foreground! text-sm!" message="Reading Charter again…" />
          } @else {
            <app-announced-note class="text-foreground! text-sm!" [message]="message()" />
          }
        </div>
        <!-- Not disabled while the page is read, because it would lose the focus. A press does nothing then. -->
        <button hlmBtn size="sm" type="button" class="aria-disabled:opacity-60" [attr.aria-disabled]="pressed() ? 'true' : null" (click)="press()">Read again</button>
      </div>
    }
  `,
})
export class ChangedNote {
  readonly show = input.required<boolean>();
  /** Whether it is being found out if the note still holds. */
  readonly comparing = input.required<boolean>();
  /** What may have changed, as the start of a sentence. */
  readonly what = input.required<string>();
  /** The list, and its name for screen readers. */
  readonly list = input.required<() => HTMLElement>();
  readonly listName = input.required<string>();
  readonly again = output<void>();

  protected readonly message = computed(
    () => `${this.what()} may have changed while the page was open. The list of artefacts and the rest of the page may not match. Read again to bring them together.`,
  );
  /** Whether what is being read was asked for here. */
  protected readonly pressed = linkedSignal<boolean, boolean>({
    source: this.comparing,
    // The press comes before the page knows that something is read.
    computation: (comparing, previous) => comparing && !!previous?.value,
  });

  constructor() {
    const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const injector = inject(Injector);
    // This runs before the change is drawn, while the button is still there.
    effect(() => {
      if (!this.show()) handFocusOn(host, injector, 'mixedReadWrite', () => focusPart(this.list()(), this.listName()));
    });
  }

  protected press(): void {
    if (this.pressed()) return;
    this.again.emit();
    this.pressed.set(true);
  }
}
