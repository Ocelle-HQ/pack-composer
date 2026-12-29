import { Component, ElementRef, computed, input, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';

import type { PackLinks } from './pack-names';

/** The chosen pack in words: what it depends on and what needs it, with the ranges Charter gives. */
@Component({
  selector: 'app-pack-panel',
  imports: [RouterLink],
  host: { class: 'border-border block rounded-md border p-4 text-sm' },
  styles: `
    section {
      display: grid;
      gap: 1rem;
    }
    @media (min-width: 40rem) {
      section {
        grid-template-columns: 14rem 1fr 1fr;
      }
    }
    .unknown {
      display: block;
    }
    ul {
      display: flex;
      flex-wrap: wrap;
      column-gap: 1.25rem;
    }
    /* As wide as a finger needs, also for a name of two letters. */
    li a {
      min-width: 1.5rem;
    }
    /* A range such as >=4.0 is read sign by sign. */
    .range {
      font-variant-ligatures: none;
    }
  `,
  template: `
    <section aria-labelledby="chosen-pack" [class.unknown]="!links()">
      <!-- A new element for each pack, so that a screen reader says it again. -->
      @for (named of [{ id: packId() }]; track named.id) {
        <div class="min-w-0">
          <h2
            #heading
            id="chosen-pack"
            tabindex="-1"
            class="font-semibold outline-none [overflow-wrap:anywhere]"
          >
            @if (links()) {
              <span class="font-mono">{{ named.id }}</span>
            } @else {
              The offering does not hold <span class="font-mono">{{ named.id }}</span
              >.
            }
          </h2>
          @if (links(); as chosen) {
            <p class="text-muted-foreground font-mono text-xs">{{ chosen.pack.version }}</p>
            <a
              class="inline-flex min-h-6 items-center underline underline-offset-4"
              [routerLink]="['/packs', named.id]"
              >Open pack</a
            >
          }
        </div>
      }
      @for (side of sides(); track side.words) {
        <div class="min-w-0">
          <h3 [id]="'pack-side-' + $index" class="text-xs font-semibold">
            {{ side.words }} ({{ side.ends.length }})
          </h3>
          @if (side.ends.length) {
            <ul role="list" [attr.aria-labelledby]="'pack-side-' + $index">
              @for (end of side.ends; track $index) {
                <li class="inline-flex min-h-6 items-center gap-2 font-mono text-xs">
                  @if (end.held && end.name !== packId()) {
                    <a
                      class="inline-flex min-h-6 items-center underline underline-offset-4 [overflow-wrap:anywhere]"
                      [routerLink]="[]"
                      [queryParams]="{ view: 'picture', pack: end.name }"
                      >{{ end.name }}</a
                    >
                  } @else {
                    <!-- No link: the offering has no such pack, or it is the one shown here. -->
                    <span class="[overflow-wrap:anywhere]">{{ end.name }}</span>
                  }
                  @if (end.range) {
                    &ngsp;<span class="range text-muted-foreground">{{ end.range }}</span>
                  }
                  @if (end.held && end.name === packId()) {
                    &ngsp;<span class="text-muted-foreground">itself</span>
                  }
                </li>
              }
            </ul>
          } @else {
            <p class="text-muted-foreground text-xs">no pack</p>
          }
        </div>
      }
    </section>
  `,
})
export class PackPanel {
  /** The pack the address names. */
  readonly packId = input.required<string>();
  /** The same pack in the offering; none if the offering does not hold it. */
  readonly links = input<PackLinks>();

  readonly heading = viewChild<ElementRef<HTMLElement>>('heading');

  protected readonly sides = computed(() => {
    const links = this.links();
    return links
      ? [
          { words: 'Depends on', ends: links.dependsOn },
          { words: 'Needed by', ends: links.neededBy },
        ]
      : [];
  });
}
