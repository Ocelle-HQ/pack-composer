import { TestBed } from '@angular/core/testing';

import type { OfferingPack } from '../data-access/charter.models';
import { PackChooser } from './pack-chooser';

const MARK = 'not in the offering';
const [foundation, python] = ['foundation', 'python'].map(
  (packId): OfferingPack => ({
    packId,
    descriptorPackId: `D-${packId}`,
    name: packId,
    version: '1.0.0',
    level: 'org',
    dependsOn: [],
    registrationState: 'registered',
  }),
);

async function setup(packs: OfferingPack[], initial = ['gone', 'foundation']) {
  const fixture = TestBed.createComponent(PackChooser);
  const give = async (inputs: { packs?: OfferingPack[]; initial?: string[] }) => {
    for (const [name, value] of Object.entries(inputs)) fixture.componentRef.setInput(name, value);
    await fixture.whenStable();
  };
  await give({ packs, initial });
  const el = fixture.nativeElement as HTMLElement;
  const sent: string[][] = [];
  fixture.componentInstance.choose.subscribe((ids) => sent.push(ids));
  const labels = () => Array.from(el.querySelectorAll('label'));
  const idOf = (label: Element) => label.querySelector('span')!.textContent;
  const label = (packId: string) => {
    const found = labels().find((l) => idOf(l) === packId);
    if (!found) throw new Error(`There is no box for ${packId}`);
    return found;
  };
  const toggle = async (packId: string) => {
    label(packId).querySelector('input')!.click();
    await fixture.whenStable();
  };
  return {
    el,
    sent,
    give,
    toggle,
    save: el.querySelector('button')!,
    boxes: () => labels().map(idOf),
    ticked: () => labels().filter((l) => l.querySelector('input')!.checked).map(idOf),
    marked: () => labels().filter((l) => l.textContent?.includes(MARK)).map(idOf),
    words: (packId: string) => Array.from(label(packId).querySelectorAll('span'), (s) => s.textContent?.trim()),
  };
}

describe('A stored pack that the offering does not list', () => {
  it('has a box after the packs on offer, ticked and marked', async () => {
    const { boxes, ticked, marked } = await setup([foundation, python]);
    expect(boxes()).toEqual(['foundation', 'python', 'gone']);
    expect(ticked()).toEqual(['foundation', 'gone']);
    expect(marked()).toEqual(['gone']);
  });

  it('shows no version, no level and no reason', async () => {
    const { words } = await setup([foundation, python]);
    expect(words('gone')).toEqual(['gone', MARK]);
    expect(words('foundation')).toEqual(['foundation', '1.0.0', 'org']);
  });

  it('is counted with a box to show for it', async () => {
    const { el, toggle, ticked } = await setup([foundation, python]);
    await toggle('python');
    expect(ticked()).toHaveLength(3);
    expect(el.textContent).toContain('3 pack(s) chosen');
    await toggle('gone');
    expect(ticked()).toHaveLength(2);
    expect(el.textContent).toContain('2 pack(s) chosen');
  });

  it('can be taken out', async () => {
    const { sent, save, toggle } = await setup([foundation, python]);
    await toggle('gone');
    save.click();
    expect(sent).toEqual([['foundation']]);
  });

  it('is back at its place when it is ticked again', async () => {
    const { sent, save, toggle } = await setup([foundation, python]);
    await toggle('gone');
    expect(save.disabled).toBe(false);
    await toggle('gone');
    expect(save.disabled).toBe(true);
    await toggle('python');
    save.click();
    expect(sent).toEqual([['gone', 'foundation', 'python']]);
  });

  it('stays at its place in a save that does not touch it', async () => {
    const { sent, save, toggle } = await setup([foundation, python]);
    await toggle('python');
    save.click();
    expect(sent).toEqual([['gone', 'foundation', 'python']]);
  });

  it('has a box when nothing is on offer', async () => {
    const { boxes, marked, sent, save, toggle } = await setup([]);
    expect(boxes()).toEqual(['gone', 'foundation']);
    expect(marked()).toEqual(['gone', 'foundation']);
    await toggle('foundation');
    save.click();
    expect(sent).toEqual([['gone']]);
  });
});

describe('A pack that leaves the offering', () => {
  it('keeps its box and its tick when it is stored, and loses the mark when it is back', async () => {
    const { give, ticked, marked } = await setup([foundation, python], ['foundation']);
    await give({ packs: [python] });
    expect(ticked()).toEqual(['foundation']);
    expect(marked()).toEqual(['foundation']);
    await give({ packs: [foundation, python] });
    expect(ticked()).toEqual(['foundation']);
    expect(marked()).toEqual([]);
  });

  it('keeps its box when it was chosen but not saved and is then taken out', async () => {
    const { give, toggle, boxes, ticked, save } = await setup([foundation, python], ['foundation']);
    await toggle('python');
    await give({ packs: [foundation] });
    await toggle('python');
    expect(boxes()).toEqual(['foundation', 'python']);
    expect(ticked()).toEqual(['foundation']);
    expect(save.disabled).toBe(true);
  });

  it('keeps its box and its tick when it was chosen but not saved, and is sent as shown', async () => {
    const { give, toggle, ticked, marked, sent, save, el } = await setup([foundation, python], ['foundation']);
    await toggle('python');
    await give({ packs: [foundation] });
    expect(ticked()).toEqual(['foundation', 'python']);
    expect(marked()).toEqual(['python']);
    expect(el.textContent).toContain('2 pack(s) chosen');
    save.click();
    expect(sent).toEqual([['foundation', 'python']]);
  });
});
