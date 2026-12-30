import { TestBed } from '@angular/core/testing';

import type { ArtifactEnvelope } from '../data-access/charter.models';
import { titleOf } from '../pages/artifact.page';
import { ArtifactBody } from './artifact-body';

/** Answers as the examples of the contract at 0.2.0 give them. */
const DIRECTIVE: ArtifactEnvelope = {
  kind: 'directive', id: 'GUARD', packId: 'qa', completeness: 'complete',
  directive: { id: 'GUARD', title: 'Guard the gate', intent: 'Guard it.' },
};
const MISSION_TYPE: ArtifactEnvelope = {
  kind: 'mission_type', id: 'research', packId: 'core', completeness: 'complete',
  missionType: { id: 'research', title: 'Research', steps: [{ id: 'question', title: 'Ask the question' }, { id: 'methodology', title: 'Choose the method' }] },
};
const guard = (kind: string, pack: string, id: string) => ({ guard: 'review-ready', pack: 'flow-base', blocking: true, source: { kind, pack, id } });
/** The lifecycle a mission type references, as Charter answers it under an activation in the contract's scenario of the effective definition. */
const LIFECYCLE = {
  ref: 'wp', pack: 'flow-base', id: 'wp', title: 'Work package', initial: 'planned',
  states: [
    { id: 'planned', title: 'Planned', terminal: false },
    { id: 'doing', title: 'Doing', terminal: false },
    { id: 'done', title: 'Done', terminal: true, outcome: 'complete' },
    { id: 'dropped', title: 'Dropped', terminal: true, incorporation: 'excluded' },
  ],
  transitions: [
    { from: 'planned', to: 'doing', event: 'claim', guards: [guard('step_enhancement', 'flow-gate', 'gate')], actions: [] },
    { from: 'doing', to: 'done', event: 'next', guards: [guard('lifecycle', 'flow-base', 'wp'), { ...guard('mission_type', 'flow-base', 'flow'), blocking: false, config: '{"carrier":"notes.yaml"}' }], actions: [] },
    { from: 'planned', to: 'dropped', event: 'drop', guards: [], actions: [] },
  ],
};
const WITH_LIFECYCLE = { ...MISSION_TYPE, missionType: { ...(MISSION_TYPE['missionType'] as object), workPackageLifecycle: LIFECYCLE } } as ArtifactEnvelope;
/** The read of a profile under an activation: its standing, the profile and more, in one answer. */
const PROFILE = {
  activationId: 'project', revision: 'sha256:3f1b', governanceFingerprint: 'sha256:9e8d', completeness: 'complete',
  kind: 'agent_profile', artifactId: 'java-jenny', packId: 'baseline', state: 'active', required: false, policy: 'open', reason: 'selected',
  agentProfile: { profileId: 'java-jenny', name: 'Java Jenny', role: 'implementer' },
  lineage: [{ profileId: 'implementer-ivan' }],
  governance: [{ kind: 'directive', artifactId: 'DIRECTIVE_010' }],
} as unknown as ArtifactEnvelope;
/** What Charter answers when it cannot read the shard that says where the item comes from. */
const DIAGNOSTICS = [{ code: 'node_attribution_indeterminate', detail: 'The shard main.graph.yaml cannot be read.' }];

function render(envelope: ArtifactEnvelope): HTMLElement {
  const fixture = TestBed.createComponent(ArtifactBody);
  fixture.componentRef.setInput('envelope', envelope);
  fixture.detectChanges();
  return fixture.nativeElement as HTMLElement;
}

function without(envelope: ArtifactEnvelope, member: string): ArtifactEnvelope {
  return Object.fromEntries(Object.entries(envelope).filter(([k]) => k !== member)) as ArtifactEnvelope;
}

const headingsOf = (el: HTMLElement) => Array.from(el.querySelectorAll('h2')).map((h) => h.textContent?.trim());
const stepsOf = (el: HTMLElement) => Array.from(el.querySelectorAll('app-mission-type-definition ol > li')).map((li) => li.textContent?.replace(/\s+/g, ' ').trim());
const lastSectionOf = (el: HTMLElement) => Array.from(el.querySelectorAll('section')).at(-1)?.textContent;
const STEPS = ['1questionAsk the question', '2methodologyChoose the method'];

