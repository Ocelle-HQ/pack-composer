import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideSpartanHlm } from '@spartan-ng/helm/utils';

import { CharterPort } from '../data-access/charter-port';
import { PINNED_CONTRACT_VERSION } from '../data-access/charter.models';
import { ok } from '../data-access/result';
import { FIXTURES, FixtureCharterPort } from '../testing';
import { ConnectionPage } from './connection.page';

/** What the page says of the contract of a Charter that names this version. */
async function contractRowWith(contractVersion: string): Promise<string | undefined> {
  const port = new FixtureCharterPort({ info: ok({ ...FIXTURES.info, contractVersion }) });
  TestBed.configureTestingModule({ providers: [provideRouter([]), provideSpartanHlm(), { provide: CharterPort, useValue: port }] });
  const fixture = TestBed.createComponent(ConnectionPage);
  fixture.detectChanges();
  await fixture.whenStable();
  fixture.detectChanges();
  const terms = Array.from((fixture.nativeElement as HTMLElement).querySelectorAll('dt'));
  return terms.find((dt) => dt.textContent?.trim() === 'Contract')?.nextElementSibling?.textContent?.replace(/\s+/g, ' ').trim();
}

describe('The contract on the connection page', () => {
  it('is the one this interface expects with Charter 0.3.0', async () => {
    // Written out: this is the release the interface was tried with.
    expect(await contractRowWith('0.3.0')).toMatch(/^0\.3\.0 ?as this interface expects$/);
  });

  it('is set against the version this interface was written for when Charter names another', async () => {
    expect(await contractRowWith('0.2.0-rc.10')).toMatch(new RegExp(`^0.2.0-rc.10 ?this interface was written for ${PINNED_CONTRACT_VERSION}$`));
  });
});
