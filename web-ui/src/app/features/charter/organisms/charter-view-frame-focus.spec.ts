import { Component, Injector, afterNextRender, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import type { CharterView } from '../state/charter-view';
import { CharterViewFrame } from './charter-view-frame';

type View = CharterView<unknown>;

const DOWN: View = { status: 'unavailable', source: 'charter', reason: 'down' };
const FORBIDDEN: View = { status: 'refused', problem: { title: 'Forbidden', status: 403 } };
const READY: View = { status: 'ready', data: {} };

/** A section whose content holds a button that is always in the page's template. */
@Component({
  imports: [CharterViewFrame],
  template: `<app-charter-view-frame [view]="view()"><button type="button" class="mine">Mine</button></app-charter-view-frame>`,
})
class Section {
  readonly view = signal<View>(READY);
}

/** The same with a button that the page removes itself when there is no answer. */
@Component({
  imports: [CharterViewFrame],
  template: `
    <app-charter-view-frame [view]="view()">
      @if (view().data) {
        <button type="button" class="mine">Mine</button>
      }
    </app-charter-view-frame>
  `,
})
class SectionOfAnAnswer {
  readonly view = signal<View>(READY);
}

describe('CharterViewFrame, when the button that asks again goes', () => {
  let elsewhere: HTMLButtonElement;
  /** The section of a page that the frame stands in, with its heading. */
  let section: HTMLElement;

  beforeEach(() => {
    elsewhere = document.createElement('button');
    section = document.createElement('section');
    section.setAttribute('aria-labelledby', 'frame-heading');
    section.innerHTML = '<h2 id="frame-heading">Tensions</h2>';
    document.body.append(elsewhere, section);
  });

  afterEach(() => {
    elsewhere.remove();
    section.remove();
    TestBed.resetTestingModule();
  });

  /** A frame that shows `failure` and is being read again, with the focus on its button. */
  function asking(failure: View) {
    const fixture = TestBed.createComponent(CharterViewFrame);
    const el = fixture.nativeElement as HTMLElement;
    section.append(el);
    const answer = (view: View) => {
      fixture.componentRef.setInput('view', view);
      fixture.detectChanges();
    };
    answer(failure);
    const button = el.querySelector('button')!;
    button.focus();
    answer({ ...failure, refreshing: true });
    expect(document.activeElement).toBe(button);
    return { el, button, answer };
  }

  for (const [failed, failure, next] of [
    ['unavailable', DOWN, READY],
    ['refused', FORBIDDEN, { status: 'loading' } as View],
  ] as const) {
    it(`moves its focus from ${failed} to the section once that is ${next.status}, without scrolling`, () => {
      const { el, button, answer } = asking(failure);
      const focus = vi.spyOn(el, 'focus');
      answer(next);
      expect(button.isConnected).toBe(false);
      expect(document.activeElement).toBe(el);
      expect(focus).toHaveBeenCalled();
      expect(focus.mock.calls.every(([options]) => options?.preventScroll)).toBe(true);
    });

    it(`leaves the focus alone after ${failed} when the person moved it, or dropped it`, () => {
      const { el, button, answer } = asking(failure);
      elsewhere.focus();
      answer(READY);
      expect(document.activeElement).toBe(elsewhere);

      answer(failure);
      el.querySelector('button')!.focus();
      (document.activeElement as HTMLElement).blur();
      answer(READY);
      expect(button.isConnected).toBe(false);
      expect(document.activeElement).toBe(document.body);
    });
  }

  it('is a named part of the page only while it has the focus', () => {
    const { el, answer } = asking(DOWN);
    const says = () => [el.getAttribute('role'), el.getAttribute('aria-label'), el.getAttribute('tabindex')];
    answer(READY);
    expect(says()).toEqual(['group', 'Tensions', '-1']);
    // Another window has the focus: the section is told, and is still the active element of its document.
    el.dispatchEvent(new FocusEvent('blur'));
    expect(document.activeElement).toBe(el);
    expect(says()).toEqual(['group', 'Tensions', '-1']);
    elsewhere.focus();
    expect(says()).toEqual([null, null, null]);
  });

  it('moves its focus to the button that asks again after another failure', () => {
    const { el, answer } = asking(DOWN);
    const focus = vi.spyOn(HTMLElement.prototype, 'focus');
    answer(FORBIDDEN);
    expect(focus).toHaveBeenCalled();
    expect(focus.mock.calls.every(([options]) => options?.preventScroll)).toBe(true);
    focus.mockRestore();
    expect(document.activeElement).toBe(el.querySelector('button'));
    expect(document.activeElement?.textContent?.trim()).toBe('Read it again');
    answer(DOWN);
    expect(document.activeElement).toBe(el.querySelector('button'));
    expect(document.activeElement?.textContent?.trim()).toBe('Try again');
  });

  it('leaves the focus where the page itself put it when the answer was drawn', () => {
    const { button, answer } = asking(DOWN);
    afterNextRender(() => elsewhere.focus(), { injector: TestBed.inject(Injector) });
    answer(READY);
    expect(button.isConnected).toBe(false);
    expect(document.activeElement).toBe(elsewhere);
  });
});

describe.each([
  { content: 'its content', section: Section },
  { content: 'content that the page removes itself', section: SectionOfAnAnswer },
])('CharterViewFrame, when $content goes', ({ section }) => {
  afterEach(() => TestBed.resetTestingModule());

  /** A section that is read again, with the focus on the button in its content. */
  function reading() {
    const fixture = TestBed.createComponent<Section>(section);
    const answer = (view: View) => {
      fixture.componentInstance.view.set(view);
      fixture.detectChanges();
    };
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    const mine = el.querySelector<HTMLElement>('.mine')!;
    mine.focus();
    answer({ ...READY, refreshing: true });
    expect(document.activeElement).toBe(mine);
    return { el, mine, answer };
  }

  it.each([
    { next: DOWN, label: 'Try again' },
    { next: FORBIDDEN, label: 'Read it again' },
  ])('moves the focus from there to "$label"', ({ next, label }) => {
    const { mine, answer } = reading();
    answer(next);
    expect(mine.isConnected).toBe(false);
    expect(document.activeElement?.textContent?.trim()).toBe(label);
  });

  it('moves the focus from there to the section when there is nothing any more', () => {
    const { el, mine, answer } = reading();
    answer({ status: 'empty' });
    expect(mine.isConnected).toBe(false);
    expect(document.activeElement).toBe(el.querySelector('app-charter-view-frame'));
    // It stands in no section with a heading, so it keeps a name of its own.
    expect(document.activeElement?.getAttribute('aria-label')).toBe('Answer');
  });

  it('leaves the focus there when the content stays', () => {
    const { mine, answer } = reading();
    answer({ status: 'ready', data: { newer: true } });
    expect(document.activeElement).toBe(mine);
  });
});

/** A section that lists what was answered. */
@Component({
  imports: [CharterViewFrame],
  template: `
    <app-charter-view-frame [view]="view()">
      @for (name of view().data; track name) {
        <button type="button">{{ name }}</button>
      }
    </app-charter-view-frame>
  `,
})
class SectionOfAList {
  readonly view = signal<CharterView<string[]>>({ status: 'ready', data: ['one', 'two'] });
}

describe('CharterViewFrame, when a newer answer holds less', () => {
  afterEach(() => TestBed.resetTestingModule());

  it.each([
    { focused: 'two', to: 'the section' },
    { focused: 'one', to: 'where it was' },
  ])('has the focus from "$focused" on $to', ({ focused }) => {
    const fixture = TestBed.createComponent(SectionOfAList);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    const button = Array.from(el.querySelectorAll('button')).find((b) => b.textContent === focused)!;
    button.focus();
    fixture.componentInstance.view.set({ status: 'ready', data: ['one'] });
    fixture.detectChanges();
    expect(document.activeElement).toBe(focused === 'one' ? button : el.querySelector('app-charter-view-frame'));
  });
});
