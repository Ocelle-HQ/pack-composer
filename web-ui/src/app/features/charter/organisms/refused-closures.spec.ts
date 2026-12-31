import { TestBed } from '@angular/core/testing';

import { RefusedClosures } from './refused-closures';

describe('The heading of the refused closures', () => {
  it.each([
    ['H2', undefined],
    ['H3', 3],
  ])('is an %s when the level given is %s, and names the section', async (tag, level) => {
    const fixture = TestBed.createComponent(RefusedClosures);
    fixture.componentRef.setInput('closures', [{ code: 'dependency_missing' }]);
    if (level) fixture.componentRef.setInput('headingLevel', level);
    await fixture.whenStable();
    const section = (fixture.nativeElement as HTMLElement).querySelector('section')!;
    const headings = section.querySelectorAll('h1, h2, h3, h4, h5, h6');
    expect(Array.from(headings).map((h) => h.tagName)).toEqual([tag]);
    expect(headings[0].textContent!.trim()).toBe('Charter refuses 1 pack closure');
    expect(headings[0].id).toBe(section.getAttribute('aria-labelledby'));
  });
});
