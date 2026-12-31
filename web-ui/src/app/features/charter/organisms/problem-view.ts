import { Component, computed, input } from '@angular/core';

import type { Problem } from '../data-access/charter.models';

/**
 * A refusal, rendered from Charter's problem as it came: title, status, code,
 * detail, and the violations, packs and requiring packs it names. The problem's
 * words are Charter's. The page's own are the context label, the headings, the
 * sentence on how long Charter asked to wait, and the note that the host
 * answered.
 */
@Component({
  selector: 'app-problem-view',
  host: { class: 'block', role: 'alert' },
  template: `
    @let p = problem();
    <div class="border-destructive/40 bg-destructive/5 flex flex-col gap-3 rounded-md border p-4 wrap-anywhere">
      <div class="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <h2 class="text-destructive text-sm font-semibold">{{ heading() }}</h2>
        <span class="text-muted-foreground font-mono text-xs">{{ p.status }}{{ p.code ? ' ' + p.code : '' }}</span>
        @if (p.retryable !== undefined) {
          <span class="text-muted-foreground text-xs">{{ p.retryable ? 'may be retried' : 'not retryable' }}</span>
        }
      </div>
      @if (p.detail) {
        <p class="text-sm">{{ p.detail }}</p>
      }
      @if (wait(); as w) {
        <p class="text-sm">{{ w }}</p>
      }
      @if (p.violations?.length) {
        <div>
          <h3 class="mb-1 text-xs font-medium uppercase tracking-wide">Violations</h3>
          <!-- The roles say what the elements are, because a browser may forget it once they are drawn as blocks. -->
          <table role="table" class="w-full text-left text-xs">
            <thead role="rowgroup">
              <tr role="row" class="text-muted-foreground">
                <th role="columnheader" scope="col" class="py-1 pr-3 font-medium">Pointer</th>
                <th role="columnheader" scope="col" class="py-1 pr-3 font-medium">Code</th>
                <th role="columnheader" scope="col" class="py-1 font-medium">Detail</th>
              </tr>
            </thead>
            <tbody role="rowgroup">
              @for (v of p.violations; track $index) {
                <tr role="row" class="border-border border-t align-top">
                  <td role="cell" class="py-1 pr-3 font-mono">{{ v.pointer || '(whole body)' }}</td>
                  <td role="cell" class="py-1 pr-3 font-mono">{{ v.code }}</td>
                  <td role="cell" class="py-1">{{ v.detail }}</td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      }
      @if (p.packs?.length) {
        <div>
          <h3 class="mb-1 text-xs font-medium uppercase tracking-wide">Packs named</h3>
          <ul class="flex flex-wrap gap-1.5" role="list">
            @for (pack of p.packs; track pack.descriptorPackId) {
              <li class="bg-muted rounded px-1.5 py-0.5 font-mono text-xs">{{ pack.packId }}</li>
            }
          </ul>
        </div>
      }
      @if (p.requiredBy?.length) {
        <div>
          <h3 class="mb-1 text-xs font-medium uppercase tracking-wide">Required or locked by</h3>
          <ul class="flex flex-wrap gap-1.5" role="list">
            @for (pack of p.requiredBy; track $index) {
              <li class="bg-muted rounded px-1.5 py-0.5 font-mono text-xs">{{ pack.packId }}</li>
            }
          </ul>
        </div>
      }
      @if (fromHost()) {
        <p class="text-muted-foreground text-xs">Answered by the local host, not by Charter.</p>
      }
    </div>
  `,
  // Three columns of long codes need room. On a narrower page each violation is a block: pointer, code and detail
  // below each other, each under its name. Screen readers take the names from the header row, which is out of sight.
  // The width is that of the nearest container, which is the page: the shell declares it. Without one, nothing changes.
  styles: `
    table {
      overflow-wrap: break-word;
    }
    @container (width < 56rem) {
      table,
      tbody,
      tr,
      td {
        display: block;
        overflow-wrap: anywhere;
      }
      thead {
        position: absolute;
        width: 1px;
        height: 1px;
        overflow: hidden;
        clip-path: inset(50%);
      }
      td::before {
        display: block;
        color: var(--muted-foreground);
        font-family: var(--font-sans);
      }
      td:nth-child(1)::before {
        content: 'Pointer' / '';
      }
      td:nth-child(2)::before {
        content: 'Code' / '';
      }
      td:nth-child(3)::before {
        content: 'Detail' / '';
      }
    }
  `,
})
export class ProblemView {
  readonly problem = input.required<Problem>();
  /** A label for what was refused, for example "Charter refused this read". */
  readonly context = input<string | null>(null);
  /** How long Charter asked to wait: whole seconds or an HTTP date, as sent. */
  readonly retryAfter = input<string>();

  protected readonly heading = computed(() => {
    const ctx = this.context();
    return ctx ? `${ctx}: ${this.problem().title}` : this.problem().title;
  });
  protected readonly wait = computed(() => {
    const after = this.retryAfter();
    if (!after) return null;
    if (!/^\d+$/.test(after)) return `Charter asked to wait until ${after}.`;
    return `Charter asked to wait ${after} ${after === '1' ? 'second' : 'seconds'} before trying again.`;
  });
  protected readonly fromHost = computed(() => (this.problem().code ?? '').startsWith('host_'));
}
