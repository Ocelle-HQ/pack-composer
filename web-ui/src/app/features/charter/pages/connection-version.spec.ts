import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideSpartanHlm } from '@spartan-ng/helm/utils';

import { CharterPort } from '../data-access/charter-port';
import type { ServiceInfo } from '../data-access/charter.models';
import { ok } from '../data-access/result';
import { FixtureCharterPort } from '../testing';
import { ConnectionPage } from './connection.page';

/** What the released services say of themselves. */
const CHARTER_0_2_0: ServiceInfo = {
  serviceVersion: '0.2.0', contractVersion: '0.2.0', packsContractVersion: '0.2.0',
  packSchemaVersions: [{ schema: 'directive', schemaVersion: '1.0' }],
};
const CHARTER_RC_10: ServiceInfo = {
  serviceVersion: '0.1.0-rc.10', contractVersion: '0.2.0-rc.10', packsContractVersion: '0.1.0-rc.5', worktree: 'c1417885aa801c11',
  packSchemaVersions: [{ schema: 'directive', schemaVersion: '1.0' }],
};

/** The rows the page shows of Charter, by their term. */
async function rowsWith(info: ServiceInfo): Promise<Record<string, string>> {
  TestBed.configureTestingModule({
    providers: [provideRouter([]), provideSpartanHlm(), { provide: CharterPort, useValue: new FixtureCharterPort({ info: ok(info) }) }],
  });
  const fixture = TestBed.createComponent(ConnectionPage);
  fixture.detectChanges();
  await fixture.whenStable();
  fixture.detectChanges();
  const terms = (fixture.nativeElement as HTMLElement).querySelectorAll('section[aria-labelledby="charter-heading"] dt');
  return Object.fromEntries(Array.from(terms).map((dt) => [dt.textContent!.trim(), dt.nextElementSibling!.textContent!.replace(/\s+/g, ' ').trim()]));
}

describe('The version on the connection page', () => {
  it('is the one this interface expects with Charter 0.2.0, which names no worktree', async () => {
    const rows = await rowsWith(CHARTER_0_2_0);
    expect(rows['Contract']).toMatch(/^0\.2\.0 ?as this interface expects$/);
    expect(Object.keys(rows)).toEqual(['Service', 'Contract', 'Packs contract']);
  });

  it('is compared with the one this interface was written for when Charter is another, and its worktree is shown', async () => {
    const rows = await rowsWith(CHARTER_RC_10);
    expect(rows['Contract']).toMatch(/^0\.2\.0-rc\.10 ?this interface was written for 0\.2\.0$/);
    expect(rows['Worktree']).toBe('c1417885aa801c11');
  });
});
