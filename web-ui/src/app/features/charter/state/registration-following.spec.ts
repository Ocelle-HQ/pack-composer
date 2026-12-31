import { TestBed } from '@angular/core/testing';

import { CharterPort } from '../data-access/charter-port';
import type { PackRegistrationStatus } from '../data-access/charter.models';
import { ok, type Result } from '../data-access/result';
import { FixtureCharterPort } from '../testing';
import { RegistrationState } from './registration.state';

type Answer = Result<PackRegistrationStatus>;
type Resolve = (answer: Answer) => void;

/** Longer than the pause between two status reads. */
const LONG = 10_000;

const status = (packId: string, state: 'pending' | 'succeeded') =>
  ok<PackRegistrationStatus>(
    { registrationId: `R-${packId}`, packId, state, acceptedAt: 't' },
    202,
  );

/** A state whose submissions and status reads the test answers by hand. */
async function setup() {
  const sent: string[] = [];
  const accept = new Map<string, Resolve>();
  const reads: { id: string; answer: Resolve }[] = [];
  const port = new FixtureCharterPort({ offering: ok({ packs: [], refusedClosures: [] }) });
  port.registerFromSource = (source) => {
    sent.push(source.packId);
    return new Promise((resolve) => accept.set(source.packId, resolve));
  };
  port.registration = (id) => new Promise((answer) => reads.push({ id, answer }));
  TestBed.configureTestingModule({
    providers: [RegistrationState, { provide: CharterPort, useValue: port }],
  });
  const state = TestBed.inject(RegistrationState);
  const pass = (ms = 0) => vi.advanceTimersByTimeAsync(ms);
  for (let i = 0; i < 10 && !state.canSubmit(); i++) {
    TestBed.tick();
    await pass();
  }
  expect(state.canSubmit()).toBe(true);
  const submit = (packId: string) =>
    state.submit({
      via: 'source',
      source: { kind: 'filesystem', packId, path: packId },
      dryRun: false,
    });
  const readIds = () => reads.map((r) => r.id);
  return { state, sent, accept, reads, readIds, submit, pass };
}

type Following = Awaited<ReturnType<typeof setup>>;

/** Each brings A to one stage and returns how to release A's late answer, if one is pending. */
const STAGES: [string, (f: Following) => Promise<(() => void) | undefined>][] = [
  [
    'not yet accepted',
    async ({ state, accept, readIds }) => {
      expect(state.inHand()).toMatchObject({ following: true, result: null });
      expect(readIds()).toEqual([]);
      return () => accept.get('a')!(status('a', 'pending'));
    },
  ],
  [
    'between status reads',
    async ({ state, accept, reads, readIds, pass }) => {
      accept.get('a')!(status('a', 'pending'));
      await pass(LONG);
      expect(readIds()).toEqual(['R-a']);
      reads[0].answer(status('a', 'pending'));
      await pass();
      expect(state.inHand()).toMatchObject({ packId: 'a', following: true });
      expect(readIds()).toEqual(['R-a']);
      return undefined;
    },
  ],
  [
    'in the middle of a status read',
    async ({ accept, reads, readIds, pass }) => {
      accept.get('a')!(status('a', 'pending'));
      await pass(LONG);
      expect(readIds()).toEqual(['R-a']);
      return () => reads[0].answer(status('a', 'pending'));
    },
  ],
];

describe('RegistrationState following', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => {
    vi.useRealTimers();
  });

  it.each(STAGES)('follows only the new registration when the earlier is %s', async (_, reach) => {
    const following = await setup();
    const { state, sent, accept, reads, readIds, submit, pass } = following;
    submit('a');
    await pass();
    const releaseLate = await reach(following);
    const readsOfA = readIds().length;

    submit('b');
    await pass();
    expect(sent).toEqual(['a', 'b']);
    expect(state.inHand()).toMatchObject({ packId: 'b', following: true, result: null });
    await pass(LONG);
    expect(readIds()).toHaveLength(readsOfA);

    accept.get('b')!(status('b', 'pending'));
    await pass(LONG);
    expect(readIds().slice(readsOfA)).toEqual(['R-b']);
    reads.at(-1)!.answer(status('b', 'succeeded'));
    await pass();
    const end = { packId: 'b', following: false, result: { data: { state: 'succeeded' } } };
    expect(state.inHand()).toMatchObject(end);

    releaseLate?.();
    await pass(LONG);
    expect(state.inHand()).toMatchObject(end);
    expect(readIds().slice(readsOfA)).toEqual(['R-b']);
  });
});
