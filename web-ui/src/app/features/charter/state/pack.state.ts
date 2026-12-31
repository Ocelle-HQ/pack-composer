import { Injectable, computed, inject, resource, signal, untracked } from '@angular/core';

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
  /** The pack that was shown when a first page was asked for. */
  private readonly shownBefore = new WeakMap<ArtifactPage, Pack>();
  /** The read of the pack that a first page is compared with, made once for each. */
  private readonly readsFor = new WeakMap<ArtifactPage, Promise<Result<Pack>>>();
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

  /** Whether the list has started over since the rest was read. The rest may be older then, whatever a comparison shows. */
  private readonly listStartedOver = signal(false);

  readonly artifacts = pagedList<{ packId: string; kind: string }, ArtifactSummary, ArtifactPage>({
    params: () => {
      const id = this.packId();
      return id === undefined ? undefined : { packId: id, kind: this.kind() };
    },
    load: (p, cursor, size) => this.readArtifacts(p.packId, p.kind, cursor, size),
    startedOver: () => this.listStartedOver.set(true),
    follow: ({ packId }, first) => this.sameRevision(packId, first),
  });

  /** The kinds whose list in a pack Charter links, for the filter; it refuses to list any other. */
  readonly artifactKinds = computed(() =>
    (this.kinds.view().data?.kinds ?? []).filter((k) => k._links?.['artifacts']).map((k) => k.artifactKind ?? k.kind),
  );

  /** Whether the first page of the list and the pack shown may be of different revisions. */
  private readonly apart = resource({
    params: () => {
      const packId = this.packId();
      // Then there is nothing left to find out.
      if (this.listStartedOver()) return undefined;
      const pack = this.pack.view();
      const page = this.artifacts.firstPage();
      if (!packId || !page || !pack.data || isReading(pack) || isReading(this.artifacts.view())) return undefined;
      return { packId, page, pack: pack.data, fingerprint: pack.fingerprint };
    },
    loader: ({ params: { packId, page, pack, fingerprint } }) => this.mayBeApart(packId, page, pack, fingerprint),
  });

  /** Whether the list and the pack shown above it may be of different revisions. */
  readonly revisions = mayDiffer(this.packId, () => {
    const pack = this.pack.view();
    if (isReading(pack) || isReading(this.artifacts.view()) || this.apart.isLoading()) return 'reading';
    if (!this.artifacts.firstPage()) return 'unknown';
    if (this.listStartedOver()) return 'differ';
    if (!pack.data) return 'unknown';
    // A comparison that failed has no value.
    return this.apart.hasValue() && !this.apart.value() ? 'same' : 'differ';
  });

  select(packId: string): void {
    if (packId !== this.packId()) this.listStartedOver.set(false);
    this.packId.set(packId);
  }

  reloadAll(): void {
    this.listStartedOver.set(false);
    this.pack.reload();
    this.presets.reload();
    this.document.reload();
    this.artifacts.reload();
  }

  private readPack(packId: string): Promise<Result<Pack>> {
    const answer = this.port.pack(packId);
    this.latest = { packId, answer };
    return answer;
  }

  private async readArtifacts(packId: string, kind: string, cursor?: string, size?: number): Promise<Result<ArtifactPage>> {
    const shown = untracked(this.pack.view).data;
    const result = await this.port.packArtifacts(packId, kind || undefined, cursor, size);
    if (result.kind === 'ok' && shown) this.shownBefore.set(result.data, shown);
    return result;
  }

  /** Whether the list that begins with `page` and the pack shown may be of different revisions. */
  private async mayBeApart(packId: string, page: Ok<ArtifactPage>, pack: Pack, fingerprint?: string): Promise<boolean> {
    if (fingerprint && fingerprint === page.fingerprint) return false;
    const before = this.shownBefore.get(page.data) === pack;
    // Read side by side, only fingerprints can tell which was first.
    if (!before && !(fingerprint && page.fingerprint)) return false;
    const now = await this.readFor(packId, page);
    // The same revision before and after the page, or at its moment, is that of the page.
    const known = now.kind === 'ok' && (before || now.fingerprint === page.fingerprint);
    return !known || now.data.revision !== pack.revision;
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

  /**
   * The revision that a first page is of; undefined when no read of the pack
   * can be tied to that page. Not even when the revision was the same before
   * and after the page, because the pack can have been replaced and put back
   * around it. A later page is judged less strictly, by the revision read after
   * it: otherwise the list would stop also when only another pack changed.
   */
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
