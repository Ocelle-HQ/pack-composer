import { Component, effect, inject, signal } from '@angular/core';
import { Router } from '@angular/router';

import { AppBreadcrumb } from '../../../ui';
import { CharterViewFrame, PackChooser, ProblemView, RefusedClosures } from '../organisms';
import { NewActivationState } from '../state';

/** Create an activation over packs from the offering. */
@Component({
  selector: 'app-new-activation-page',
  imports: [AppBreadcrumb, CharterViewFrame, PackChooser, ProblemView, RefusedClosures],
  providers: [NewActivationState],
  host: { class: 'flex flex-col gap-4' },
  template: `
    <app-breadcrumb [items]="[{ label: 'Activations', routerLink: ['/activations'] }, { label: 'New' }]" />
    <header>
      <h1 class="text-2xl font-semibold tracking-tight">New activation</h1>
      <p class="wrap-anywhere text-muted-foreground text-sm">
        An activation starts with the packs it builds on and selects nothing yet; a preset or your selections put artefacts in force. It needs a token with activation:compose.
      </p>
    </header>

    <label class="flex max-w-md flex-col gap-1 text-sm">
      <span class="font-medium">Id</span>
      <input
        class="border-input bg-background rounded-md border px-2 py-1 font-mono text-sm"
        [value]="activationId()"
        (input)="activationId.set($any($event.target).value)"
        placeholder="leave empty and Charter mints one"
        [disabled]="state.busy()"
      />
      <span class="text-muted-foreground text-xs">A name of your own; Charter refuses one it already stores.</span>
    </label>

    <app-charter-view-frame
      [view]="state.offering.view()"
      emptyMessage="Charter holds no packs to build on yet."
      refusedContext="Charter refused to read the offering"
      (retry)="state.offering.reload()"
    >
      @if (state.offering.view().data; as offering) {
        @if (offering.refusedClosures?.length) {
          <app-refused-closures class="mb-4" [closures]="offering.refusedClosures!" />
        }
        @if (offering.packs.length) {
          <app-pack-chooser
            [packs]="offering.packs"
            legend="Build on"
            submitLabel="Create activation"
            [allowUnchanged]="true"
            [disabled]="state.busy()"
            (choose)="create($event)"
          />
        }
      }
    </app-charter-view-frame>

    @if (state.result(); as r) {
      @if (r.kind === 'refused') {
        <app-problem-view [problem]="r.problem" [retryAfter]="r.retryAfter" context="Charter refused to create the activation" />
      } @else if (r.kind === 'unavailable') {
        <p class="text-destructive text-sm" role="alert">Charter could not be reached; it is not known whether the activation was created. Check the activations list. ({{ r.reason }})</p>
      }
    }
  `,
})
export class NewActivationPage {
  protected readonly state = inject(NewActivationState);
  private readonly router = inject(Router);
  protected readonly activationId = signal('');
  /** The activation Charter created, until the page goes to it. */
  private readonly created = signal<string | null>(null);

  constructor() {
    // The effect ends with the page, so nobody is taken from another one. While
    // another page is loading it waits, and goes on only if that one never came.
    effect(() => {
      const id = this.created();
      if (id === null || this.router.currentNavigation()) return;
      this.created.set(null);
      this.state.busy.set(false);
      void this.router.navigate(['/activations', id]);
    });
  }

  protected async create(packIds: string[]): Promise<void> {
    const result = await this.state.create(this.activationId(), packIds);
    if (result.kind !== 'ok') return;
    this.created.set(result.data.activationId);
    // Until the page goes on, nothing says that it exists, so no second one can be created.
    this.state.busy.set(true);
  }
}
