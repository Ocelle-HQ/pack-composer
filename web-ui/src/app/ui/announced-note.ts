import { LiveAnnouncer } from '@angular/cdk/a11y';
import { Component, effect, inject, input } from '@angular/core';

/** How long the words stay with the announcer, so that nobody finds them in the page later. */
const SAID_MS = 1000;

/**
 * A quiet note that something is going on, also said to screen readers. All
 * notes share one announcer, so the same words shown in several places at the
 * same moment are said once.
 */
@Component({
  selector: 'app-announced-note',
  host: { class: 'text-muted-foreground block text-xs' },
  template: `{{ message() }}`,
})
export class AnnouncedNote {
  readonly message = input.required<string>();

  constructor() {
    const announcer = inject(LiveAnnouncer);
    effect(() => void announcer.announce(this.message(), 'polite', SAID_MS));
  }
}
