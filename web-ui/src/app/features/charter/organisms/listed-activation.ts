import { Component, input } from '@angular/core';

import type { ListedActivation } from '../state/activation.state';

/**
 * What Charter's list says of an activation that Charter refused to read: the
 * revision it can be deleted at, or why there is none.
 */
@Component({
  selector: 'app-listed-activation',
  host: { class: 'block text-sm' },
  template: `
    @let a = listed();
    @if (!a.held) {
      <p>Charter's list does not hold it, so there is nothing to delete here.</p>
    } @else if (a.revision === null) {
      <p>
        Charter's list names it, but gives no revision for it. This page deletes only at a revision it has shown, so it cannot delete this
        activation. It stays stored as it is.
      </p>
    } @else {
      <p>Charter's list still holds it. It can be deleted at the revision the list gives; nothing else about it can be changed here.</p>
      <dl class="text-muted-foreground mt-2 grid grid-cols-[max-content_1fr] gap-x-4 text-xs">
        <dt>Revision in Charter's list</dt><dd class="font-mono break-all">{{ a.revision }}</dd>
      </dl>
    }
  `,
})
export class ListedActivationView {
  readonly listed = input.required<ListedActivation>();
}
