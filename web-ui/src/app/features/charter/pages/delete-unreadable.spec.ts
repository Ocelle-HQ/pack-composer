import { Component } from '@angular/core';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { provideSpartanHlm } from '@spartan-ng/helm/utils';

import type { ActivationList, Problem } from '../data-access/charter.models';
import { CharterPort } from '../data-access/charter-port';
import { ok, refused, unavailable, type Result } from '../data-access/result';
import { FixtureCharterPort, FIXTURES } from '../testing';
import { ActivationState } from '../state';
import { ActivationPage } from './activation.page';

type Answers = NonNullable<ConstructorParameters<typeof FixtureCharterPort>[0]>;

@Component({ template: '' })
class Elsewhere {}

const ID = 'my-project';
const REVISION = `sha256:${'5'.repeat(64)}`;
const LATER = `sha256:${'6'.repeat(64)}`;

/** Refusals of the read, as Charter 0.2.0-rc.10 answers them when the packs do not compose. */
const PACK_GONE: Problem = {
  title: 'Pack unreadable',
  status: 500,
  code: 'pack_unreadable',
  detail: 'The activation builds on cave-kitty, which no pack is configured as any more.',
};
const DEPENDENCY_GONE: Problem = { title: 'Pack dependency unknown', status: 500, code: 'pack_dependency_unknown', detail: 'pack `python` depends on a pack which no configured pack declares' };
const OUT_OF_RANGE: Problem = { title: 'Pack dependency out of range', status: 500, code: 'pack_dependency_out_of_range', detail: 'pack `rust` requires pack `foundation` in range `>=4.0,<5`' };
/** No such code: the status decides, not a list of codes. */
const UNKNOWN_CODE: Problem = { title: 'Something new', status: 500, code: 'invented_for_this_test' };
/** What Charter answers today for a stored document that does not decode. */
const INTERNAL: Problem = { title: 'Internal error', status: 500, code: 'internal_error' };
/** The contract names 422 beside 500 for such a document. */
const NOT_DECODED: Problem = { title: 'Activation invalid', status: 422, code: 'activation_invalid' };
const NOT_CURRENT: Problem = {
  title: 'Precondition Failed',
  status: 412,
  detail: `The activation '${ID}' is not at the revision the request names, or does not exist; read it again.`,
};

const listOf = (...items: ActivationList['items']): Result<ActivationList> => ok({ items, unreadable: [] });
const listed = (revision = REVISION) => listOf({ activationId: 'another', revision: LATER }, { activationId: ID, revision });

/** Every read of an activation whose packs do not compose is refused alike. */
const unread = (problem: Problem): Answers => ({
  activation: refused(problem),
  activationPacks: refused(problem),
  effectiveArtifacts: refused(problem),
  tensions: refused(problem),
  skipped: refused(problem),
});

