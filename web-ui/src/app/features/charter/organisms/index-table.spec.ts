import { TestBed } from '@angular/core/testing';

import type { IndexPack } from '../data-access/charter.models';
import { IndexTable } from './index-table';

/** The cells of the only row, for a pack of the index with these dependencies. */
function cellsOf(depends_on: IndexPack['depends_on']) {
  const pack: IndexPack = { name: 'event-driven', asset: 'event-driven-v0.4.0.tar.gz', sha256: 'a'.repeat(64), version: '4.2.0', depends_on };
  const fixture = TestBed.createComponent(IndexTable);
  fixture.componentRef.setInput('packs', [pack]);
  fixture.detectChanges();
  return (fixture.nativeElement as HTMLElement).querySelectorAll('tbody td');
}

describe('IndexTable', () => {
  /** The lines of "Depends on": one block per dependency. */
  const lines = (depends_on: IndexPack['depends_on']) =>
    Array.from(cellsOf(depends_on)[3].querySelectorAll('div')).map((d) => d.textContent?.replace(/\s+/g, ' ').trim());

  it('shows each pack it depends on with its range as published, one per line', () => {
    expect(
      lines([
        { name: 'architecture', range: '>=4.0,<5', descriptor_pack_id: 'D-A' },
        { name: 'foundation', range: '==4.0.0', descriptor_pack_id: 'D-F' },
      ]),
    ).toEqual(['architecture >=4.0,<5', 'foundation ==4.0.0']);
  });

  it('shows what the index gives when a name or a range is missing', () => {
    expect(lines([{ descriptor_pack_id: 'D-A', range: '>=4.0,<5' }, { name: 'foundation' }])).toEqual(['D-A >=4.0,<5', 'foundation']);
  });

  // Nothing is drawn here: that "==" and ">=" then look as they are written is checked in a browser.
  it('turns off the ligatures of the font', () => {
    expect((TestBed.createComponent(IndexTable).nativeElement as HTMLElement).classList).toContain('[font-variant-ligatures:none]');
  });
});
