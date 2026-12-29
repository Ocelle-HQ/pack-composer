import { DestroyRef, Injectable, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Subject, switchMap } from 'rxjs';

import { CharterPort } from '../data-access/charter-port';
import type { IndexPack, OfferingPack, Pack, RegistrationPrecondition } from '../data-access/charter.models';
import { ok, unavailable } from '../data-access/result';
import { charterResource } from './charter-view';
import { followRegistration, packIdOf, registrationLabel, type RegistrationInHand, type RegistrationRequest } from './registration-follow';

export { registrationLabel, type RegistrationInHand, type RegistrationRequest } from './registration-follow';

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

/**
 * Registering packs through Charter: Open Packs' index for discovery, the
 * offering for what Charter already holds, and the one registration in hand,
 * followed from 202 to its end. Nothing is kept of earlier registrations:
 * that history is Charter's to offer.
 */
@Injectable()
export class RegistrationState {
  private readonly port = inject(CharterPort);
  private readonly requests = new Subject<{ request: RegistrationRequest; precondition: RegistrationPrecondition }>();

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
    // A stream is warranted here: a new request cancels following the previous one.
    this.requests
      .pipe(
        switchMap(({ request, precondition }) => followRegistration(this.port, request, precondition)),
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
}
