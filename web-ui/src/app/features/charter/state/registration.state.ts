import { DestroyRef, Injectable, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { EMPTY, Subject, concat, defer, from, map, of, repeat, scan, switchMap, takeWhile, tap, timer } from 'rxjs';

import { CharterPort } from '../data-access/charter-port';
import type { IndexPack, OfferingPack, Pack, PackRegistrationStatus, PackSource, RegistrationPrecondition } from '../data-access/charter.models';
import { ok, unavailable, type Result } from '../data-access/result';
import { charterResource } from './charter-view';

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

/** What Charter holds under one pack id, with the revision the page read for it. */
export interface HeldPack {
  /**
   * From GET /packs/{id}, the same read as the revision; from the offering when
   * that read failed. A pack the offering names only as the root of a refused
   * closure then has its id alone.
   */
  readonly pack: Pick<Pack, 'packId'> & Partial<Pick<Pack, 'descriptorPackId' | 'version' | 'registrationState'>>;
  /** The stored revision, from GET /packs/{id}; null when it could not be read. */
  readonly revision: string | null;
  /** Why the revision could not be read: Charter's detail or title, or why it did not answer. */
  readonly unreadable?: string;
  /** Set when Charter refuses the closure that starts from this pack: its detail, else its code. */
  readonly refusedClosure?: string;
}

/**
 * What Charter holds against one index entry. A pack is the same one when id
 * and descriptor id agree; `elsewhere` names the other ids that hold the
 * entry's descriptor id.
 */
export type HeldMatch =
  | { kind: 'same'; held: HeldPack; compared: boolean; elsewhere: readonly string[] }
  | { kind: 'other'; held: HeldPack; elsewhere: readonly string[] }
  | { kind: 'elsewhere'; elsewhere: readonly string[] }
  | { kind: 'none' };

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

/** Matches an index entry against the holdings; when either side lacks a descriptor id, by pack id only. */
function matchHeld(entry: IndexPack, held: ReadonlyMap<string, HeldPack>): HeldMatch {
  const identity = entry.descriptor_pack_id;
  const h = held.get(entry.name);
  const elsewhere = identity
    ? [...held].filter(([id, other]) => id !== entry.name && other.pack.descriptorPackId === identity).map(([id]) => id)
    : [];
  if (!h) return elsewhere.length ? { kind: 'elsewhere', elsewhere } : { kind: 'none' };
  const compared = !!(identity && h.pack.descriptorPackId);
  return compared && h.pack.descriptorPackId !== identity
    ? { kind: 'other', held: h, elsewhere }
    : { kind: 'same', held: h, compared, elsewhere };
}

/** Whether Charter refused because its copy changed since the page read it (412): at the request, or once accepted. */
function isStale(result: Result<PackRegistrationStatus>): boolean {
  if (result.kind === 'refused') return result.status === 412;
  return result.kind === 'ok' && result.data.state === 'refused' && result.data.problem?.status === 412;
}

/**
 * The precondition a registration of this pack id names, from what the page
 * shows Charter holds: replace only at the revision read, or create only if
 * none is held. Null when the pack is held but its revision could not be read:
 * then nothing is sent.
 */
export function preconditionFor(packId: string, held: ReadonlyMap<string, HeldPack>): RegistrationPrecondition | null {
  const h = held.get(packId);
  if (!h) return { ifNoneMatch: '*' };
  return h.revision ? { ifMatch: `"${h.revision}"` } : null;
}

export function registrationLabel(request: RegistrationRequest): string {
  const what = request.dryRun ? 'Preview' : 'Registration';
  if (request.via === 'archive') return `${what} of ${request.packId} from ${request.fileName}`;
  const s = request.source;
  const where = s.kind === 'filesystem' ? s.path : s.kind === 'git' ? `${s.url} ${s.ref ?? ''}`.trim() : s.url;
  return `${what} of ${s.packId} from ${s.kind} ${where ?? ''}`.trim();
}

/**
 * Registering packs through Charter: Open Packs' index for discovery, the
 * offering for what Charter already holds, and the one registration in hand,
 * followed from 202 to its end. Nothing is kept of earlier registrations:
 * that history is Charter's to offer.
 */
@Injectable()
export class RegistrationState {
  private readonly port = inject(CharterPort);
  /** What to send and follow; null when there is nothing to follow. */
  private readonly requests = new Subject<{ request: RegistrationRequest; precondition: RegistrationPrecondition } | null>();

  readonly index = charterResource({
    params: () => true,
    load: () => this.port.openPacksIndex(),
    isEmpty: (a) => a.index.packs.length === 0,
  });
  /**
   * What Charter holds: the offering, then the stored revision of each pack it
   * lists and of each refused closure's root, which a replacement names in
   * If-Match. One read, so that reading the offering again
   * reads the revisions again, even when the ids are the same.
   */
  private readonly holdings = charterResource({
    params: () => true,
    load: async () => {
      const offering = await this.port.offering();
      if (offering.kind !== 'ok') return offering;
      // A held pack whose closure Charter refuses is not among the packs, only a closure's root.
      const listed = new Map<string, OfferingPack | undefined>(offering.data.packs.map((p) => [p.packId, p]));
      const closures = new Map<string, string | undefined>();
      for (const c of offering.data.refusedClosures ?? []) {
        if (!c.root) continue;
        closures.set(c.root, c.detail || c.code);
        if (!listed.has(c.root)) listed.set(c.root, undefined);
      }
      const held = await Promise.all(
        [...listed].map(async ([packId, offered]): Promise<[string, HeldPack]> => {
          const stored = await this.port.pack(packId);
          const refusedClosure = closures.get(packId);
          const held: HeldPack =
            stored.kind === 'ok'
              ? { pack: stored.data, revision: stored.data.revision, refusedClosure }
              : {
                  pack: offered ?? { packId },
                  revision: null,
                  unreadable: stored.kind === 'refused' ? stored.problem.detail || stored.problem.title : stored.reason,
                  refusedClosure,
                };
          return [packId, held];
        }),
      );
      return ok(new Map(held));
    },
  });
  /** How reading the holdings stands, for the page to say. */
  readonly holdingsView = this.holdings.view;

  readonly inHand = signal<RegistrationInHand | null>(null);
  readonly busy = computed(() => this.inHand()?.following ?? false);
  /** A registration can be sent once what Charter holds is known and not being read again, and none is being followed. */
  readonly canSubmit = computed(() => !this.busy() && this.held() !== null && !this.holdings.view().refreshing);

  /**
   * How reading what Charter holds stands after a stale refusal. The refusal
   * itself starts that read and nothing is sent during one, so once none is
   * under way, it is in. A pack that nothing would be sent for is unread.
   */
  readonly afterStale = computed<'unread' | 'reading' | 'read'>(() => {
    const held = this.held();
    if (!held || !preconditionFor(this.inHand()?.packId ?? '', held)) return 'unread';
    return this.holdings.view().refreshing ? 'reading' : 'read';
  });

  /** What Charter holds, by pack id, with the revision read; null while that is not known. */
  readonly held = computed<ReadonlyMap<string, HeldPack> | null>(() => {
    const v = this.holdings.view();
    return v.status === 'ready' ? (v.data ?? null) : null;
  });

  /** How the holdings match each index entry, by entry name; null while either is not known. */
  readonly matches = computed<ReadonlyMap<string, HeldMatch> | null>(() => {
    const held = this.held();
    const index = this.index.view().data;
    return held && index ? new Map(index.index.packs.map((p) => [p.name, matchHeld(p, held)])) : null;
  });

  constructor() {
    // A stream is warranted here: one request, then the status read one at a
    // time, a second after each answer, until it ends; a new request cancels
    // following the previous one.
    this.requests
      .pipe(
        switchMap((next) => {
          if (!next) return EMPTY;
          const { request, precondition } = next;
          const base = { label: registrationLabel(request), dryRun: request.dryRun, packId: packIdOf(request) };
          return from(this.send(request, precondition)).pipe(
            switchMap((accepted) => {
              const first = of<RegistrationInHand>({ ...base, result: accepted, following: !isTerminal(accepted), stale: isStale(accepted) });
              if (isTerminal(accepted) || accepted.kind !== 'ok') return first;
              const id = accepted.data.registrationId;
              let last: RegistrationInHand | null = { ...base, result: accepted, following: true };
              const polls = defer(() => timer(POLL_MS).pipe(switchMap(() => from(this.port.registration(id))))).pipe(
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
        }),
        takeUntilDestroyed(inject(DestroyRef)),
      )
      .subscribe((inHand) => {
        this.inHand.set(inHand);
        const finished = !inHand.following && inHand.result?.kind === 'ok' && inHand.result.data.state === 'succeeded';
        if ((finished && !inHand.dryRun) || inHand.stale) this.holdings.reload();
      });
  }

  /**
   * Sends a registration with the precondition what the page shows implies:
   * a held pack is replaced only at the revision read; any other is created
   * only if Charter still holds none under its id.
   */
  submit(request: RegistrationRequest): void {
    // The revisions shown are about to change: nothing is sent on them.
    if (this.holdings.view().refreshing) return;
    const base = { label: registrationLabel(request), dryRun: request.dryRun, packId: packIdOf(request) };
    const held = this.held();
    const precondition = held ? preconditionFor(base.packId, held) : null;
    if (precondition === null) {
      this.requests.next(null);
      this.inHand.set({
        ...base,
        following: false,
        unsent: true,
        result: unavailable('charter', 'What Charter holds under this id could not be read, so a registration could replace it unseen. Nothing was sent. Check what the page shows now, then try again.'),
      });
      this.holdings.reload();
      return;
    }
    this.inHand.set({ ...base, result: null, following: true });
    this.requests.next({ request, precondition });
  }

  /** Reads what Charter holds again, at the person's request: after a stale refusal, or when it could not be read. */
  reread(): void {
    this.holdings.reload();
  }

  private send(request: RegistrationRequest, precondition: RegistrationPrecondition): Promise<Result<PackRegistrationStatus>> {
    return request.via === 'source'
      ? this.port.registerFromSource(request.source, request.dryRun, precondition)
      : this.port.registerFromArchive(request.packId, request.archive, request.contentType, request.dryRun, precondition);
  }
}

function packIdOf(request: RegistrationRequest): string {
  return request.via === 'source' ? request.source.packId : request.packId;
}
