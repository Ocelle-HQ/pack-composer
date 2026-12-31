import { Component, ElementRef, Injector, afterNextRender, inject, input, output, viewChildren, type OnChanges } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HlmTableImports } from '@spartan-ng/helm/table';

import { HoldFocus, ToneBadge, ignoreHeldEnter } from '../../../ui';
import type { EffectiveArtifact } from '../data-access/charter.models';
import { toneOf } from './tones';

export type ArtifactIntent = { type: 'select' | 'unselect' | 'exclude' | 'reactivate'; kind: string; artifactId: string };

/**
 * The artefacts of an activation and what Charter says of each: whether it is
 * in force (state), why (reason), the pack it comes from, whether it is
 * required, its policy and its enforcement. Provenance is Charter's.
 *
 * An artefact's name is a link, underlined at rest, only when Charter's answer
 * for it carries the link to read it under the activation; otherwise it is
 * plain text.
 *
 * When editable, each row offers to select or unselect, and to exclude or
 * reactivate, by what the stored document lists; whether the write is allowed
 * is Charter's to say.
 */
@Component({
  selector: 'app-effective-table',
  imports: [HlmTableImports, HoldFocus, RouterLink, ToneBadge],
  host: { class: 'block', '(keydown)': 'ignoreHeldEnter($event)' },
  template: `
    <div hlmTableContainer>
      <table hlmTable>
        <caption class="sr-only">Effective artefacts of activation {{ activationId() }}</caption>
        <thead hlmTHead>
          <tr hlmTr>
            <th hlmTh scope="col">Kind</th>
            <th hlmTh scope="col">Artefact</th>
            <th hlmTh scope="col">Pack</th>
            <th hlmTh scope="col">State</th>
            <th hlmTh scope="col">Reason</th>
            <th hlmTh scope="col">Required</th>
            <th hlmTh scope="col">Policy</th>
            <th hlmTh scope="col">Enforcement</th>
            @if (editable()) {
              <th hlmTh scope="col"><span class="sr-only">Actions</span></th>
            }
          </tr>
        </thead>
        <tbody hlmTBody>
          @for (a of items(); track a.kind + '/' + a.artifactId) {
            <tr #row hlmTr>
              <td hlmTd class="font-mono text-xs">{{ a.kind }}</td>
              <td hlmTd>
                @if (a._links?.['effective-artifact']) {
                  <a
                    [routerLink]="['/activations', activationId(), a.kind, a.artifactId]"
                    class="font-mono text-sm underline underline-offset-4"
                  >{{ a.artifactId }}</a>
                } @else {
                  <span class="font-mono text-sm">{{ a.artifactId }}</span>
                }
              </td>
              <td hlmTd>
                <a [routerLink]="['/packs', a.packId]" class="font-mono text-xs underline-offset-4 hover:underline">{{ a.packId }}</a>
              </td>
              <td hlmTd><app-tone-badge [label]="a.state" [tone]="tone(a.state)" /></td>
              <td hlmTd class="font-mono text-xs">{{ a.reason ?? '' }}</td>
              <td hlmTd class="text-xs">{{ a.required ? 'required' : '' }}</td>
              <td hlmTd class="font-mono text-xs">{{ a.policy ?? '' }}</td>
              <td hlmTd class="font-mono text-xs">{{ a.enforcement ?? '' }}</td>
              @if (editable()) {
                @let key = a.kind + '/' + a.artifactId;
                <td hlmTd class="whitespace-nowrap text-right">
                  <!-- One button for both ways, so that it stays, and the focus on it, when the answer turns it round. -->
                  @let choice = selected().has(key) ? 'unselect' : 'select';
                  <button type="button" [appHoldFocus]="disabled()" [class]="actionClass" [attr.aria-label]="labels[choice] + ' ' + a.kind + ' ' + a.artifactId" (pressed)="intent.emit({ type: choice, kind: a.kind, artifactId: a.artifactId })">{{ labels[choice] }}</button>
                  @let exclusion = excluded().has(key) ? 'reactivate' : 'exclude';
                  <button type="button" [appHoldFocus]="disabled()" [class]="actionClass" [attr.aria-label]="labels[exclusion] + ' ' + a.kind + ' ' + a.artifactId" (pressed)="intent.emit({ type: exclusion, kind: a.kind, artifactId: a.artifactId })">{{ labels[exclusion] }}</button>
                </td>
              }
            </tr>
          }
        </tbody>
      </table>
    </div>
  `,
})
export class EffectiveTable implements OnChanges {
  readonly activationId = input.required<string>();
  readonly items = input.required<EffectiveArtifact[]>();
  readonly editable = input(false);
  readonly disabled = input(false);
  /** `kind/id` of what the stored document selects. */
  readonly selected = input<ReadonlySet<string>>(new Set());
  /** `kind/id` of what the stored document excludes. */
  readonly excluded = input<ReadonlySet<string>>(new Set());
  readonly intent = output<ArtifactIntent>();
  protected tone = toneOf;
  protected readonly labels = { select: 'Select', unselect: 'Unselect', exclude: 'Exclude', reactivate: 'Reactivate' } as const;
  protected readonly ignoreHeldEnter = ignoreHeldEnter;
  protected readonly actionClass =
    'border-border hover:bg-muted focus-visible:ring-ring ml-1 rounded-md border px-2 py-0.5 text-xs outline-none focus-visible:ring-2';

  private readonly rows = viewChildren<ElementRef<HTMLElement>>('row');

  /** The first link in a row, by the row's index. */
  linkIn(row: number | null): HTMLElement | undefined {
    return (row === null ? undefined : this.rows()[row])?.nativeElement.querySelector('a') ?? undefined;
  }

  private readonly injector = inject(Injector);

  /**
   * Keeps the focus in the list when an answer takes away the row or the button
   * that has it: it goes to the row that is there now. To its link, not to its
   * button, so that pressing again changes no other artefact unseen.
   */
  ngOnChanges(): void {
    const at = this.rows().findIndex((r) => r.nativeElement.contains(r.nativeElement.ownerDocument.activeElement));
    if (at < 0) return;
    const row = this.rows()[at].nativeElement;
    const { activeElement: pressed, body } = row.ownerDocument;
    const lost = () => row.ownerDocument.activeElement === body;
    afterNextRender(
      {
        // Before the section looks, which takes the focus only when nothing here did.
        write: () => {
          // A row that only moved still has its button. The move took the focus
          // from it, so it can be disabled by now, and would not take it back.
          if (lost() && pressed?.isConnected) {
            if (pressed instanceof HTMLButtonElement) pressed.disabled = false;
            (pressed as HTMLElement).focus();
          }
          if (!lost()) return;
          const rows = this.rows();
          const now = rows.findIndex((r) => r.nativeElement === row);
          // Scrolls: the buttons stand at the far end of a row that can be wider than the screen.
          this.linkIn(now < 0 ? Math.min(at, rows.length - 1) : now)?.focus();
        },
      },
      { injector: this.injector },
    );
  }
}
