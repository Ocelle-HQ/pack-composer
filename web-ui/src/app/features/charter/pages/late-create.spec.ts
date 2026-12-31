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
  let fail: () => void;
  /** Whether the page of the new activation opens. */
  let opens: boolean;

  const router = () => TestBed.inject(Router);
  const page = () => harness.fixture.nativeElement as HTMLElement;
  const createButton = () => Array.from(page().querySelectorAll('button')).find((b) => b.textContent?.trim() === 'Create activation');

  beforeEach(async () => {
    arrive = undefined;
    opens = true;
    const port = new FixtureCharterPort();
    let answer!: (result: Awaited<ReturnType<CharterPort['createActivation']>>) => void;
    const create = vi.spyOn(port, 'createActivation').mockReturnValue(new Promise((resolve) => (answer = resolve)));
    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          { path: 'new', component: NewActivationPage },
          { path: 'packs', component: Elsewhere },
          {
            path: 'slow',
            loadComponent: () =>
              new Promise<typeof Elsewhere>((resolve, reject) => {
                arrive = () => resolve(Elsewhere);
                fail = () => reject(new Error('not loaded'));
              }),
          },
          { path: 'activations/:activationId', component: Elsewhere, canActivate: [() => opens] },
        ]),
        provideSpartanHlm(),
        { provide: CharterPort, useValue: port },
      ],
    });
    harness = await RouterTestingHarness.create('/new');
    await settle();
    page().querySelector<HTMLInputElement>('input[type="checkbox"]')?.click();
    await settle();
    createButton()!.click();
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
    TestBed.tick();
    expect(router().navigate).not.toHaveBeenCalled();
    arrive!();
    await way;
    expect(router().url).toBe('/slow');
  });

  it('is not created a second time while the page they asked for is still loading', async () => {
    const way = harness.navigateByUrl('/slow');
    await vi.waitFor(() => expect(arrive).toBeDefined());
    created();
    await new Promise((resolve) => setTimeout(resolve));
    TestBed.tick();
    expect(createButton()?.disabled).toBe(true);
    arrive!();
    await way;
  });

  it('opens after all when the page they asked for cannot be loaded, so that it is not created twice', async () => {
    const way = harness.navigateByUrl('/slow');
    await vi.waitFor(() => expect(arrive).toBeDefined());
    created();
    await new Promise((resolve) => setTimeout(resolve));
    TestBed.tick();
    expect(router().navigate).not.toHaveBeenCalled();
    fail();
    await expect(way).rejects.toThrow('not loaded');
    await settle();
    expect(router().navigate).toHaveBeenCalledExactlyOnceWith(['/activations', 'mine']);
  });

  it('opens when the person has waited for it', async () => {
    created();
    await settle();
    expect(router().navigate).toHaveBeenCalledExactlyOnceWith(['/activations', 'mine']);
  });

  it('is tried once when its page does not open, and then the page is free again', async () => {
    opens = false;
    created();
    await settle();
    expect(router().navigate).toHaveBeenCalledTimes(1);
    expect(router().url).toBe('/new');
    expect(createButton()?.disabled).toBe(false);
  });
});
