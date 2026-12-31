import { TestBed } from '@angular/core/testing';

import { CharterPort } from '../data-access/charter-port';
import type { PackRegistrationStatus } from '../data-access/charter.models';
import { ok, refused, type Result } from '../data-access/result';
import { FixtureCharterPort } from '../testing';
import { RegistrationState } from './registration.state';

type Resolve = (answer: Result<PackRegistrationStatus>) => void;

/** Longer than the pause between two status reads. */
const LONG = 10_000;
/** A pack Charter holds, at a revision that cannot be read. */
const UNREADABLE = 'python';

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
  const port = new FixtureCharterPort();
  const pack = port.pack.bind(port);
  port.pack = (id) =>
    id === UNREADABLE
      ? Promise.resolve(refused({ title: 'Internal error', status: 500 }))
      : pack(id);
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
  // Dry runs: the end of one does not make the page read what Charter holds again.
  const submit = (packId: string) =>
    state.submit({
      via: 'source',
      source: { kind: 'filesystem', packId, path: packId },
      dryRun: true,
    });
  return { state, sent, accept, reads, submit, pass };
}

type Following = Awaited<ReturnType<typeof setup>>;

/** Each brings the registration of `earlier` to one stage and returns how its late answer arrives. */
const STAGES: [string, (f: Following) => Promise<() => void>][] = [
  [
    'waiting for acceptance',
    async ({ accept }) => {
      return () => accept.get('earlier')!(status('earlier', 'pending'));
    },
  ],
  [
    'in the middle of a status read',
    async ({ accept, reads, pass }) => {
      accept.get('earlier')!(status('earlier', 'pending'));
      await pass(LONG);
      expect(reads.at(-1)!.id).toBe('R-earlier');
      return () => reads.at(-1)!.answer(status('earlier', 'succeeded'));
    },
  ],
  [
    'between two status reads',
    async ({ accept, reads, pass }) => {
      accept.get('earlier')!(status('earlier', 'pending'));
      await pass(LONG);
      expect(reads.at(-1)!.id).toBe('R-earlier');
      reads.at(-1)!.answer(status('earlier', 'pending'));
      await pass();
      return () => undefined;
    },
  ],
];

describe('A registration the page refuses to send', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => {
    vi.useRealTimers();
  });

  it.each(STAGES)('stays on screen when an earlier one is %s', async (_, reach) => {
    const following = await setup();
    const { state, sent, accept, reads, submit, pass } = following;
    // While a registration is followed, a late answer and time do lead to a read and a new state.
    submit('control');
    await pass();
    const asked = state.inHand();
    accept.get('control')!(status('control', 'pending'));
    await pass(LONG);
    expect(reads.map((r) => r.id)).toEqual(['R-control']);
    expect(state.inHand()).not.toBe(asked);
    reads[0].answer(status('control', 'succeeded'));
    await pass();

    submit('earlier');
    await pass();
    const arriveLate = await reach(following);
    const readsBefore = reads.length;
    const earlier = state.inHand();
    expect(state.busy()).toBe(true);

    submit(UNREADABLE);
    const refusal = state.inHand();
    expect(refusal).not.toBe(earlier);
    expect(sent).toEqual(['control', 'earlier']);

    arriveLate();
    await pass(LONG);
    const further = reads.slice(readsBefore);
    for (const read of further) read.answer(status('earlier', 'succeeded'));
    await pass(LONG);
    expect(state.inHand()).toBe(refusal);
    expect(further.map((r) => r.id)).toEqual([]);
  });
});
