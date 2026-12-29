import { TestBed } from '@angular/core/testing';

import { CharterPort } from '../data-access/charter-port';
import type { PackRegistrationStatus } from '../data-access/charter.models';
import { ok, refused, unavailable, type Result } from '../data-access/result';
import { FixtureCharterPort } from '../testing';
import { RegistrationState } from './registration.state';

type Answer = Result<PackRegistrationStatus>;

const PENDING = ok<PackRegistrationStatus>({ registrationId: 'R1', state: 'pending', packId: 'foundation', acceptedAt: 't' }, 202);
const UPLOAD = { via: 'archive', packId: 'foundation', archive: new Blob(['x']), contentType: 'application/gzip', fileName: 'f.tar.gz', dryRun: false } as const;
const statusReads = (port: FixtureCharterPort) => port.calls.filter((c) => c.method === 'registration').length;

describe('following a registration in the page state', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => {
    vi.useRealTimers();
    TestBed.resetTestingModule();
  });

  /** The state after an upload was sent to a Charter that gives this answer to every status read. */
  async function sent(registration: Answer) {
    const port = new FixtureCharterPort({ registration });
    TestBed.configureTestingModule({ providers: [RegistrationState, { provide: CharterPort, useValue: port }] });
    const state = TestBed.inject(RegistrationState);
    // Let the offering and the held revisions be read first.
    for (let i = 0; i < 4; i++) {
      TestBed.tick();
      await vi.advanceTimersByTimeAsync(0);
    }
    state.submit(UPLOAD);
    await vi.advanceTimersByTimeAsync(0);
    return { port, state };
  }

  it('stops after five status reads in a row without an answer', async () => {
    const { port, state } = await sent(unavailable('charter', 'blip'));
    await vi.advanceTimersByTimeAsync(4000);
    expect(state.inHand()).toMatchObject({ following: true, result: PENDING, note: expect.stringContaining('still following') });
    await vi.advanceTimersByTimeAsync(1000);
    expect(state.inHand()).toMatchObject({
      following: false,
      result: { kind: 'unavailable', reason: 'blip' },
      note: expect.stringContaining('did not answer 5 status reads in a row'),
    });
    await vi.advanceTimersByTimeAsync(10_000);
    expect(statusReads(port)).toBe(5);
  });

  it('stops after ten minutes, with the last status Charter gave', async () => {
    const { port, state } = await sent(PENDING);
    await vi.advanceTimersByTimeAsync(599_000);
    expect(state.inHand()).toMatchObject({ following: true, result: PENDING });
    await vi.advanceTimersByTimeAsync(1000);
    expect(state.inHand()).toMatchObject({ following: false, result: PENDING, note: expect.stringContaining('after ten minutes') });
    await vi.advanceTimersByTimeAsync(10_000);
    expect(statusReads(port)).toBe(600);
  });

  it('stops at a status read that Charter refuses, with its problem', async () => {
    const answer = refused({ title: 'Not Found', status: 404, code: 'registration_unknown' });
    const { port, state } = await sent(answer);
    await vi.advanceTimersByTimeAsync(1000);
    expect(state.inHand()).toMatchObject({ following: false, result: answer });
    await vi.advanceTimersByTimeAsync(10_000);
    expect(statusReads(port)).toBe(1);
  });

  it('takes a 412 to a status read for a changed pack', async () => {
    const { state } = await sent(refused({ title: 'Precondition Failed', status: 412 }));
    await vi.advanceTimersByTimeAsync(1000);
    expect(state.inHand()).toMatchObject({ following: false, stale: true });
  });
});
