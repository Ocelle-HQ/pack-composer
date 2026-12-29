import { Directive, input, output, signal } from '@angular/core';

/**
 * A button that can be unavailable without losing the focus, which a browser
 * takes from a disabled one. While the button has the focus it says that it is
 * unavailable and stays; without the focus it is disabled as usual.
 *
 *     <button type="button" [appHoldFocus]="busy()" (pressed)="…">
 */
@Directive({
  selector: 'button[appHoldFocus]',
  host: {
    // Not as faint as a disabled one: it carries the focus ring, which must stay in sight.
    class: 'disabled:pointer-events-none disabled:opacity-50 aria-disabled:opacity-60',
    '[disabled]': 'unavailable() && !held()',
    '[attr.aria-disabled]': "unavailable() && held() ? 'true' : null",
    '(focus)': 'held.set(true)',
    '(blur)': 'left($event)',
    '(click)': 'press()',
    '(keydown)': 'keydown($event)',
  },
})
export class HoldFocus {
  readonly unavailable = input.required<boolean>({ alias: 'appHoldFocus' });
  /** Pressed while available. A held key presses once: the button stays, so it would press again and again. */
  readonly pressed = output<void>();

  protected readonly held = signal(false);

  protected press(): void {
    if (!this.unavailable()) this.pressed.emit();
  }

  /**
   * The space bar presses when it is released, and the button may be available
   * by then. So one that went down before is ignored, and all its repeats.
   */
  protected keydown(event: KeyboardEvent): void {
    ignoreHeldEnter(event);
    if (event.key === ' ' && (event.repeat || this.unavailable())) event.preventDefault();
  }

  /** The focus comes back from a dialog, and from another window, so the button waits for it. */
  protected left({ target, relatedTarget }: FocusEvent): void {
    const button = target as HTMLElement;
    const toDialog = relatedTarget instanceof Element && !!relatedTarget.closest('.cdk-overlay-container');
    this.held.set(toDialog || button.ownerDocument.activeElement === button);
  }
}

/** For `(keydown)`: Enter that is held down presses nothing more. `(keydown.enter)` would miss it with Shift. */
export function ignoreHeldEnter(event: KeyboardEvent): void {
  if (event.key === 'Enter' && event.repeat) event.preventDefault();
}
