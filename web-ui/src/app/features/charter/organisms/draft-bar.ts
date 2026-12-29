import { Component, ElementRef, computed, input, output, signal, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HlmButtonImports } from '@spartan-ng/helm/button';

import { ConfirmDialog } from '../../../ui';
import type { Draft } from '../draft/draft-files';
import type { NotSaved } from '../state/draft.state';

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
        <h1 #heading tabindex="-1" class="scroll-mt-20 text-2xl font-semibold tracking-tight outline-none">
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

    <p class="sr-only" role="status">{{ news() }}</p>

    @if (notSaved(); as n) {
      <section class="border-destructive/40 bg-destructive/5 rounded-md border p-4 text-sm" aria-labelledby="draft-not-saved">
        <h2 id="draft-not-saved" class="text-destructive font-semibold">The draft was not saved at {{ n.at }}</h2>
        <p class="mt-1">{{ n.reason }} The draft is still here, in this browser tab only.</p>
      </section>
    }

    @if (told(); as h) {
      <section class="border-border bg-muted/40 rounded-md border p-4 text-sm" aria-labelledby="draft-handed-over">
        <h2 id="draft-handed-over" class="font-semibold">
          <span class="font-mono break-all">{{ h.name }}</span> was handed to the browser at {{ h.at }}
        </h2>
        <p class="mt-1">This page cannot see whether the browser kept it. Look for it among your downloads before you close the tab.</p>
        @if (h.withoutManifest) {
          <p class="mt-2">
            <span class="font-mono">pack-manifest.yaml</span> is not in it. It lists checksums of the pack's files, and Charter
            refuses a pack whose files do not match them. If you unpack the file over the pack's repository, delete it there too.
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
  /** What to announce. The page has no other announcer. */
  readonly news = input('');
  /** When and why the last save gave no file. */
  readonly notSaved = input<NotSaved | null>(null);
  /** Whether to show what was handed over. */
  readonly telling = input(false);
  readonly save = output<void>();
  readonly discard = output<void>();
  readonly hidden = output<void>();

  private readonly heading = viewChild.required<ElementRef<HTMLElement>>('heading');
  protected readonly asking = signal(false);
  private readonly handedOver = computed(() => this.draft().handedOver);
  protected readonly told = computed(() => (this.telling() ? this.handedOver() : null));

  protected readonly standing = computed(() => {
    const at = this.handedOver()?.at;
    const [changed, unsaved] = [this.changed(), this.unsaved()];
    if (!at) return changed ? `${files(changed)} changed since you opened it.` : 'Nothing is changed yet.';
    const since = `since the browser was handed the file at ${at}`;
    return unsaved ? `${files(unsaved)} changed ${since}, ${changed} since you opened it.` : `Nothing changed ${since}.`;
  });
  protected readonly loss = computed(() => lossOf(this.draft(), this.unsaved()));

  focusHeading(): void {
    this.heading().nativeElement.focus();
  }

  protected hide(): void {
    this.hidden.emit();
    this.focusHeading();
  }
}

/** What is lost if a draft is discarded now. */
export function lossOf(draft: Draft, unsaved: number): string {
  if (unsaved) return `${files(unsaved)} changed and not saved. ${unsaved === 1 ? 'That change' : 'These changes'} will be gone.`;
  const at = draft.handedOver?.at;
  return at ? `The browser was handed all of it at ${at}. Make sure that you have the file.` : 'You have changed nothing in it.';
}

function files(count: number): string {
  return count === 1 ? '1 file' : `${count} files`;
}
