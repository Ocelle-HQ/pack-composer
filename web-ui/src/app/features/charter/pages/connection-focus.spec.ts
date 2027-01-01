import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideSpartanHlm } from '@spartan-ng/helm/utils';

import { CharterPort } from '../data-access/charter-port';
import type { ServiceInfo } from '../data-access/charter.models';
import { ok, unavailable, type Result } from '../data-access/result';
import { FIXTURES, FixtureCharterPort } from '../testing';
import { ConnectionPage } from './connection.page';

/** Describes itself once. The test answers the reads after that. */
class LaterSilentCharter extends FixtureCharterPort {
  letThrough: ((answer: Result<ServiceInfo>) => void) | null = null;
  private described = false;

  override info(): Promise<Result<ServiceInfo>> {
    if (this.described) return new Promise((resolve) => (this.letThrough = resolve));
    this.described = true;
    return Promise.resolve(ok(FIXTURES.info));
  }
}

describe('ConnectionPage, read again', () => {
  it('has the focus on "Try again" when Charter does not answer and took the focused link away', async () => {
    const port = new LaterSilentCharter();
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideSpartanHlm(), { provide: CharterPort, useValue: port }],
    });
    const fixture = TestBed.createComponent(ConnectionPage);
    const el = fixture.nativeElement as HTMLElement;
    document.body.append(el);
    const settle = async () => {
      for (let i = 0; i < 3; i++) {
        fixture.detectChanges();
        await new Promise((resolve) => setTimeout(resolve));
      }
    };
    await settle();
    Array.from(el.querySelectorAll('button')).find((b) => b.textContent?.trim() === 'Read again')!.click();
    await settle();
    const link = Array.from(el.querySelectorAll('a')).find((a) => a.textContent?.trim() === 'Browse the offering')!;
    link.focus();

    port.letThrough!(unavailable('charter', 'down'));
    await settle();
    expect(link.isConnected).toBe(false);
    expect(document.activeElement?.textContent?.trim()).toBe('Try again');
    el.remove();
  });
});
