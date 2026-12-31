import { TestBed } from '@angular/core/testing';

import type { CharterView } from '../state/charter-view';
import { CharterViewFrame } from './charter-view-frame';

const NOTE = 'Reading Charter again…';

describe('CharterViewFrame, reading again', () => {
  const states: CharterView<unknown>[] = [
    { status: 'ready', data: {} },
    { status: 'empty' },
    { status: 'refused', problem: { title: 'Forbidden', status: 403 } },
    { status: 'unavailable', source: 'charter', reason: 'down' },
  ];

  function show(view: CharterView<unknown>) {
    const fixture = TestBed.createComponent(CharterViewFrame);
    const el = fixture.nativeElement as HTMLElement;
    const change = (next: CharterView<unknown>) => {
      fixture.componentRef.setInput('view', next);
      fixture.detectChanges();
    };
    change(view);
    return { el, change, notes: () => (el.textContent ?? '').split(NOTE).length - 1 };
  }

  afterEach(() => {
    vi.useRealTimers();
    TestBed.resetTestingModule();
  });

  for (const state of states) {
    it(`says so beside what it shows when that is ${state.status}`, () => {
      const frame = show(state);
      const before = frame.el.textContent?.trim();
      expect(frame.notes()).toBe(0);
      frame.change({ ...state, refreshing: true });
      expect(frame.notes()).toBe(1);
      // A press on a section's button is not ignored then, so it does not say that it is unavailable.
      expect(frame.el.querySelector('[aria-disabled]')).toBeNull();
      expect(frame.el.textContent?.replace(NOTE, '').trim()).toBe(before);
      frame.change({ ...state });
      expect(frame.notes()).toBe(0);
    });
  }

  it('is said once for all the sections that are read at the same moment', async () => {
    vi.useFakeTimers();
    const frames = states.map(show);
    frames.forEach((frame, i) => frame.change({ ...states[i], refreshing: true }));
    await vi.advanceTimersByTimeAsync(200);
    // The test page holds only the last frame, so the others are looked at as well.
    const said = new Set([document.body, ...frames.map((frame) => frame.el)].flatMap((root) => Array.from(root.querySelectorAll('[role="status"], [aria-live]'))));
    expect(Array.from(said, (e) => e.textContent?.trim()).filter((text) => text === NOTE)).toEqual([NOTE]);
  });

  it('keeps the focus on "Try again" when the answer is an error again', () => {
    const down: CharterView<unknown> = { status: 'unavailable', source: 'charter', reason: 'down' };
    const frame = show(down);
    document.body.append(frame.el);
    const button = frame.el.querySelector('button')!;
    button.focus();
    frame.change({ ...down, refreshing: true });
    expect(document.activeElement).toBe(button);
    frame.change({ status: 'unavailable', source: 'network', reason: 'gone' });
    expect(document.activeElement).toBe(button);
    frame.el.remove();
  });
});

describe('CharterViewFrame, refused', () => {
  afterEach(() => TestBed.resetTestingModule());

  it('offers to read again, and keeps the reason, the button and the focus while it is read', () => {
    const fixture = TestBed.createComponent(CharterViewFrame);
    const el = fixture.nativeElement as HTMLElement;
    const view: CharterView<unknown> = { status: 'refused', problem: { title: 'Forbidden', status: 403, detail: 'Not with this token.' } };
    let asked = 0;
    fixture.componentInstance.retry.subscribe(() => asked++);
    const change = (next: CharterView<unknown>) => {
      fixture.componentRef.setInput('view', next);
      fixture.detectChanges();
    };
    change(view);
    document.body.append(el);
    const button = el.querySelector('button');
    expect(button?.textContent?.trim()).toBe('Read it again');
    // Inside the alert, the button would be read out as part of Charter's words.
    expect(button!.closest('[role="alert"]')).toBeNull();
    expect(asked).toBe(0);
    button!.focus();
    button!.click();
    expect(asked).toBe(1);
    change({ ...view, refreshing: true });
    expect(el.textContent).toContain('Not with this token.');
    change({ ...view });
    expect(document.activeElement).toBe(button);
    expect(asked).toBe(1);
    el.remove();
  });
});
