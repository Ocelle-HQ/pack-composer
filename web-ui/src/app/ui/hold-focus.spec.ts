import { Component, signal, viewChild } from '@angular/core';
import { TestBed, type ComponentFixture } from '@angular/core/testing';

import { HoldFocus } from './hold-focus';

@Component({
  imports: [HoldFocus],
  template: `
    <button type="button" id="save" [appHoldFocus]="unavailable()" (pressed)="presses = presses + 1">Save</button>
    <button type="button" id="other">Other</button>
    <div class="cdk-overlay-container"><button type="button" id="in-dialog">Yes</button></div>
  `,
})
class Host {
  readonly button = viewChild.required(HoldFocus);
  readonly unavailable = signal(false);
  presses = 0;
}

describe('A button that holds the focus', () => {
  let fixture: ComponentFixture<Host>;
  const element = (id: string) => document.getElementById(id) as HTMLButtonElement;
  const save = () => element('save');
  /** What a browser and assistive technology go by. */
  const says = () => ({ disabled: save().disabled, ariaDisabled: save().getAttribute('aria-disabled') });
  const FREE = { disabled: false, ariaDisabled: null };
  const HELD = { disabled: false, ariaDisabled: 'true' };
  const OFF = { disabled: true, ariaDisabled: null };

  async function become(unavailable: boolean): Promise<void> {
    fixture.componentInstance.unavailable.set(unavailable);
    await fixture.whenStable();
  }
  async function focus(id: string): Promise<void> {
    element(id).focus();
    await fixture.whenStable();
  }

  beforeEach(async () => {
    fixture = TestBed.createComponent(Host);
    document.body.append(fixture.nativeElement);
    await fixture.whenStable();
  });
  afterEach(() => fixture.nativeElement.remove());

  it('is disabled as usual without the focus', async () => {
    expect(says()).toEqual(FREE);
    await become(true);
    expect(says()).toEqual(OFF);
    await become(false);
    expect(says()).toEqual(FREE);
  });

  it('is not disabled with the focus, but says that it is unavailable', async () => {
    await focus('save');
    await become(true);
    expect(says()).toEqual(HELD);
    expect(document.activeElement).toBe(save());
    await become(false);
    expect(says()).toEqual(FREE);
  });

  it('is disabled as soon as the focus goes elsewhere', async () => {
    await focus('save');
    await become(true);
    await focus('other');
    expect(says()).toEqual(OFF);
  });

  it('can be given the focus while it is unavailable, and is left as it was when it does not take it', async () => {
    await become(true);
    const taking = vi.spyOn(save(), 'focus').mockImplementation(() => undefined);
    fixture.componentInstance.button().hold();
    expect(says()).toEqual(OFF);
    await fixture.whenStable();
    expect(says()).toEqual(OFF);
    taking.mockRestore();
    fixture.componentInstance.button().hold();
    await fixture.whenStable();
    expect(document.activeElement).toBe(save());
    expect(says()).toEqual(HELD);
    await focus('other');
    expect(says()).toEqual(OFF);
  });

  it('can be given the focus while another window has it', async () => {
    await become(true);
    // The button becomes the active element of its document, and is not told until its window has the focus.
    const untold = (event: Event) => event.stopImmediatePropagation();
    document.addEventListener('focus', untold, true);
    fixture.componentInstance.button().hold();
    document.removeEventListener('focus', untold, true);
    await fixture.whenStable();
    expect(document.activeElement).toBe(save());
    expect(says()).toEqual(HELD);
  });

  it('waits for the focus that a dialog gives back', async () => {
    await focus('save');
    await focus('in-dialog');
    await become(true);
    expect(says()).toEqual(HELD);
    await focus('save');
    await focus('other');
    expect(says()).toEqual(OFF);
  });

  it('waits for the focus while another window has it', async () => {
    await focus('save');
    await become(true);
    // The window loses the focus: the button is told, and is still the active element of its document.
    save().dispatchEvent(new FocusEvent('blur'));
    await fixture.whenStable();
    expect(document.activeElement).toBe(save());
    expect(says()).toEqual(HELD);
  });

  it('can be pressed only while it is available', async () => {
    await focus('save');
    save().click();
    expect(fixture.componentInstance.presses).toBe(1);
    await become(true);
    save().click();
    expect(fixture.componentInstance.presses).toBe(1);
    await become(false);
    save().click();
    expect(fixture.componentInstance.presses).toBe(2);
  });

  /** Whether a browser goes on to press the button at this keydown (Enter), or at the release that follows it (space bar). */
  const goesThrough = (key: string, how: KeyboardEventInit = {}) =>
    save().dispatchEvent(new KeyboardEvent('keydown', { key, cancelable: true, bubbles: true, ...how }));

  for (const [name, shiftKey] of [['', false], [' with Shift', true]] as const) {
    it(`is not pressed by a space bar that went down while it was unavailable, however long it is held${name}`, async () => {
      await focus('save');
      expect(goesThrough(' ', { shiftKey })).toBe(true);
      await become(true);
      expect(goesThrough(' ', { shiftKey })).toBe(false);
      expect(goesThrough(' ', { shiftKey, repeat: true })).toBe(false);
      await become(false);
      expect(goesThrough(' ', { shiftKey, repeat: true })).toBe(false);
      expect(goesThrough(' ', { shiftKey })).toBe(true);
    });

    it(`is pressed once by a key that is held down${name}`, () => {
      expect(goesThrough('Enter', { shiftKey })).toBe(true);
      expect(goesThrough('Enter', { shiftKey, repeat: true })).toBe(false);
      expect(goesThrough('Tab', { shiftKey, repeat: true })).toBe(true);
    });
  }

  describe('with a mouse, a finger or a pen', () => {
    const down = () => save().dispatchEvent(new Event('pointerdown', { bubbles: true, cancelable: true }));
    /** A click counts its presses; that of a key, or of `click()`, has none. */
    const click = (detail = 1) => save().dispatchEvent(new MouseEvent('click', { bubbles: true, detail }));
    const presses = () => fixture.componentInstance.presses;

    it('is not pressed when it went down while unavailable and is released later', async () => {
      await focus('save');
      await become(true);
      down();
      await become(false);
      click();
      expect(presses()).toBe(0);
      down();
      click();
      expect(presses()).toBe(1);
    });

    it('is pressed when it went down while available', async () => {
      await focus('save');
      // Not prevented, or a browser would not give it the focus.
      expect(down()).toBe(true);
      click();
      expect(presses()).toBe(1);
    });

    it('is not blocked by such a press that was released elsewhere', async () => {
      await focus('save');
      await become(true);
      down();
      await become(false);
      click(0);
      expect(presses()).toBe(1);
      down();
      click();
      expect(presses()).toBe(2);
    });
  });
});
