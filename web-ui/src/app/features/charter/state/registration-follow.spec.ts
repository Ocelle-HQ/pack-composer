import { TestBed } from '@angular/core/testing';

import { CharterPort } from '../data-access/charter-port';
import type { PackRegistrationStatus, Problem } from '../data-access/charter.models';
import { ok, refused, unavailable, type Result } from '../data-access/result';
import { FixtureCharterPort } from '../testing';
import { followRegistration, type RegistrationEnd, type RegistrationInHand } from './registration-follow';
import { RegistrationState } from './registration.state';

type Answer = Result<PackRegistrationStatus>;

const PENDING = ok<PackRegistrationStatus>({ registrationId: 'R1', state: 'pending', packId: 'foundation', acceptedAt: 't' }, 202);
const status = (state: string, problem?: Problem) =>
  ok<PackRegistrationStatus>({ registrationId: 'R1', state, packId: 'foundation', acceptedAt: 't', problem });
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
      end: 'noAnswer',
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
    expect(state.inHand()).toMatchObject({ following: false, end: 'noAnswer', result: PENDING, note: expect.stringContaining('after ten minutes') });
    await vi.advanceTimersByTimeAsync(10_000);
    expect(statusReads(port)).toBe(600);
  });

  it('ends without an answer at a status read that Charter refuses, with its problem', async () => {
    const answer = refused({ title: 'Not Found', status: 404, code: 'registration_unknown' });
    const { port, state } = await sent(answer);
    await vi.advanceTimersByTimeAsync(1000);
    expect(state.inHand()).toMatchObject({ following: false, end: 'noAnswer', result: answer });
    await vi.advanceTimersByTimeAsync(10_000);
    expect(statusReads(port)).toBe(1);
  });

  it('does not take a 412 to a status read for a changed pack', async () => {
    const { port, state } = await sent(refused({ title: 'Precondition Failed', status: 412 }));
    const before = port.calls.filter((c) => c.method === 'offering').length;
    await vi.advanceTimersByTimeAsync(1000);
    TestBed.tick();
    await vi.advanceTimersByTimeAsync(0);
    expect(state.inHand()).toMatchObject({ following: false, stale: false });
    expect(port.calls.filter((c) => c.method === 'offering')).toHaveLength(before);
  });
});

describe('followRegistration', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  /** Everything said while a registration is followed for longer than ten minutes. */
  async function follow(answers: { request?: Answer; status?: Answer }) {
    const port = new FixtureCharterPort({ registerFromArchive: answers.request ?? PENDING, registration: answers.status });
    const said: RegistrationInHand[] = [];
    const following = followRegistration(port, UPLOAD, { ifNoneMatch: '*' }).subscribe((h) => said.push(h));
    await vi.advanceTimersByTimeAsync(700_000);
    expect(following.closed).toBe(true);
    return said;
  }

  const refusal = (code: number) => refused({ title: 'Refused', status: code });

  const requests: [string, Answer, RegistrationEnd][] = [
    ['is accepted as succeeded', status('succeeded'), 'succeeded'],
    ['is accepted as refused', status('refused'), 'refused'],
    ...[400, 401, 403, 404, 409, 412, 422, 503].map((code): [string, Answer, RegistrationEnd] => [`is refused with ${code}`, refusal(code), 'refused']),
    ...[500, 501, 502, 504, 507].map((code): [string, Answer, RegistrationEnd] => [`is answered ${code}`, refusal(code), 'noAnswer']),
    ['goes unanswered', unavailable('charter', 'blip'), 'noAnswer'],
  ];
  for (const [what, answer, end] of requests) {
    it(`ends as ${end} when the request ${what}`, async () => {
      const said = await follow({ request: answer });
      expect(said).toHaveLength(1);
      expect(said[0]).toMatchObject({ following: false, end, accepted: answer.kind === 'ok', result: answer });
    });
  }

  const statuses: [string, Answer, RegistrationEnd, number][] = [
    ['says succeeded', status('succeeded'), 'succeeded', 1],
    ['says refused', status('refused'), 'refused', 1],
    ...[401, 403, 404, 412, 500, 502, 503].map((code): [string, Answer, RegistrationEnd, number] => [`is refused with ${code}`, refusal(code), 'noAnswer', 1]),
    ['goes unanswered five times in a row', unavailable('charter', 'blip'), 'noAnswer', 5],
    ['says running for ten minutes', status('running'), 'noAnswer', 601],
  ];
  for (const [what, answer, end, later] of statuses) {
    it(`ends as ${end} when the status read ${what}`, async () => {
      const said = await follow({ status: answer });
      expect(said).toHaveLength(1 + later);
      for (const h of said.slice(0, -1)) {
        expect(h.following).toBe(true);
        expect(h.end).toBeUndefined();
      }
      expect(said.at(-1)).toMatchObject({ following: false, end, accepted: true, result: answer });
    });
  }

  const changed: [string, { request?: Answer; status?: Answer }, boolean][] = [
    ['to the request', { request: refusal(412) }, true],
    ['in a refused status', { status: status('refused', { title: 'Refused', status: 412 }) }, true],
    ['to a status read', { status: refusal(412) }, false],
  ];
  for (const [where, answers, stale] of changed) {
    it(`${stale ? 'takes' : 'does not take'} a 412 ${where} for a changed pack`, async () => {
      expect((await follow(answers)).at(-1)?.stale).toBe(stale);
    });
  }

  it('sends nothing until it is subscribed to', () => {
    const port = new FixtureCharterPort();
    const following = followRegistration(port, UPLOAD, { ifNoneMatch: '*' });
    expect(port.calls).toEqual([]);
    following.subscribe().unsubscribe();
    expect(port.calls.map((c) => c.method)).toEqual(['registerFromArchive']);
  });
});
