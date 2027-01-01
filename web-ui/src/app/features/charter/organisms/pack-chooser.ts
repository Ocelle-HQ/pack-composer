import { Component, computed, input, linkedSignal, output } from '@angular/core';
import { HlmButtonImports } from '@spartan-ng/helm/button';

import { HoldFocus, ToneBadge } from '../../../ui';
import type { OfferingPack } from '../data-access/charter.models';

interface Choice {
  /** Whether each stored pack, and each other pack the person touched, is chosen. */
  ticks: ReadonlyMap<string, boolean>;
  /** Whether the stored packs changed under a choice that was not saved. */
  restarted: boolean;
}

/** Whether these packs are chosen and no other, in whatever order. */
function choosesJust({ ticks }: Choice, packIds: string[]): boolean {
  const chosen = [...ticks.values()].filter((ticked) => ticked).length;
  return chosen === packIds.length && packIds.every((id) => ticks.get(id));
}

/**
 * Choose the packs an activation builds on, from the offering, in the order
 * Charter lists them. Choosing a pack brings what it depends on into the
 * closure; Charter, not this list, works that out.
 *
 * What is ticked is what is submitted: a stored pack that the offering does
 * not list has a box too, marked as such, and so has a pack the person touched
 * before it left the offering.
 */
@Component({
  selector: 'app-pack-chooser',
  imports: [HlmButtonImports, HoldFocus, ToneBadge],
  host: { class: 'block' },
  template: `
    <fieldset class="flex flex-col gap-1" [disabled]="disabled()">
      <legend class="mb-2 text-sm font-medium">{{ legend() }}</legend>
      @for (box of boxes(); track box.packId) {
        <label class="hover:bg-muted flex flex-wrap items-center gap-x-2 rounded wrap-anywhere px-1 py-0.5 text-sm">
          <input type="checkbox" [checked]="chosen(box.packId)" (change)="toggle(box.packId)" />
          <span class="max-w-[calc(100%-1.5rem)] font-mono">{{ box.packId }}</span>
          @if (box.offered; as p) {
            <span class="text-muted-foreground font-mono text-xs">{{ p.version }}</span>
            @if (p.level) {
              <span class="text-muted-foreground text-xs">{{ p.level }}</span>
            }
          } @else {
            <app-tone-badge label="not in the offering" tone="caution" />
          }
        </label>
      }
    </fieldset>
    <div class="mt-3 flex flex-wrap items-center gap-2">
      <button hlmBtn size="sm" class="h-auto min-h-7 max-w-full py-0.5 text-center whitespace-normal" type="button" [appHoldFocus]="disabled() || !changed()" (pressed)="choose.emit(ordered())">{{ submitLabel() }}</button>
      @if (changed()) {
        <span class="text-muted-foreground text-xs">{{ ordered().length }} pack(s) chosen</span>
      }
      <!-- Always there: a status that comes together with its words is often not announced. -->
      <span class="text-xs" role="status">{{ choice().restarted ? 'The stored packs changed, so your choice starts again from them.' : '' }}</span>
    </div>
  `,
})
export class PackChooser {
  readonly packs = input.required<OfferingPack[]>();
  readonly initial = input<string[]>([]);
  readonly legend = input('Packs');
  readonly submitLabel = input('Save');
  readonly disabled = input(false);
  /** Whether an unchanged choice may be submitted (for a create). */
  readonly allowUnchanged = input(false);
  /** The packs chosen, in order. Not named `submit`: a native submit event would reach that binding too. */
  readonly choose = output<string[]>();

  /**
   * Starts from the stored packs, and starts again from them when they change.
   * That it did so is said until the next tick, or until there are no stored
   * packs: then another activation is being read.
   */
  protected readonly choice = linkedSignal<string[], Choice>({
    source: this.initial,
    computation: (stored, previous) => ({
      ticks: new Map(stored.map((id) => [id, true])),
      restarted:
        !!previous &&
        stored.length > 0 &&
        (previous.value.restarted || !choosesJust(previous.value, previous.source)) &&
        !choosesJust(previous.value, stored),
    }),
  });
  /** The offering in Charter's order, then the packs of the choice it does not list. */
  protected readonly boxes = computed(() => {
    const packs = this.packs();
    const listed = new Set(packs.map((p) => p.packId));
    const unlisted = [...this.choice().ticks.keys()].filter((id) => !listed.has(id));
    return [...packs.map((p) => ({ packId: p.packId, offered: p })), ...unlisted.map((packId) => ({ packId, offered: null }))];
  });
  /** The chosen packs: those already in the document first, in its order, then the others in the order of the boxes. */
  protected readonly ordered = computed(() => {
    const kept = this.initial().filter((id) => this.chosen(id));
    const added = this.boxes().map((b) => b.packId).filter((id) => this.chosen(id) && !kept.includes(id));
    return [...kept, ...added];
  });
  protected readonly changed = computed(() => {
    if (this.allowUnchanged()) return this.ordered().length > 0;
    const a = this.ordered();
    const b = this.initial();
    return a.length !== b.length || a.some((id, i) => id !== b[i]);
  });

  protected chosen(packId: string): boolean {
    return this.choice().ticks.get(packId) ?? false;
  }

  protected toggle(packId: string): void {
    this.choice.update(({ ticks }) => ({ ticks: new Map(ticks).set(packId, !ticks.get(packId)), restarted: false }));
  }
}
