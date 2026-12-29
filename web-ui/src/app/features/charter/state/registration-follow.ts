import { EMPTY, concat, defer, from, map, of, repeat, scan, switchMap, takeWhile, tap, timer, type Observable } from 'rxjs';

import type { CharterPort } from '../data-access/charter-port';
import type { PackRegistrationStatus, PackSource, RegistrationPrecondition } from '../data-access/charter.models';
import type { Result } from '../data-access/result';

/** What the person asks Charter to register. */
export type RegistrationRequest =
  | { via: 'source'; source: PackSource; dryRun: boolean }
  | { via: 'archive'; packId: string; archive: Blob; contentType: string; fileName: string; dryRun: boolean };

/** The registration in hand: what was asked, and the latest answer about it. */
export interface RegistrationInHand {
  readonly label: string;
  readonly dryRun: boolean;
  readonly packId: string;
  /** The latest answer: Charter's status, its refusal of the request, or unavailability. */
  readonly result: Result<PackRegistrationStatus> | null;
  /** Whether the page is still following the status. */
  readonly following: boolean;
  /** Charter refused the request because its copy changed since the page read it (412). */
  readonly stale?: boolean;
  /** Nothing was sent to Charter; the result's reason says why. */
  readonly unsent?: boolean;
  /** A word on how following stands, when it is not plain. */
  readonly note?: string;
}

const POLL_MS = 1000;
const MAX_POLLS = 600;
/** Status reads in a row that may go unanswered before the page stops following. */
const MAX_MISSES = 5;
const TERMINAL = new Set(['succeeded', 'refused']);

/** Whether an answer at acceptance ends the registration in hand. */
export function isTerminal(result: Result<PackRegistrationStatus>): boolean {
  return result.kind !== 'ok' || TERMINAL.has(result.data.state);
}

/** Whether a status read ends following: a final state, a refusal, or too many unanswered reads. */
function endsFollowing(result: Result<PackRegistrationStatus>, misses: number): boolean {
  if (result.kind === 'ok') return TERMINAL.has(result.data.state);
  if (result.kind === 'refused') return true;
  return misses >= MAX_MISSES;
}

/** Whether Charter refused because its copy changed since the page read it (412): at the request, or once accepted. */
function isStale(result: Result<PackRegistrationStatus>): boolean {
  if (result.kind === 'refused') return result.status === 412;
  return result.kind === 'ok' && result.data.state === 'refused' && result.data.problem?.status === 412;
}

export function registrationLabel(request: RegistrationRequest): string {
  const what = request.dryRun ? 'Preview' : 'Registration';
  if (request.via === 'archive') return `${what} of ${request.packId} from ${request.fileName}`;
  const s = request.source;
  const where = s.kind === 'filesystem' ? s.path : s.kind === 'git' ? `${s.url} ${s.ref ?? ''}`.trim() : s.url;
  return `${what} of ${s.packId} from ${s.kind} ${where ?? ''}`.trim();
}

export function packIdOf(request: RegistrationRequest): string {
  return request.via === 'source' ? request.source.packId : request.packId;
}

/**
 * Sends one registration and follows it: one request, then the status read one
 * at a time, a second after each answer, until it ends. Nothing is sent again.
 */
export function followRegistration(
  port: CharterPort,
  request: RegistrationRequest,
  precondition: RegistrationPrecondition,
): Observable<RegistrationInHand> {
  const base = { label: registrationLabel(request), dryRun: request.dryRun, packId: packIdOf(request) };
  return from(send(port, request, precondition)).pipe(
    switchMap((accepted) => {
      const first = of<RegistrationInHand>({ ...base, result: accepted, following: !isTerminal(accepted), stale: isStale(accepted) });
      if (isTerminal(accepted) || accepted.kind !== 'ok') return first;
      const id = accepted.data.registrationId;
      let last: RegistrationInHand | null = { ...base, result: accepted, following: true };
      const polls = defer(() => timer(POLL_MS).pipe(switchMap(() => from(port.registration(id))))).pipe(
        repeat(MAX_POLLS),
        scan((acc, result) => ({ result, misses: result.kind === 'unavailable' ? acc.misses + 1 : 0 }), {
          result: accepted as Result<PackRegistrationStatus>,
          misses: 0,
        }),
        takeWhile(({ result, misses }) => !endsFollowing(result, misses), true),
        map(({ result, misses }): RegistrationInHand => {
          const done = endsFollowing(result, misses);
          // A status read that goes unanswered is not the end: the job runs on in Charter.
          const keep = result.kind === 'unavailable' && !done && last?.result ? last.result : result;
          const note =
            result.kind === 'unavailable'
              ? done
                ? `Charter did not answer ${misses} status reads in a row; this page stopped following. The registration may still finish: read the offering.`
                : 'Charter did not answer the last status read; still following.'
              : undefined;
          return { ...base, result: keep, following: !done, note, stale: isStale(keep) };
        }),
        tap((inHand) => (last = inHand)),
      );
      const giveUp = defer(() =>
        last?.following
          ? of<RegistrationInHand>({
              ...last,
              following: false,
              note: 'This page stopped following after ten minutes; the registration may still finish. Read the offering.',
            })
          : EMPTY,
      );
      return concat(first, polls, giveUp);
    }),
  );
}

function send(port: CharterPort, request: RegistrationRequest, precondition: RegistrationPrecondition): Promise<Result<PackRegistrationStatus>> {
  return request.via === 'source'
    ? port.registerFromSource(request.source, request.dryRun, precondition)
    : port.registerFromArchive(request.packId, request.archive, request.contentType, request.dryRun, precondition);
}
