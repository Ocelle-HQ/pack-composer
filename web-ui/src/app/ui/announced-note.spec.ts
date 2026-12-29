import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { AnnouncedNote } from './announced-note';

@Component({
  imports: [AnnouncedNote],
  template: `
    @for (n of notes(); track n) {
      <app-announced-note message="Asking again" />
    }
  `,
})
class Notes {
  readonly notes = signal<number[]>([]);
}

describe('AnnouncedNote', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => {
    vi.useRealTimers();
    TestBed.resetTestingModule();
  });

  it('is said once when several come at the same moment, again when it comes back, and does not stay in the page', async () => {
    const fixture = TestBed.createComponent(Notes);
    const said: string[] = [];
    let last = '';
    const listen = new MutationObserver(() => {
      const text = Array.from(document.querySelectorAll('[aria-live], [role="status"]'), (e) => e.textContent ?? '').join('');
      if (text && text !== last) said.push(text);
      last = text;
    });
    listen.observe(document.body, { childList: true, characterData: true, subtree: true });
    const show = async (...notes: number[]) => {
      fixture.componentInstance.notes.set(notes);
      fixture.detectChanges();
      await vi.advanceTimersByTimeAsync(200);
    };

    await show(1, 2, 3);
    expect((fixture.nativeElement as HTMLElement).textContent?.match(/Asking again/g)).toHaveLength(3);
    expect(said).toEqual(['Asking again']);
    await show();
    await vi.advanceTimersByTimeAsync(2000);
    expect(document.body.textContent).not.toContain('Asking again');
    await show(4);
    expect(said).toEqual(['Asking again', 'Asking again']);
    listen.disconnect();
  });
});
