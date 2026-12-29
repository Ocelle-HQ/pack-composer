import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { provideSpartanHlm } from '@spartan-ng/helm/utils';
import type { MockInstance } from 'vitest';

import { CharterPort } from '../data-access/charter-port';
import { ok, refused, unavailable, type Result } from '../data-access/result';
import { ActivationState } from '../state';
import { FixtureCharterPort } from '../testing';
import { ActivationPage } from './activation.page';

@Component({ template: '' })
class Elsewhere {}

const ONE = '/activations/one';
const TWO = '/activations/two';
const THREE = '/activations/three';

const NOT_CURRENT = refused({ title: 'Precondition Failed', status: 412, detail: 'Read it again.' });
const LOCKED = refused({ title: 'Artifact locked', status: 409, code: 'artifact_locked' });
const FAILED = refused({ title: 'Internal error', status: 500, code: 'internal_error' });
const NO_ANSWER = unavailable('charter', 'socket hang up');
const GONE = refused({ title: 'Activation not found', status: 404, code: 'activation_not_found' });
const UNREADABLE = refused({ title: 'Pack unreadable', status: 500, code: 'pack_unreadable' });

/** One activation's page is open, a change is sent from it, and Charter answers when the test says so. */
describe('The answer to a change of an activation that comes late', () => {
  let port: FixtureCharterPort;
  let harness: RouterTestingHarness;
  /** The unanswered deletes, in the order they were sent. */
  let answers: ((result: Result<null>) => void)[];
  let answerSelect: (result: Awaited<ReturnType<CharterPort['selectArtifact']>>) => void;
  /** Lets the page that is slow to load arrive. */
  let arrive: () => void;
  /** The navigations the page asks for by itself; the address follows only later. */
  let leaves: MockInstance<Router['navigate']>;

  async function settle(): Promise<void> {
    for (let i = 0; i < 3; i++) {
      harness.detectChanges();
      await harness.fixture.whenStable();
    }
    harness.detectChanges();
  }
  async function goTo(url: string): Promise<void> {
    await harness.navigateByUrl(url);
    await settle();
  }

  async function open(given: ConstructorParameters<typeof FixtureCharterPort>[0] = {}): Promise<void> {
    port = new FixtureCharterPort(given);
    answers = [];
    vi.spyOn(port, 'deleteActivation').mockImplementation((...args) => {
      port.calls.push({ method: 'deleteActivation', args });
      return new Promise((resolve) => answers.push(resolve));
    });
    vi.spyOn(port, 'selectArtifact').mockReturnValue(new Promise((resolve) => (answerSelect = resolve)));
    TestBed.configureTestingModule({
      providers: [
        provideRouter(
          [
            { path: 'activations', component: Elsewhere },
            { path: 'packs', component: Elsewhere },
            { path: 'slow', loadComponent: () => new Promise<typeof Elsewhere>((resolve) => (arrive = () => resolve(Elsewhere))) },
            { path: 'activations/:activationId', component: ActivationPage },
          ],
          withComponentInputBinding(),
        ),
        provideSpartanHlm(),
        { provide: CharterPort, useValue: port },
      ],
    });
    leaves = vi.spyOn(TestBed.inject(Router), 'navigate');
    harness = await RouterTestingHarness.create();
    await goTo(ONE);
  }

  const buttonIn = (root: ParentNode | null, name: string) =>
    Array.from(root?.querySelectorAll('button') ?? []).find((b) => b.textContent?.trim() === name);
  const page = () => harness.fixture.nativeElement as HTMLElement;
  const text = () => (page().textContent ?? '').replace(/\s+/g, ' ');
  const readsOf = (id: string) => port.calls.filter((c) => c.method === 'activation' && c.args[0] === id).length;
  const deletesOf = (id: string) => port.calls.filter((c) => c.method === 'deleteActivation' && c.args[0] === id).length;

  async function press(button: HTMLButtonElement | undefined): Promise<void> {
    expect(button?.disabled).toBe(false);
    button!.click();
    await settle();
  }
  /** Sends the delete of the activation in view and leaves it unanswered. */
  async function askToDelete(): Promise<void> {
    await press(buttonIn(page(), 'Delete'));
    await press(buttonIn(document.querySelector('hlm-alert-dialog-content'), 'Delete'));
    expect(text()).toContain('Asking Charter…');
  }
  async function charterAnswers(result: Result<null>, which = 0): Promise<void> {
    answers[which](result);
    await settle();
  }

  afterEach(() => TestBed.resetTestingModule());

  /** Each answer but a done delete, with the words that tell it. */
  const failures: [string, Result<never>, string][] = [
    ['a stale revision', NOT_CURRENT, 'The activation changed since this page read it. Nothing was written.'],
    ['a refusal', LOCKED, 'Delete the activation was refused'],
    ['a failure in Charter', FAILED, 'Delete the activation was refused'],
    ['no answer', NO_ANSWER, 'it is not known whether the write happened'],
  ];

  for (const [what, answer, words] of failures) {
    it(`is not told on the page of another activation, but on its own when the person is there again (${what})`, async () => {
      await open();
      await askToDelete();
      await goTo(TWO);
      const reads = readsOf('two');
      await charterAnswers(answer);
      expect(text()).not.toContain('Delete the activation');
      expect(text()).not.toContain(words);
      expect(readsOf('two')).toBe(reads);

      const before = readsOf('one');
      await goTo(ONE);
      expect(text()).toContain(words);
      expect(readsOf('one')).toBe(before + 1);
      expect(text()).not.toContain('Asking Charter…');
      expect(buttonIn(page(), 'Delete')!.disabled).toBe(false);
    });
  }

  it('does not take the person away from another activation when the delete is done', async () => {
    await open();
    await askToDelete();
    await goTo(TWO);
    await charterAnswers(ok(null, 204));
    expect(leaves).not.toHaveBeenCalled();
    expect(text()).not.toContain('Delete the activation');
    vi.spyOn(port, 'activation').mockResolvedValue(GONE);

    await goTo(ONE);
    expect(leaves).not.toHaveBeenCalled();
    expect(text()).toContain('Delete the activation: done');
    expect(text()).toContain('Activation not found');
  });

  it('does not take the person away when the delete is done before the page has drawn the other activation', async () => {
    await open();
    await askToDelete();
    const deleted = answers[0];
    await TestBed.inject(Router).navigateByUrl(TWO);
    deleted(ok(null, 204));
    // Let the answer through, but no drawing: that waits for a timer or a frame.
    for (let i = 0; i < 20; i++) await Promise.resolve();
    expect(leaves).not.toHaveBeenCalled();
    expect(page().querySelector('h1')?.textContent).toBe('one');
    await settle();
    expect(leaves).not.toHaveBeenCalled();
    expect(page().querySelector('h1')?.textContent).toBe('two');
  });

  it('does not take the person away from another page when the delete is done', async () => {
    await open();
    await askToDelete();
    await goTo('/packs');
    await charterAnswers(ok(null, 204));
    expect(leaves).not.toHaveBeenCalled();
  });

  it('does not take the person back while the page they asked for is still loading', async () => {
    await open();
    await askToDelete();
    const way = harness.navigateByUrl('/slow');
    await vi.waitFor(() => expect(arrive).toBeDefined());
    // Nothing is stable while a page is loading, so only let the answer through.
    answers[0](ok(null, 204));
    await new Promise((resolve) => setTimeout(resolve));
    expect(leaves).not.toHaveBeenCalled();
    arrive();
    await way;
    expect(TestBed.inject(Router).url).toBe('/slow');
  });

  it('tells a done change that is no delete on its own page only', async () => {
    await open();
    await press(buttonIn(page(), 'Select'));
    await goTo(TWO);
    answerSelect(ok({ revision: 'sha256:b', applied: [], cleared: [], skipped: {}, warnings: [] }));
    await settle();
    expect(text()).not.toContain(': done');
    await goTo(ONE);
    expect(text()).toContain('Select agent_profile generic-agent: done');
  });

  it('is told once: it is gone when the person leaves its activation after reading it', async () => {
    await open();
    await askToDelete();
    await goTo(TWO);
    await charterAnswers(NOT_CURRENT);
    await goTo(ONE);
    expect(text()).toContain('Nothing was written');
    await goTo(TWO);
    await goTo(ONE);
    expect(text()).not.toContain('Nothing was written');
  });

  for (const first of ['one', 'two']) {
    it(`leaves the other activation free, and tells there only what was asked there (${first} is answered first)`, async () => {
      await open();
      await askToDelete();
      await goTo(TWO);
      expect(text()).not.toContain('Asking Charter…');
      await askToDelete();
      const answerOne = () => charterAnswers(NO_ANSWER, 0);
      const answerTwo = async () => {
        await charterAnswers(NOT_CURRENT, 1);
        expect(text()).toContain('Nothing was written');
        expect(text()).not.toContain('Asking Charter…');
      };
      if (first === 'one') {
        await answerOne();
        expect(text()).toContain('Asking Charter…');
        expect(text()).not.toContain('Delete the activation');
        await answerTwo();
      } else {
        await answerTwo();
        await answerOne();
        expect(text()).toContain('Nothing was written');
      }
      expect(text()).not.toContain('it is not known');
      await goTo(ONE);
      expect(text()).toContain('it is not known whether the write happened');
    });
  }

  it('is kept for each activation, whichever the person visits first', async () => {
    await open();
    await askToDelete();
    await goTo(TWO);
    await askToDelete();
    await goTo(THREE);
    await charterAnswers(NO_ANSWER, 0);
    await charterAnswers(NOT_CURRENT, 1);
    expect(text()).not.toContain('Delete the activation');
    await goTo(TWO);
    expect(text()).toContain('Nothing was written');
    expect(text()).not.toContain('it is not known');
    await goTo(ONE);
    expect(text()).toContain('it is not known whether the write happened');
    expect(text()).not.toContain('Nothing was written');
  });

  it('is never asked for by a confirmation that was opened for another activation', async () => {
    await open();
    await press(buttonIn(page(), 'Delete'));
    expect(document.querySelector('hlm-alert-dialog-content')?.textContent).toContain('Delete activation one?');
    await goTo(TWO);
    expect(document.querySelector('hlm-alert-dialog-content')).toBeNull();
    expect(deletesOf('two')).toBe(0);
  });

  describe('while the person has come back to its activation', () => {
    it('is awaited there, and nothing else can be sent for it, whatever was asked of another one', async () => {
      await open();
      await askToDelete();
      await goTo(TWO);
      await askToDelete();
      await goTo(ONE);
      expect(text()).toContain('Asking Charter…');
      expect(buttonIn(page(), 'Delete')!.disabled).toBe(true);
      const state = harness.routeDebugElement!.injector.get(ActivationState);
      void state.perform({ type: 'delete' });
      expect(deletesOf('one')).toBe(1);
    });

    it('is told there without another read when nothing can have changed', async () => {
      await open();
      await askToDelete();
      await goTo(TWO);
      await goTo(ONE);
      const reads = readsOf('one');
      await charterAnswers(NOT_CURRENT);
      expect(text()).toContain('Nothing was written');
      expect(readsOf('one')).toBe(reads);
    });

    it('is told there, and the activation is read again when it may have changed', async () => {
      await open();
      await askToDelete();
      await goTo(TWO);
      await goTo(ONE);
      const reads = readsOf('one');
      await charterAnswers(NO_ANSWER);
      expect(text()).toContain('it is not known whether the write happened');
      expect(readsOf('one')).toBe(reads + 1);
      expect(text()).not.toContain('Asking Charter…');
    });

    it('leads to the list when the delete is done, as without the detour', async () => {
      await open();
      await askToDelete();
      await goTo(TWO);
      await goTo(ONE);
      await charterAnswers(ok(null, 204));
      expect(leaves.mock.calls).toEqual([[['/activations']]]);
    });
  });

  describe('for an activation Charter cannot read', () => {
    const unread = { activation: UNREADABLE, activations: ok({ items: ['one', 'two'].map((activationId) => ({ activationId, revision: `sha256:${activationId}` })) }) };

    it('leaves the other one free', async () => {
      await open(unread);
      await askToDelete();
      await goTo(TWO);
      expect(buttonIn(page(), 'Delete')!.disabled).toBe(false);
    });

    it('is told when the person is there again', async () => {
      await open(unread);
      await askToDelete();
      await goTo(TWO);
      await charterAnswers(NOT_CURRENT);
      expect(text()).not.toContain('Nothing was deleted');
      await goTo(ONE);
      expect(text()).toContain('Nothing was deleted');
      expect(text()).not.toContain('Asking Charter…');
      expect(buttonIn(page(), 'Delete')!.disabled).toBe(false);
    });

    it('does not take the person away from another page when the delete is done', async () => {
      await open(unread);
      await askToDelete();
      await goTo('/packs');
      await charterAnswers(ok(null, 204));
      expect(leaves).not.toHaveBeenCalled();
    });
  });
});
