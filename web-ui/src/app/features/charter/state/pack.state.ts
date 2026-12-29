import { Injectable, computed, effect, inject, signal, untracked } from '@angular/core';

import { CharterPort } from '../data-access/charter-port';
import type { ArtifactPage, ArtifactSummary, Pack } from '../data-access/charter.models';
import { ok, type Ok, type Result } from '../data-access/result';
import { charterResource } from './charter-view';
import { isReading, mayDiffer } from './may-differ';
import { pagedList } from './paged-list';

/** One pack: its record, presets, document, and its artefacts by kind. */
@Injectable()
export class PackState {
  private readonly port = inject(CharterPort);
  private readonly packId = signal<string | undefined>(undefined);
  /** The latest read of a pack itself, which may be under way. */
  private latest: { packId: string; answer: Promise<Result<Pack>> } | undefined;
  /** The answers that gave a pack, since its view does not hold the fingerprint. */
  private readonly answers = new WeakMap<Pack, Ok<Pack>>();
  /** The pack that was shown when a first page was asked for. */
  private readonly shownBefore = new WeakMap<ArtifactPage, Pack>();
  /** The read of the pack that a first page is compared with, made once for each. */
  private readonly readsFor = new WeakMap<ArtifactPage, Promise<Result<Pack>>>();
  /** Whether a first page and the pack shown may be of different revisions, once that is known. */
  private readonly found = signal<{ page: Ok<ArtifactPage>; pack: Pack; differ: boolean } | null>(null);
  /** The kind the artefact list shows; empty for every kind. */
  readonly kind = signal('');

  readonly pack = charterResource({ params: () => this.packId(), load: (id) => this.readPack(id) });
  readonly presets = charterResource({
    params: () => this.packId(),
    load: (id) => this.port.packPresets(id),
    isEmpty: (p) => p.items.length === 0,
  });
  readonly document = charterResource({ params: () => this.packId(), load: (id) => this.port.packDocument(id) });
  readonly kinds = charterResource({ params: () => true, load: () => this.port.kinds() });

  readonly artifacts = pagedList<{ packId: string; kind: string }, ArtifactSummary, ArtifactPage>({
    params: () => {
      const id = this.packId();
      return id === undefined ? undefined : { packId: id, kind: this.kind() };
    },
    load: (p, cursor) => this.readArtifacts(p.packId, p.kind, cursor),
    startedOver: () => this.reloadAround(),
    follow: ({ packId }, first) => this.sameRevision(packId, first),
  });

  /** The kinds Charter lists as artefacts, for the filter. */
  readonly artifactKinds = computed(() =>
    (this.kinds.view().data?.kinds ?? []).filter((k) => k.artifact).map((k) => k.kind),
  );

  /** Whether the list and the pack shown above it may be of different revisions. */
  readonly revisions = mayDiffer(this.packId, () => {
    const pack = this.pack.view();
    if (isReading(pack) || isReading(this.artifacts.view())) return 'reading';
    const page = this.artifacts.firstPage();
    if (!page || !pack.data) return 'unknown';
    const found = this.found();
    if (found?.page !== page || found.pack !== pack.data) return 'reading';
    return found.differ ? 'differ' : 'same';
  });

  constructor() {
    effect(() => {
      const packId = this.packId();
      const pack = this.pack.view();
      const page = this.artifacts.firstPage();
      if (!packId || !page || !pack.data || isReading(pack) || isReading(this.artifacts.view())) return;
      untracked(() => void this.compare(packId, page, pack.data!));
    });
  }

  select(packId: string): void {
    this.packId.set(packId);
  }

  reloadAll(): void {
    this.reloadAround();
    this.artifacts.reload();
  }

  /** Reads again all but the list of artefacts. */
  private reloadAround(): void {
    this.pack.reload();
    this.presets.reload();
    this.document.reload();
  }

  private readPack(packId: string): Promise<Result<Pack>> {
    const answer = this.port.pack(packId).then((result) => {
      if (result.kind === 'ok') this.answers.set(result.data, result);
      return result;
    });
    this.latest = { packId, answer };
    return answer;
  }

  private async readArtifacts(packId: string, kind: string, cursor?: string): Promise<Result<ArtifactPage>> {
    const shown = untracked(this.pack.view).data;
    const result = await this.port.packArtifacts(packId, kind || undefined, cursor);
    if (result.kind === 'ok' && shown) this.shownBefore.set(result.data, shown);
    return result;
  }

  /** Finds out whether the list that begins with `page` and the pack shown may be of different revisions. */
  private async compare(packId: string, page: Ok<ArtifactPage>, pack: Pack): Promise<void> {
    const conclude = (differ: boolean) => {
      // Another list or another answer came meanwhile, and is compared on its own.
      if (this.artifacts.firstPage() === page && this.pack.view().data === pack) this.found.set({ page, pack, differ });
    };
    const fingerprint = this.answers.get(pack)?.fingerprint;
    if (fingerprint && fingerprint === page.fingerprint) return conclude(false);
    const before = this.shownBefore.get(page.data) === pack;
    // Read side by side, only fingerprints can tell which was first.
    if (!before && !(fingerprint && page.fingerprint)) return conclude(false);
    const now = await this.readFor(packId, page);
    // The same revision before and after the page, or at its moment, is that of the page.
    const known = now.kind === 'ok' && (before || now.fingerprint === page.fingerprint);
    conclude(!known || now.data.revision !== pack.revision);
  }

  /**
   * The check that a later page is of the same revision as the first. The
   * fingerprint covers every pack Charter holds: the same one proves that
   * nothing changed, and after another one the revision of this pack decides.
   */
  private sameRevision(packId: string, first: Ok<ArtifactPage>): (later: Ok<ArtifactPage>) => Promise<Result<boolean>> {
    const begunWith = this.revisionOf(packId, first);
    let { fingerprint } = first;
    let revision: string | undefined;
    return async (later) => {
      if (fingerprint && later.fingerprint === fingerprint) return ok(true);
      // Facts read since then can still be of the state that the first page is of.
      revision ??= (await begunWith) ?? (await this.latestFor(packId, first))?.data.revision;
      if (revision === undefined) return ok(false);
      const now = await this.readPack(packId);
      if (now.kind !== 'ok') return now;
      if (now.data.revision !== revision) return ok(false);
      fingerprint = later.fingerprint;
      return ok(true);
    };
  }

  /** The revision that a first page is of; undefined when no read of the pack can be tied to that page. */
  private async revisionOf(packId: string, first: Ok<ArtifactPage>): Promise<string | undefined> {
    const now = await this.readFor(packId, first);
    if (now.kind !== 'ok') return undefined;
    const apart = first.fingerprint && now.fingerprint && now.fingerprint !== first.fingerprint;
    return apart ? undefined : now.data.revision;
  }

  /** The pack for a first page: the latest read when it has the fingerprint of the page, otherwise a new one. */
  private readFor(packId: string, first: Ok<ArtifactPage>): Promise<Result<Pack>> {
    // A new one is asked for at once: later, Charter's fingerprint would have moved on.
    const read = async () => (await this.latestFor(packId, first)) ?? this.readPack(packId);
    const answer = this.readsFor.get(first.data) ?? read();
    this.readsFor.set(first.data, answer);
    return answer;
  }

  /** The latest read of the pack, if it has the fingerprint of the page. */
  private async latestFor(packId: string, { fingerprint }: Ok<ArtifactPage>): Promise<Ok<Pack> | undefined> {
    const known = this.latest?.packId === packId ? await this.latest.answer : undefined;
    return known?.kind === 'ok' && fingerprint && known.fingerprint === fingerprint ? known : undefined;
  }
}
