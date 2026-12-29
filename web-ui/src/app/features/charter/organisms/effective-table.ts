import { Component, ElementRef, input, output, viewChildren } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HlmTableImports } from '@spartan-ng/helm/table';

import { HoldFocus, ToneBadge } from '../../../ui';
import type { EffectiveArtifact } from '../data-access/charter.models';
import { toneOf } from './tones';

export type ArtifactIntent = { type: 'select' | 'unselect' | 'exclude' | 'reactivate'; kind: string; artifactId: string };

/**
 * The artefacts of an activation and what Charter says of each: whether it is
 * in force (state), why (reason), the pack it comes from, whether it is
 * required, its policy and its enforcement. Provenance is Charter's.
 *
 * When editable, each row offers to select or unselect, and to exclude or
 * reactivate, by what the stored document lists; whether the write is allowed
 * is Charter's to say.
 */
@Component({
  selector: 'app-effective-table',
  imports: [HlmTableImports, HoldFocus, RouterLink, ToneBadge],
  host: { class: 'block' },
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
                <a
                  [routerLink]="['/activations', activationId(), a.kind, a.artifactId]"
                  class="font-mono text-sm underline-offset-4 hover:underline"
                >{{ a.artifactId }}</a>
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
export class EffectiveTable {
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
  protected readonly actionClass =
    'border-border hover:bg-muted focus-visible:ring-ring ml-1 rounded-md border px-2 py-0.5 text-xs outline-none focus-visible:ring-2 disabled:opacity-50';

  private readonly rows = viewChildren<ElementRef<HTMLElement>>('row');

  /** The first link in a row, by the row's index. */
  linkIn(row: number | null): HTMLElement | undefined {
    return (row === null ? undefined : this.rows()[row])?.nativeElement.querySelector('a') ?? undefined;
  }
}
