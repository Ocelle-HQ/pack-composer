import { TestBed } from '@angular/core/testing';
import {
  NavigationCancel,
  NavigationEnd,
  NavigationError,
  NavigationSkipped,
  Router,
  provideRouter,
  withComponentInputBinding,
} from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { provideSpartanHlm } from '@spartan-ng/helm/utils';
import { filter, firstValueFrom } from 'rxjs';

import { CHARTER_ROUTES } from './charter.routes';
import { CharterPort } from './data-access/charter-port';
import { ok } from './data-access/result';
import { FixtureCharterPort } from './testing';

const CREATE = 'New activation';

/** The feature with its real routes, opened at `address`. */
async function open(address: string) {
  const port = new FixtureCharterPort({
    activations: ok({ items: [{ activationId: 'new', revision: 'sha256:aaa' }] }),
    registerFromSource: ok({
      registrationId: 'R1',
      state: 'succeeded',
      packId: 'rust',
      acceptedAt: 't',
      result: {
        packId: 'rust',
        descriptorPackId: 'D-R',
        name: 'rust',
        version: '2.1.0',
        revision: 'sha256:r',
        registrationState: 'registered',
      },
    }),
  });
  TestBed.configureTestingModule({
    providers: [
      provideRouter(CHARTER_ROUTES, withComponentInputBinding()),
      provideSpartanHlm(),
      { provide: CharterPort, useValue: port },
    ],
  });
  const router = TestBed.inject(Router);
  const harness = await RouterTestingHarness.create();
  const page = () => harness.routeNativeElement as HTMLElement;
  const settle = async () => {
    await new Promise((resolve) => setTimeout(resolve, 0));
    await harness.fixture.whenStable();
  };
  await harness.navigateByUrl(address);
  await settle();

  const heading = () => page().querySelector('h1')?.textContent?.trim();
  const button = (name: string) =>
    Array.from(page().querySelectorAll('button')).find(
      (b) => (b.getAttribute('aria-label') ?? b.textContent?.trim()) === name,
    ) as HTMLButtonElement;
  /** Presses what leads to another page, and waits for the router to be done. */
  const leave = async (control: HTMLElement) => {
    const done = firstValueFrom(
      router.events.pipe(
        filter(
          (e) =>
            e instanceof NavigationEnd ||
            e instanceof NavigationSkipped ||
            e instanceof NavigationCancel ||
            e instanceof NavigationError,
        ),
      ),
    );
    control.click();
    await done;
    await settle();
  };
  const follow = (text: string) => {
    const link = Array.from(page().querySelectorAll('a')).find(
      (a) => a.textContent?.trim() === text,
    );
    expect(link).toBeDefined();
    return leave(link!);
  };
  /** The activations Charter was asked for. */
  const asked = () => port.calls.filter((c) => c.method === 'activation').map((c) => c.args[0]);
  return { port, page, settle, heading, button, leave, follow, asked };
}

describe('The addresses of activations', () => {
  afterEach(() => TestBed.resetTestingModule());

  it.each([
    ['new', '/activations/new'],
    ['-', '/activations/-'],
    ['-/new', '/activations/-%2Fnew'],
  ])('opens the activation called %s at %s', async (id, address) => {
    const at = await open(address);
    expect(at.heading()).toBe(id);
    expect(at.asked()).toEqual([id]);
    const router = TestBed.inject(Router);
    expect(router.serializeUrl(router.createUrlTree(['/activations', id]))).toBe(address);
  });

  it('opens the activation called new from the list', async () => {
    const at = await open('/activations');
    await at.follow('new');
    expect(at.heading()).toBe('new');
    expect(at.asked()).toEqual(['new']);
  });

  it('opens the activation called new once it is created', async () => {
    const at = await open('/activations');
    await at.follow(CREATE);
    const id = at.page().querySelector('input:not([type])') as HTMLInputElement;
    id.value = 'new';
    id.dispatchEvent(new Event('input'));
    (at.page().querySelector('input[type="checkbox"]') as HTMLInputElement).click();
    await at.settle();
    await at.leave(at.button('Create activation'));
    expect(at.heading()).toBe('new');
    expect(at.asked()).toEqual(['new']);
  });

  it('opens an artefact of the kind new under the activation called -', async () => {
    const at = await open('/activations/-/new/DIRECTIVE_001');
    const reads = at.port.calls.filter((c) => c.method === 'effectiveArtifact');
    expect(reads.map((c) => c.args)).toEqual([['-', 'new', 'DIRECTIVE_001']]);
  });

  it('opens the create page from the list', async () => {
    const at = await open('/activations');
    await at.follow(CREATE);
    expect(at.heading()).toBe(CREATE);
    expect(at.asked()).toEqual([]);
  });

  it('opens the create page from a finished registration', async () => {
    const at = await open('/register');
    const register = () => at.button('Register rust');
    for (let i = 0; i < 10 && (!register() || register().disabled); i++) await at.settle();
    register().click();
    await at.settle();
    await at.follow('Create an activation with it');
    expect(at.heading()).toBe(CREATE);
    expect(at.asked()).toEqual([]);
  });
});
