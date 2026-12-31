import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideSpartanHlm } from '@spartan-ng/helm/utils';

import { CharterPort } from '../data-access/charter-port';
import { refused } from '../data-access/result';
import { FixtureCharterPort } from '../testing';
import { PackPage } from './pack.page';

describe('A pack that Charter refused to show', () => {
  afterEach(() => TestBed.resetTestingModule());

  it('is shown once Charter allows it and the person asks again', async () => {
    let allowed = false;
    class Charter extends FixtureCharterPort {
      override pack(packId: string) {
        const answer = super.pack(packId);
        return allowed ? answer : Promise.resolve(refused({ title: 'Forbidden', status: 403, code: 'scope_missing' }));
      }
    }
    const port = new Charter();
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideSpartanHlm(), { provide: CharterPort, useValue: port }],
    });
    const fixture = TestBed.createComponent(PackPage);
    fixture.componentRef.setInput('packId', 'foundation');
    const settle = async () => {
      fixture.detectChanges();
      await fixture.whenStable();
      fixture.detectChanges();
    };
    await settle();
    const el = fixture.nativeElement as HTMLElement;
    const reads = () => port.calls.filter((c) => c.method === 'pack').length;
    expect(el.textContent).toContain('403 scope_missing');
    expect(reads()).toBe(1);

    allowed = true;
    const button = Array.from(el.querySelectorAll('button')).find((b) => b.textContent?.trim() === 'Read it again');
    expect(button).toBeDefined();
    button!.click();
    await settle();
    expect(reads()).toBe(2);
    expect(el.textContent).not.toContain('403 scope_missing');
    expect(el.textContent).toContain('sha256:p');
  });
});
