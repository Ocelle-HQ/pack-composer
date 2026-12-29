import { Component, signal } from '@angular/core';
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

  it('is not pressed by a space bar that went down while it was unavailable', async () => {
    const space = () => save().dispatchEvent(new KeyboardEvent('keydown', { key: ' ', cancelable: true, bubbles: true }));
    await focus('save');
    expect(space()).toBe(true);
    await become(true);
    expect(space()).toBe(false);
  });

  it('is pressed once by a key that is held down', () => {
    // A browser presses the button at each keydown that nobody prevents.
    const enter = (repeat: boolean) => save().dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', repeat, cancelable: true, bubbles: true }));
    expect(enter(false)).toBe(true);
    expect(enter(true)).toBe(false);
    const tab = new KeyboardEvent('keydown', { key: 'Tab', repeat: true, cancelable: true, bubbles: true });
    expect(save().dispatchEvent(tab)).toBe(true);
  });
});
