import { Component, ElementRef, computed, input, linkedSignal, output, signal, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HlmButtonImports } from '@spartan-ng/helm/button';

import { ConfirmDialog } from '../../../ui';
import type { Draft } from '../draft/draft-files';

/**
 * Which draft this is, that it is only in this tab, how much of it is in no
 * file yet, and the ways to save or discard it.
 */
@Component({
  selector: 'app-draft-bar',
  imports: [ConfirmDialog, HlmButtonImports, RouterLink],
  host: { class: 'flex flex-col gap-4' },
  template: `
    <header class="flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
      <div class="min-w-0">
        <h1 #heading tabindex="-1" class="text-2xl font-semibold tracking-tight outline-none">
          Draft of <span class="font-mono text-xl break-all">{{ draft().from }}</span>
        </h1>
        <p class="text-muted-foreground text-sm">
          Only in this browser tab. {{ standing() }}
        </p>
      </div>
      <div class="flex gap-2">
        <button hlmBtn size="sm" variant="outline" type="button" [disabled]="busy()" (click)="save.emit()">Save as a file</button>
        <button hlmBtn size="sm" variant="ghost" type="button" (click)="asking.set(true)">Discard…</button>
      </div>
    </header>

    <p class="sr-only" role="status">{{ busy() ? '' : announcement() }}</p>

    @if (told(); as h) {
      <section class="border-border bg-muted/40 rounded-md border p-4 text-sm" aria-labelledby="draft-handed-over">
        <h2 id="draft-handed-over" class="font-semibold">
          <span class="font-mono break-all">{{ h.name }}</span> was handed to the browser at {{ clock(h.at) }}
        </h2>
        <p class="mt-1">This page cannot see whether the browser kept it. Look for it among your downloads before you close the tab.</p>
        @if (h.withoutManifest) {
          <p class="mt-2">
            <span class="font-mono">pack-manifest.yaml</span> is not in it. It lists checksums that no longer fit, and Charter
            refuses a pack for that. If you unpack the file over the pack's repository, delete it there too.
          </p>
        }
        <p class="mt-2">
          Next, put the files in the pack's repository, or upload the file on the
          <a class="underline underline-offset-4" routerLink="/register">Register page</a> under "A pack of your own". Registering
          replaces the whole pack that Charter holds. Changes made to it in Charter would be gone.
        </p>
        <button hlmBtn size="xs" variant="outline" type="button" class="mt-3" (click)="hide()">Hide this</button>
      </section>
    }

    <app-confirm-dialog
      [(open)]="asking"
      title="Discard this draft?"
      [description]="loss()"
      confirmLabel="Discard"
      cancelLabel="Keep it"
      confirmVariant="destructive"
      (confirmed)="discard.emit()"
    />
  `,
})
export class DraftBar {
  readonly draft = input.required<Draft>();
  /** How many files changed since the draft was opened. */
  readonly changed = input.required<number>();
  /** How many files differ from what the person has as a file. */
  readonly unsaved = input.required<number>();
  readonly busy = input(false);
  readonly save = output<void>();
  readonly discard = output<void>();

  private readonly heading = viewChild.required<ElementRef<HTMLElement>>('heading');
  protected readonly clock = clock;
  protected readonly asking = signal(false);
  private readonly handedOver = computed(() => this.draft().handedOver);
  /** Shown until it is hidden, so that nothing moves while the person types on. */
  protected readonly told = linkedSignal(() => this.handedOver());

  protected readonly standing = computed(() => {
    const at = this.handedOver()?.at;
    const [changed, unsaved] = [this.changed(), this.unsaved()];
    if (!at) return changed ? `${files(changed)} changed since you opened it.` : 'Nothing is changed yet.';
    const since = `since the browser was handed the file at ${clock(at)}`;
    return unsaved ? `${files(unsaved)} changed ${since}, ${changed} since you opened it.` : `Nothing changed ${since}.`;
  });
  protected readonly loss = computed(() => lossOf(this.draft(), this.unsaved()));
  protected readonly announcement = computed(() => {
    const h = this.handedOver();
    return h ? `${h.name} was handed to the browser at ${clock(h.at)}.` : '';
  });

  focusHeading(): void {
    this.heading().nativeElement.focus();
  }

  protected hide(): void {
    this.told.set(null);
    this.focusHeading();
  }
}

/** What is lost if a draft is discarded now. */
export function lossOf(draft: Draft, unsaved: number): string {
  if (unsaved) return `${files(unsaved)} changed and not saved. ${unsaved === 1 ? 'That change' : 'These changes'} will be gone.`;
  const at = draft.handedOver?.at;
  return at ? `The browser was handed all of it at ${clock(at)}. Make sure that you have the file.` : 'You have changed nothing in it.';
}

function files(count: number): string {
  return count === 1 ? '1 file' : `${count} files`;
}

function clock(at: Date): string {
  return `${String(at.getHours()).padStart(2, '0')}:${String(at.getMinutes()).padStart(2, '0')}`;
}
