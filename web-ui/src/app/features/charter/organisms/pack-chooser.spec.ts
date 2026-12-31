import { TestBed } from '@angular/core/testing';

import type { OfferingPack } from '../data-access/charter.models';
import { PackChooser } from './pack-chooser';

/** The offering, in Charter's order. */
const PACKS: OfferingPack[] = ['alpha', 'bravo', 'charlie', 'delta', 'echo'].map((packId) => ({
  packId,
  descriptorPackId: packId,
  name: packId,
  version: '1.0.0',
  dependsOn: [],
  registrationState: 'registered',
}));

/** Stored in another order than Charter's, with a pack the offering no longer lists. */
const STORED = ['delta', 'unlisted', 'bravo'];

async function setup(initial: string[], allowUnchanged = false) {
  const fixture = TestBed.createComponent(PackChooser);
  fixture.componentRef.setInput('packs', PACKS);
  fixture.componentRef.setInput('initial', initial);
  fixture.componentRef.setInput('allowUnchanged', allowUnchanged);
  const chosen: string[][] = [];
  fixture.componentInstance.choose.subscribe((ids) => chosen.push(ids));
  await fixture.whenStable();
  const el = fixture.nativeElement as HTMLElement;
  const save = el.querySelector('button') as HTMLButtonElement;
  const toggle = async (...packIds: string[]) => {
    for (const packId of packIds) {
      const label = Array.from(el.querySelectorAll('label')).find(
        (l) => l.querySelector('span')?.textContent === packId,
      );
      (label?.querySelector('input') as HTMLInputElement).click();
      await fixture.whenStable();
    }
  };
  const store = async (ids: string[]) => {
    fixture.componentRef.setInput('initial', ids);
    await fixture.whenStable();
  };
  const disable = async () => {
    fixture.componentRef.setInput('disabled', true);
    await fixture.whenStable();
  };
  const choices = () => Array.from(el.querySelectorAll('input'));
  return { chosen, save, toggle, store, disable, choices };
}

describe('PackChooser', () => {
  it("gives stored packs first in stored order, then added ones in Charter's order", async () => {
    const { chosen, save, toggle } = await setup(STORED);
    await toggle('echo', 'charlie', 'alpha');
    save.click();
    expect(chosen).toEqual([['delta', 'unlisted', 'bravo', 'alpha', 'charlie', 'echo']]);
  });

  it('keeps the others in stored order when a stored pack is removed', async () => {
    const { chosen, save, toggle } = await setup(STORED);
    await toggle('delta');
    save.click();
    expect(chosen).toEqual([['unlisted', 'bravo']]);
  });

  it('can be saved when one stored pack is swapped for another', async () => {
    const { chosen, save, toggle } = await setup(STORED);
    await toggle('bravo', 'alpha');
    expect(save.disabled).toBe(false);
    save.click();
    expect(chosen).toEqual([['delta', 'unlisted', 'alpha']]);
  });

  it('can be saved only while the choice differs from the stored one', async () => {
    const { save, toggle } = await setup(STORED);
    expect(save.disabled).toBe(true);
    await toggle('alpha');
    expect(save.disabled).toBe(false);
    await toggle('alpha');
    expect(save.disabled).toBe(true);
    // The last stored pack leaves a shorter list; the first, put back, must return to its place.
    for (const stored of ['bravo', 'delta']) {
      await toggle(stored);
      expect(save.disabled).toBe(false);
      await toggle(stored);
      expect(save.disabled).toBe(true);
    }
  });

  it('starts again from the stored packs when these change', async () => {
    const { chosen, save, toggle, store } = await setup(STORED);
    await toggle('alpha');
    await store(['charlie']);
    expect(save.disabled).toBe(true);
    await toggle('bravo');
    save.click();
    expect(chosen).toEqual([['charlie', 'bravo']]);
  });

  it('takes no choice and saves nothing while it is disabled', async () => {
    const { save, toggle, disable, choices } = await setup(STORED);
    await toggle('alpha');
    expect(save.disabled).toBe(false);
    expect(choices().some((c) => c.matches(':disabled'))).toBe(false);

    await disable();
    expect(save.disabled).toBe(true);
    expect(choices().every((c) => c.matches(':disabled'))).toBe(true);
  });

  it('can submit an untouched choice where unchanged choices are allowed', async () => {
    const { chosen, save } = await setup(['delta', 'bravo'], true);
    expect(save.disabled).toBe(false);
    save.click();
    expect(chosen).toEqual([['delta', 'bravo']]);
  });

  it('cannot submit an empty choice where unchanged choices are allowed', async () => {
    const { save, toggle } = await setup(['delta', 'bravo'], true);
    await toggle('delta');
    expect(save.disabled).toBe(false);
    await toggle('bravo');
    expect(save.disabled).toBe(true);
  });
});
