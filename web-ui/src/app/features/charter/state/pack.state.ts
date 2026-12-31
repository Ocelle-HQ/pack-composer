import { Injectable, computed, inject, signal } from '@angular/core';

import { CharterPort } from '../data-access/charter-port';
import type { ArtifactPage, ArtifactSummary, Pack } from '../data-access/charter.models';
import { ok, type Ok, type Result } from '../data-access/result';
import { charterResource } from './charter-view';
import { pagedList } from './paged-list';

/** One pack: its record, presets, document, and its artefacts by kind. */
@Injectable()
export class PackState {
  private readonly port = inject(CharterPort);
  private readonly packId = signal<string | undefined>(undefined);
  /** The latest read of a pack itself, which may be under way. */
  private latest: { packId: string; answer: Promise<Result<Pack>> } | undefined;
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
    load: (p, cursor, size) => this.port.packArtifacts(p.packId, p.kind || undefined, cursor, size),
    startedOver: () => {
      this.pack.reload();
      this.presets.reload();
      this.document.reload();
    },
    follow: ({ packId }, first) => this.sameRevision(packId, first),
  });

  /** The kinds whose list in a pack Charter links, for the filter; it refuses to list any other. */
  readonly artifactKinds = computed(() =>
    (this.kinds.view().data?.kinds ?? []).filter((k) => k._links?.['artifacts']).map((k) => k.artifactKind ?? k.kind),
  );

  select(packId: string): void {
    this.packId.set(packId);
  }

  private readPack(packId: string): Promise<Result<Pack>> {
    const answer = this.port.pack(packId);
    this.latest = { packId, answer };
    return answer;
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
      revision ??= (await begunWith) ?? (await this.revisionAt(packId, first));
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
    const known = await this.revisionAt(packId, first);
    if (known !== undefined) return known;
    // Asked at once: later, Charter's fingerprint would have moved on.
    const now = await this.readPack(packId);
    if (now.kind !== 'ok') return undefined;
    const apart = first.fingerprint && now.fingerprint && now.fingerprint !== first.fingerprint;
    return apart ? undefined : now.data.revision;
  }

  /** The revision by the latest read of the pack, if that has the fingerprint of the page. */
  private async revisionAt(packId: string, { fingerprint }: Ok<ArtifactPage>): Promise<string | undefined> {
    const known = this.latest?.packId === packId ? await this.latest.answer : undefined;
    return known?.kind === 'ok' && fingerprint && known.fingerprint === fingerprint ? known.data.revision : undefined;
  }
}
