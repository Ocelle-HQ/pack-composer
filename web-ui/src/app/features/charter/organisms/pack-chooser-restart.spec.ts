import { TestBed } from '@angular/core/testing';

import { FIXTURES } from '../testing';
import { PackChooser } from './pack-chooser';

const RESTARTED = 'The stored packs changed, so your choice starts again from them.';

/** The boxes are foundation, then python. */
async function setup(initial: string[]) {
  const fixture = TestBed.createComponent(PackChooser);
  fixture.componentRef.setInput('packs', FIXTURES.offering.packs);
  const store = async (ids: string[]) => {
    fixture.componentRef.setInput('initial', ids);
    await fixture.whenStable();
  };
  await store(initial);
  const el = fixture.nativeElement as HTMLElement;
  const inputs = () => Array.from(el.querySelectorAll('input'));
  return {
    el,
    store,
    toggle: async (index: number) => {
      inputs()[index].click();
      await fixture.whenStable();
    },
    ticked: () => inputs().map((i) => i.checked),
  };
}

describe('A choice that is not saved, when the stored packs change', () => {
  it('starts again from them, and the chooser says so until the next tick', async () => {
    const { el, store, toggle, ticked } = await setup(['foundation']);
    const status = el.querySelector('[role="status"]');
    await toggle(0);
    await store(['foundation', 'python']);
    expect(ticked()).toEqual([true, true]);
    expect(el.textContent).toContain(RESTARTED);
    // Announced only when the element was there before its words.
    expect(status?.textContent).toBe(RESTARTED);
    await toggle(0);
    expect(status?.textContent).toBe('');
  });

  it('is still said to have started again when they change once more before the next tick', async () => {
    const { el, store, toggle, ticked } = await setup(['foundation']);
    await toggle(0);
    await store(['foundation', 'python']);
    await store(['python']);
    expect(ticked()).toEqual([false, true]);
    expect(el.textContent).toContain(RESTARTED);
  });

  it('is not said to start again when the stored packs are now those chosen', async () => {
    const { el, store, toggle, ticked } = await setup(['foundation']);
    await toggle(1);
    await store(['foundation', 'python']);
    expect(ticked()).toEqual([true, true]);
    expect(el.textContent).not.toContain(RESTARTED);
  });

  it('is not said to start again when there was none', async () => {
    const { el, store, toggle, ticked } = await setup(['foundation']);
    await toggle(1);
    await toggle(1);
    await store(['python']);
    expect(ticked()).toEqual([false, true]);
    expect(el.textContent).not.toContain(RESTARTED);
  });
});
