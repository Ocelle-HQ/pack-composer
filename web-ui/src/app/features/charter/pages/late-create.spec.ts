import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { provideSpartanHlm } from '@spartan-ng/helm/utils';

import { CharterPort } from '../data-access/charter-port';
import { ok } from '../data-access/result';
import { FixtureCharterPort } from '../testing';
import { NewActivationPage } from './new-activation.page';

@Component({ template: '' })
class Elsewhere {}

describe('An activation that Charter creates late', () => {
  let harness: RouterTestingHarness;
  /** Charter's answer that the activation is created. */
  let created: () => void;
  let arrive: (() => void) | undefined;

  const router = () => TestBed.inject(Router);

  beforeEach(async () => {
    arrive = undefined;
    const port = new FixtureCharterPort();
    let answer!: (result: Awaited<ReturnType<CharterPort['createActivation']>>) => void;
    const create = vi.spyOn(port, 'createActivation').mockReturnValue(new Promise((resolve) => (answer = resolve)));
    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          { path: 'new', component: NewActivationPage },
          { path: 'packs', component: Elsewhere },
          { path: 'slow', loadComponent: () => new Promise<typeof Elsewhere>((resolve) => (arrive = () => resolve(Elsewhere))) },
          { path: 'activations/:activationId', component: Elsewhere },
        ]),
        provideSpartanHlm(),
        { provide: CharterPort, useValue: port },
      ],
    });
    harness = await RouterTestingHarness.create('/new');
    await settle();
    const page = harness.fixture.nativeElement as HTMLElement;
    const button = Array.from(page.querySelectorAll('button')).find((b) => b.textContent?.trim() === 'Create activation');
    page.querySelector<HTMLInputElement>('input[type="checkbox"]')?.click();
    await settle();
    button!.click();
    await settle();
    expect(create).toHaveBeenCalledTimes(1);
    vi.spyOn(router(), 'navigate');
    created = () => answer(ok({ activationId: 'mine', revision: 'sha256:m', config: { schemaVersion: 2, packs: [] } }, 201));
  });

  async function settle(): Promise<void> {
    for (let i = 0; i < 3; i++) {
      harness.detectChanges();
      await harness.fixture.whenStable();
    }
  }

  it('does not take the person away from the page they went to', async () => {
    await harness.navigateByUrl('/packs');
    created();
    await settle();
    expect(router().navigate).not.toHaveBeenCalled();
  });

  it('does not take the person back while the page they asked for is still loading', async () => {
    const way = harness.navigateByUrl('/slow');
    await vi.waitFor(() => expect(arrive).toBeDefined());
    created();
    // Nothing is stable while a page is loading, so only let the answer through.
    await new Promise((resolve) => setTimeout(resolve));
    expect(router().navigate).not.toHaveBeenCalled();
    arrive!();
    await way;
    expect(router().url).toBe('/slow');
  });

  it('opens when the person has waited for it', async () => {
    created();
    await settle();
    expect(router().navigate).toHaveBeenCalledExactlyOnceWith(['/activations', 'mine']);
  });
});