describe('Deleting an activation Charter cannot read', () => {
  let answers: Answers;
  let port: FixtureCharterPort;
  let fixture: ComponentFixture<ActivationPage>;
  let el: HTMLElement;

  async function settle(): Promise<void> {
    for (let i = 0; i < 3; i++) {
      fixture.detectChanges();
      await fixture.whenStable();
    }
    fixture.detectChanges();
  }

  async function open(given: Answers, activationId = ID): Promise<void> {
    answers = given;
    port = new FixtureCharterPort(answers);
    TestBed.configureTestingModule({
      providers: [
        provideRouter([{ path: 'activations', component: Elsewhere }]),
        provideSpartanHlm(),
        { provide: CharterPort, useValue: port },
      ],
    });
    fixture = TestBed.createComponent(ActivationPage);
    el = fixture.nativeElement as HTMLElement;
    fixture.componentRef.setInput('activationId', activationId);
    await settle();
  }

  const buttonIn = (root: ParentNode, name: string) =>
    Array.from(root.querySelectorAll('button')).find((b) => b.textContent?.trim() === name);
  const deleteButton = () => buttonIn(el, 'Delete')!;
  const dialog = () => document.querySelector('hlm-alert-dialog-content');
  const calls = (method: string) => port.calls.filter((c) => c.method === method);
  const text = (node: Element | null) => (node?.textContent ?? '').replace(/\s+/g, ' ');

  async function press(button: HTMLButtonElement | undefined): Promise<void> {
    expect(button?.disabled).toBe(false);
    button!.click();
    await settle();
  }
  async function confirm(): Promise<void> {
    await press(deleteButton());
    await press(buttonIn(dialog()!, 'Delete'));
  }

  afterEach(() => TestBed.resetTestingModule());

  describe('that its list gives a revision for', () => {
    for (const problem of [PACK_GONE, DEPENDENCY_GONE, OUT_OF_RANGE, UNKNOWN_CODE, NOT_DECODED]) {
      it(`shows the revision and offers to delete (${problem.status} ${problem.code})`, async () => {
        await open({ ...unread(problem), activations: listed() });
        expect(text(el)).toContain(REVISION);
        expect(text(el)).toContain('Charter refused to read this activation');
        expect(deleteButton().disabled).toBe(false);
      });
    }

    it('says in the confirmation that it was not read, and names the revision', async () => {
      await open({ ...unread(PACK_GONE), activations: listed() });
      await press(deleteButton());
      expect(text(dialog())).toContain('Charter refused to read this activation');
      expect(text(dialog())).toContain(`the revision its list gives: ${REVISION}`);
      expect(text(dialog())).not.toContain('the revision this page read');
    });

    it('deletes once, at that revision, and leaves for the list', async () => {
      await open({ ...unread(PACK_GONE), activations: listed() });
      await confirm();
      expect(calls('deleteActivation').map((c) => c.args)).toEqual([[ID, `"${REVISION}"`]]);
      await vi.waitFor(() => expect(TestBed.inject(Router).url).toBe('/activations'));
    });

    it('sends nothing when the person cancels', async () => {
      await open({ ...unread(PACK_GONE), activations: listed() });
      await press(deleteButton());
      await press(buttonIn(dialog()!, 'Cancel'));
      expect(dialog()).toBeNull();
      expect(calls('deleteActivation')).toEqual([]);
    });

    it('asks for the list once, and keeps what it shows while both are read again', async () => {
      await open({ ...unread(PACK_GONE), activations: listed() });
      expect(calls('activations')).toHaveLength(1);
      buttonIn(el, 'Read again')!.click();
      fixture.detectChanges();
      TestBed.tick();
      fixture.detectChanges();
      expect(text(el)).toContain(REVISION);
      expect(deleteButton().disabled).toBe(false);
      await settle();
      expect(calls('activation')).toHaveLength(2);
      expect(calls('activations')).toHaveLength(2);
    });

    it('offers no other change', async () => {
      await open({ ...unread(PACK_GONE), activations: listed(), effectiveArtifacts: ok(FIXTURES.effective) });
      expect(deleteButton().disabled).toBe(false);
      const offered = ['Select', 'Unselect', 'Exclude', 'Reactivate', 'Apply', 'Save packs'];
      expect(offered.filter((name) => buttonIn(el, name)?.disabled === false)).toEqual([]);
    });
  });

  describe('that changed in the meantime', () => {
    it('deletes nothing, says so, and reads again when asked', async () => {
      await open({ ...unread(PACK_GONE), activations: listed(), deleteActivation: refused(NOT_CURRENT) });
      await confirm();
      expect(calls('deleteActivation')).toHaveLength(1);
      expect(text(el)).toContain("The activation is no longer at the revision Charter's list gave. Nothing was deleted.");
      expect(text(el)).not.toContain('since this page read it');

      const reads = calls('activation').length;
      const lists = calls('activations').length;
      answers.activations = listed(LATER);
      await press(buttonIn(el, 'Read it again'));
      expect(calls('activation')).toHaveLength(reads + 1);
      expect(calls('activations')).toHaveLength(lists + 1);
      expect(text(el)).toContain(LATER);
      expect(text(el)).not.toContain(REVISION);
      expect(text(el)).not.toContain('Nothing was deleted');
      expect(calls('deleteActivation')).toHaveLength(1);
    });

    it('keeps to the revision the confirmation showed when the list gives another one', async () => {
      await open({ ...unread(PACK_GONE), activations: listed() });
      await press(deleteButton());
      answers.activations = listed(LATER);
      buttonIn(el, 'Read again')!.click();
      await settle();
      expect(text(el)).toContain(LATER);
      expect(text(dialog())).toContain(REVISION);
      expect(text(dialog())).not.toContain(LATER);
      await press(buttonIn(dialog()!, 'Delete'));
      expect(calls('deleteActivation').map((c) => c.args)).toEqual([[ID, `"${REVISION}"`]]);
    });

    it('deletes nothing when the address moved on to another activation of the same revision', async () => {
      const both = listOf({ activationId: 'another', revision: REVISION }, { activationId: ID, revision: REVISION });
      await open({ ...unread(PACK_GONE), activations: both });
      await press(deleteButton());
      fixture.componentRef.setInput('activationId', 'another');
      await settle();
      expect(dialog()).toBeNull();
      expect(calls('deleteActivation')).toEqual([]);
    });

    it('shows that it is gone when that is what the next read says', async () => {
      await open({ ...unread(PACK_GONE), activations: listed(), deleteActivation: refused(NOT_CURRENT) });
      await confirm();
      answers.activation = refused({ title: 'Activation not found', status: 404, code: 'activation_not_found' });
      await press(buttonIn(el, 'Read it again'));
      expect(text(el)).not.toContain('Charter refused to read this activation');
      expect(text(el)).not.toContain(REVISION);
      expect(deleteButton().disabled).toBe(true);
    });

    it('takes the confirmation back when Charter reads it after all', async () => {
      await open({ ...unread(PACK_GONE), activations: listed() });
      await press(deleteButton());
      expect(text(dialog())).toContain('Charter refused to read this activation');
      delete answers.activation;
      buttonIn(el, 'Read again')!.click();
      await settle();
      expect(dialog()).toBeNull();
      expect(await fixture.debugElement.injector.get(ActivationState).deleteListed({ activationId: ID, revision: REVISION })).toBeNull();
      expect(calls('deleteActivation')).toEqual([]);
    });

    it('is not deleted for a target that names another activation', async () => {
      await open({ ...unread(PACK_GONE), activations: listed() });
      const state = fixture.debugElement.injector.get(ActivationState);
      expect(await state.deleteListed({ activationId: 'another', revision: REVISION })).toBeNull();
      expect(calls('deleteActivation')).toEqual([]);
    });

    const unsure: [string, Result<null>, string][] = [
      ['never came', unavailable('charter', 'socket hang up'), 'it is not known whether the write happened'],
      ['is a 500', refused(INTERNAL), 'Delete the activation was refused'],
    ];
    for (const [what, answer, words] of unsure) {
      it(`reads the list again when the answer to the delete ${what}`, async () => {
        await open({ ...unread(PACK_GONE), activations: listed(), deleteActivation: answer });
        await confirm();
        expect(text(el)).toContain(words);
        expect(calls('activations')).toHaveLength(2);
        expect(calls('deleteActivation')).toHaveLength(1);
      });
    }

    it('lets the person close the notice that it is not known whether it was deleted', async () => {
      await open({ ...unread(PACK_GONE), activations: listed(), deleteActivation: unavailable('charter', 'socket hang up') });
      await confirm();
      expect(buttonIn(el, 'Dismiss')).toBeDefined();
      const before = port.calls.length;
      await press(buttonIn(el, 'Dismiss'));
      expect(port.calls).toHaveLength(before);
      expect(text(el)).not.toContain('it is not known whether the write happened');
      expect(text(el)).toContain('Charter refused to read this activation');
    });

    it('is asked for once while the answer is awaited', async () => {
      await open({ ...unread(PACK_GONE), activations: listed() });
      const write = vi.spyOn(port, 'deleteActivation').mockReturnValue(new Promise(() => undefined));
      await press(deleteButton());
      buttonIn(dialog()!, 'Delete')!.click();
      await settle();
      expect(deleteButton().disabled).toBe(true);
      const state = fixture.debugElement.injector.get(ActivationState);
      void state.deleteListed({ activationId: ID, revision: REVISION });
      expect(write).toHaveBeenCalledTimes(1);
    });

    for (const late of [refused(NOT_CURRENT), ok(null)]) {
      it(`says and does nothing on the page of another activation when the answer comes late (${late.kind})`, async () => {
        await open({ ...unread(PACK_GONE), activations: listed() });
        let answer!: (result: Result<null>) => void;
        vi.spyOn(port, 'deleteActivation').mockReturnValue(new Promise((resolve) => (answer = resolve)));
        await press(deleteButton());
        buttonIn(dialog()!, 'Delete')!.click();
        fixture.detectChanges();
        fixture.componentRef.setInput('activationId', 'another');
        await settle();
        answer(late);
        await settle();
        expect(text(el)).toContain('another');
        expect(text(el)).not.toContain('Delete the activation');
        expect(text(el)).not.toContain('Nothing was deleted');
        expect(TestBed.inject(Router).url).toBe('/');
        expect(deleteButton().disabled).toBe(false);
      });
    }

    it('is an ordinary activation again once Charter reads it', async () => {
      await open({ ...unread(PACK_GONE), activations: listed() });
      for (const read of Object.keys(unread(PACK_GONE)) as (keyof Answers)[]) delete answers[read];
      await press(buttonIn(el, 'Read again'));
      expect(text(el)).not.toContain('Charter refused to read this activation');
      await confirm();
      expect(calls('deleteActivation').map((c) => c.args)).toEqual([[ID, '"sha256:etag"']]);
    });
  });

  describe('that cannot be deleted either', () => {
    const cases: [string, Result<ActivationList>, string][] = [
      ['its document does not decode', ok({ items: [], unreadable: [ID] }), 'gives no revision for it'],
      ['the list gives no revision', listOf({ activationId: ID }), 'gives no revision for it'],
      ['the list does not hold it', listOf({ activationId: 'another', revision: REVISION }), "Charter's list does not hold it"],
      ['the list is refused', refused({ title: 'Forbidden', status: 403, code: 'scope_missing' }), 'Charter refused to list the activations: Forbidden403 scope_missing'],
      ['the list cannot be had', unavailable('charter', 'ECONNREFUSED'), 'Charter is unavailable'],
    ];
    for (const [why, list, words] of cases) {
      it(`says so when ${why}`, async () => {
        await open({ ...unread(INTERNAL), activations: list });
        expect(text(el)).toContain(words);
        expect(deleteButton().disabled).toBe(true);
      });
    }

    it('says that it stays stored when there is no revision to delete it at', async () => {
      await open({ ...unread(INTERNAL), activations: ok({ items: [], unreadable: [ID] }) });
      expect(text(el)).toContain('It stays stored as it is.');
    });
  });

  describe('is announced in short, in the live region that was there before', () => {
    const live = () => el.querySelector('[aria-live="polite"]')!;
    const cases: [string, Result<ActivationList>, string][] = [
      ['it can be deleted', listed(), 'This activation can be deleted.'],
      ['it cannot be deleted', ok({ items: [], unreadable: [ID] }), 'This activation cannot be deleted here.'],
    ];
    for (const [what, list, words] of cases) {
      it(`when ${what}`, async () => {
        await open({ ...unread(PACK_GONE), activations: list });
        const region = live();
        expect(text(region).trim()).toBe(words);
        expect(region.querySelector('[role="alert"], section')).toBeNull();
        const said = region.querySelector('p');
        await press(buttonIn(el, 'Read again'));
        expect(live()).toBe(region);
        expect(region.querySelector('p')).toBe(said);
      });
    }

    it('not for a readable activation', async () => {
      await open({});
      expect(text(live()).trim()).toBe('');
    });
  });

  describe('is not offered', () => {
    const others: [string, Result<never>][] = [
      ...[401, 403, 404, 503].map((status): [string, Result<never>] => [`Charter answers ${status}`, refused({ title: 'Refused', status })]),
      ['Charter is unavailable', unavailable('charter', 'ECONNREFUSED')],
    ];
    for (const [when, answer] of others) {
      it(`when ${when}`, async () => {
        await open({ activation: answer, activations: listed() });
        expect(calls('activations')).toEqual([]);
        expect(deleteButton().disabled).toBe(true);
      });
    }

    it('for a readable activation, which is deleted at the entity tag of its read as before', async () => {
      await open({ activations: listed() });
      await press(deleteButton());
      expect(text(dialog())).toContain('Charter removes the stored activation at the revision this page read. Nothing else changes.');
      await press(buttonIn(dialog()!, 'Delete'));
      expect(calls('activations')).toEqual([]);
      expect(calls('deleteActivation').map((c) => c.args)).toEqual([[ID, '"sha256:etag"']]);
    });
  });
});