describe('The body of an item', () => {
  for (const envelope of [DIRECTIVE, MISSION_TYPE]) {
    it(`of the kind ${envelope.kind} is the same whether or not Charter calls the answer complete`, () => {
      expect(render(envelope).innerHTML).toBe(render(without(envelope, 'completeness')).innerHTML);
    });
  }

  it('stands under the name of its kind, and a mission type has its steps laid out', () => {
    expect(headingsOf(render(DIRECTIVE))).toEqual(['Directive']);
    expect(headingsOf(render(MISSION_TYPE))).toContain('Mission type');
    expect(stepsOf(render(MISSION_TYPE))).toEqual(STEPS);
  });

  it('has the lifecycle a mission type references laid out once, below its steps', () => {
    const el = render(WITH_LIFECYCLE);
    expect(headingsOf(el)).toEqual(['Steps, in the order Charter gives', 'Lifecycle', 'Mission type']);
    expect(el.textContent).not.toContain('names no lifecycle');
    expect(el.textContent).not.toContain('Work package lifecycle');
    const text = el.querySelector('[aria-labelledby="mt-lifecycle-heading"]')?.textContent?.replace(/\s+/g, ' ');
    // A state with its outcome, and an edge with its guard and where that comes from.
    expect(text).toMatch(/Id ?done ?Title ?Done ?Terminal ?true ?Outcome ?complete/);
    expect(text).toContain('notes.yaml');
    expect(text).toMatch(/From ?planned ?To ?doing ?Event ?claim ?Guards ?Guard ?review-ready.*?Kind ?step_enhancement ?Pack ?flow-gate ?Id ?gate/);
  });

  it('says that Charter names no lifecycle when a mission type references none', () => {
    const el = render(MISSION_TYPE);
    expect(headingsOf(el)).not.toContain('Lifecycle');
    expect(el.textContent).toContain("Charter's answer names no lifecycle for this mission type.");
  });

  it('comes first, and what the kind does not name follows it', () => {
    const el = render(PROFILE);
    expect(headingsOf(el)).toEqual(['Agent profile', 'Governance it links to', "Also in Charter's answer"]);
    expect(el.querySelector('section')?.textContent).toContain('Java Jenny');
    expect(lastSectionOf(el)).toContain('implementer-ivan');
  });

  it("does not say again what the page's header says", () => {
    const text = render(PROFILE).textContent;
    for (const word of ['sha256:3f1b', 'sha256:9e8d', 'Reason', 'Policy', 'Completeness']) expect(text).not.toContain(word);
  });

  it('is followed by nothing when the rest of the answer is empty', () => {
    expect(headingsOf(render({ ...PROFILE, lineage: [] }))).toEqual(['Agent profile', 'Governance it links to']);
  });

  it('is followed by a member of the name of a standing when the answer is no standing, as in a pack', () => {
    const el = render({ ...DIRECTIVE, policy: 'open' });
    expect(headingsOf(el)).toEqual(['Directive', "Also in Charter's answer"]);
    expect(lastSectionOf(el)).toContain('open');
  });

  for (const envelope of [DIRECTIVE, MISSION_TYPE]) {
    it(`of the kind ${envelope.kind} keeps its heading, layout and title beside a member nobody knows`, () => {
      const known = render(envelope);
      const newcomer = { title: 'Not the title of the item', note: 'New in a later Charter.' };
      for (const answer of [{ ...envelope, newcomer }, { newcomer, ...envelope }] as ArtifactEnvelope[]) {
        const el = render(answer);
        expect(headingsOf(el)).toEqual([...headingsOf(known), "Also in Charter's answer"]);
        expect(stepsOf(el)).toEqual(stepsOf(known));
        expect(lastSectionOf(el)).toContain('New in a later Charter.');
        expect(titleOf(answer)).toBe(titleOf(envelope));
      }
    });
  }

  it('is preceded by the word when Charter calls the answer other than complete, and the rest is shown', () => {
    const el = render({ ...DIRECTIVE, completeness: 'partial', diagnostics: DIAGNOSTICS });
    expect(el.firstElementChild?.textContent?.trim()).toBe('Charter calls this answer partial, not complete.');
    expect(headingsOf(el)).toEqual(['Directive', "Also in Charter's answer"]);
    expect(el.textContent).toContain('The shard main.graph.yaml cannot be read.');
  });

  it("says a word for completeness that nobody knows as Charter's, and keeps the layout", () => {
    const el = render({ ...MISSION_TYPE, completeness: 'abridged' });
    expect(el.textContent).toContain('Charter calls this answer abridged, not complete.');
    expect(stepsOf(el)).toEqual(STEPS);
  });

  it('has no word on completeness when Charter says none', () => {
    expect(render(without(DIRECTIVE, 'completeness')).textContent).not.toContain('complete');
  });

  it('is the whole answer when it has no member of the name of its kind', () => {
    const answer: ArtifactEnvelope = { kind: 'field_note', id: 'N1', packId: 'qa', note: { text: 'Mind the gap.' }, place: 'Platform 9' };
    const el = render(answer);
    expect(headingsOf(el)).toEqual(['Content']);
    expect(el.textContent).toContain('Mind the gap.');
    expect(el.textContent).toContain('Platform 9');
  });

  it('gives the page its title, or its name where the kind has no title', () => {
    expect(titleOf(DIRECTIVE)).toBe('Guard the gate');
    expect(titleOf(PROFILE)).toBe('Java Jenny');
  });
});
