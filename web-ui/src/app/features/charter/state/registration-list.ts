import type { IndexPack, PackSource, RegistrationPrecondition } from '../data-access/charter.models';
import type { HeldMatch, HeldPack, RegistrationRequest } from './registration.state';

/** What agreeing to the list does with one pack. What is sent and under which precondition is one value. */
export type ListAction =
  | { kind: 'leave' }
  | { kind: 'create'; precondition: { ifNoneMatch: '*' } }
  | { kind: 'replace'; precondition: { ifMatch: string }; revision: string }
  | { kind: 'none' } // held nowhere and in no index
  | { kind: 'blocked'; reason: string }; // the wanted pack is held, its revision could not be read

/**
 * The one place that says whether Charter holds a pack and what is asked for
 * it: only `leave` means that it is held and left alone. It goes by what is
 * held, never by a version. `sendHeld` is for the wanted pack, which is sent
 * although it is held: it replaces the same pack under its own id at the
 * revision shown. Another pack under its id is never replaced.
 */
export function actionFor(match: HeldMatch, sendHeld: boolean, inIndex: boolean): ListAction {
  const held = match.kind === 'same' || (match.kind !== 'none' && match.elsewhere.length > 0);
  if (held && !sendHeld) return { kind: 'leave' };
  if (!inIndex) return { kind: 'none' };
  if (match.kind !== 'same') return { kind: 'create', precondition: { ifNoneMatch: '*' } };
  const { revision, unreadable } = match.held;
  if (revision) return { kind: 'replace', precondition: { ifMatch: `"${revision}"` }, revision };
  return { kind: 'blocked', reason: `The revision of the held pack could not be read${unreadable ? `: ${unreadable}` : ''}` };
}

/** A pack the walk came to: an entry of the index, or a pack that is in no index. */
export interface ReachedPack {
  /** Its descriptor id, else its name. */
  readonly key: string;
  readonly descriptorId: string | null;
  readonly name: string | null;
  readonly pack: IndexPack | null;
  /** The packs reached whose index entry names this one, with the range each asks for. */
  readonly askedBy: readonly { name: string; range?: string }[];
}

/** The index's pack a dependency means: by descriptor id; where one of the two gives none, by name. */
function inIndex(index: readonly IndexPack[], id: string | undefined, name: string | undefined): IndexPack | undefined {
  const byId = index.find((p) => !!id && p.descriptor_pack_id === id);
  if (byId) return byId;
  const byName = index.find((p) => p.name === name && !(id && p.descriptor_pack_id));
  // An odd index may list a descriptor id twice: the first entry stands for both.
  return byName?.descriptor_pack_id ? index.find((p) => p.descriptor_pack_id === byName.descriptor_pack_id) : byName;
}

/** What an index entry says the pack builds on, each looked up in the index. */
function asksOf(pack: IndexPack, index: readonly IndexPack[]) {
  return (pack.depends_on ?? []).flatMap(({ descriptor_pack_id: id, name, range }) => {
    const found = inIndex(index, id, name);
    const key = found ? keyOf(found) : id || name;
    return key ? [{ key, found, id, name, range }] : [];
  });
}

function keyOf(pack: IndexPack): string {
  return pack.descriptor_pack_id || pack.name;
}

/**
 * The walk: the wanted packs and what the index's `depends_on` names, from pack
 * to pack until one that is left alone because Charter holds it. Each occurs
 * once, in the order of the index; a pack in no index stands before the first
 * that asks for it. No version is compared.
 *
 * Whether the page may do this is an open question to the Architect: Q-6 says
 * "Do not reproduce composition or resolution logic in the frontend", and
 * following `depends_on` from pack to pack is a step the index does not take.
 * If the answer is no, this function goes and the person adds the packs by
 * hand. Nothing else follows `depends_on`.
 */
export function packsReached(wanted: readonly IndexPack[], index: readonly IndexPack[], leftAlone: (pack: IndexPack) => boolean): readonly ReachedPack[] {
  const packs = new Set(wanted);
  const inNoIndex = new Set<string>();
  // The loop also visits what is added while it runs, each pack once: it ends whatever the index says.
  for (const pack of packs) {
    if (leftAlone(pack)) continue;
    for (const { key, found } of asksOf(pack, index)) {
      if (found) packs.add(found);
      else inNoIndex.add(key);
    }
  }

  const reached: Omit<ReachedPack, 'askedBy'>[] = [];
  const askedBy = new Map<string, { name: string; range?: string }[]>();
  for (const pack of index.filter((p) => packs.has(p))) {
    for (const { key, id, name, range } of asksOf(pack, index)) {
      if (inNoIndex.delete(key)) reached.push({ key, descriptorId: id || null, name: name || null, pack: null });
      askedBy.set(key, [...(askedBy.get(key) ?? []), { name: pack.name, range }]);
    }
    reached.push({ key: keyOf(pack), descriptorId: pack.descriptor_pack_id || null, name: pack.name, pack });
  }
  return reached.map((r) => ({ ...r, askedBy: askedBy.get(r.key) ?? [] }));
}

export interface ListEntry {
  /** Descriptor id, else name. */
  readonly key: string;
  /** The index's entry; null when the pack is not in this index. */
  readonly pack: IndexPack | null;
  readonly name: string | null;
  readonly askedBy: ReachedPack['askedBy'];
  readonly match: HeldMatch;
  /** What Charter holds of this same pack, under each id that holds it. */
  readonly heldAs: readonly { packId: string; held: HeldPack }[];
  readonly wanted: boolean;
  readonly action: ListAction;
  /** Where the archive is; null when the index names no address for archives. */
  readonly url: string | null;
  /** It read "no answer" in the run before. */
  readonly unanswered: boolean;
}

export interface RegistrationList {
  readonly entries: readonly ListEntry[];
  readonly toSend: number;
  /** Packs that are neither held nor wanted, in the index or not. */
  readonly othersMissing: number;
  /** Why it cannot be agreed to; never because a held version does not fit. */
  readonly blocked: string | null;
}

export interface ListInput {
  /** Descriptor ids or names of index entries. */
  readonly wanted: readonly string[];
  readonly index: readonly IndexPack[];
  /** What Charter holds against each index entry, by entry name. */
  readonly matches: ReadonlyMap<string, HeldMatch>;
  readonly held: ReadonlyMap<string, HeldPack>;
  readonly assetBaseUrl: string | null;
  /** After a run, or for one's own pack: a wanted pack that is held is left alone. */
  readonly keepHeld?: boolean;
  /** Keys of the packs that read "no answer" in the run before. */
  readonly unanswered?: ReadonlySet<string>;
}

/** What Charter holds of a pack that is in no index: by descriptor id; where one of the two gives none, by name. */
function matchOutsideIndex({ descriptorId, name }: ReachedPack, held: ReadonlyMap<string, HeldPack>): HeldMatch {
  const ids = [...held]
    .filter(([packId, { pack }]) => (descriptorId && pack.descriptorPackId ? pack.descriptorPackId === descriptorId : packId === name))
    .map(([packId]) => packId);
  const elsewhere = ids.filter((id) => id !== name);
  const own = name !== null && ids.includes(name) ? held.get(name) : undefined;
  if (own) return { kind: 'same', held: own, compared: !!(descriptorId && own.pack.descriptorPackId), elsewhere };
  return elsewhere.length ? { kind: 'elsewhere', elsewhere } : { kind: 'none' };
}

/** What Charter holds of the same pack, first under its own name. Another pack under its name is not among it. */
function heldAs(match: HeldMatch, held: ReadonlyMap<string, HeldPack>): ListEntry['heldAs'] {
  const own = match.kind === 'same' ? [{ packId: match.held.pack.packId, held: match.held }] : [];
  const others = match.kind === 'none' ? [] : match.elsewhere;
  return [...own, ...others.flatMap((packId) => (held.has(packId) ? [{ packId, held: held.get(packId)! }] : []))];
}

/**
 * What would be registered for the wanted packs, in the order of the index,
 * beside what Charter holds. A wanted id that is not in the index is passed over.
 */
export function registrationList({ wanted, index, matches, held, assetBaseUrl, keepHeld, unanswered }: ListInput): RegistrationList {
  const wantedPacks = new Set(wanted.flatMap((ref) => inIndex(index, ref, undefined) ?? inIndex(index, undefined, ref) ?? []));
  const matchOf = (pack: IndexPack): HeldMatch => matches.get(pack.name) ?? { kind: 'none' };
  const sendHeld = (pack: IndexPack) => wantedPacks.has(pack) && !keepHeld;
  const leftAlone = (pack: IndexPack) => actionFor(matchOf(pack), sendHeld(pack), true).kind === 'leave';

  const entries = packsReached([...wantedPacks], index, leftAlone).map((reached): ListEntry => {
    const { key, pack, name, askedBy } = reached;
    const match = pack ? matchOf(pack) : matchOutsideIndex(reached, held);
    return {
      key,
      pack,
      name,
      askedBy,
      match,
      heldAs: heldAs(match, held),
      wanted: !!pack && wantedPacks.has(pack),
      action: actionFor(match, !!pack && sendHeld(pack), !!pack),
      url: pack && assetBaseUrl ? `${assetBaseUrl}/${pack.asset}` : null,
      unanswered: unanswered?.has(key) ?? false,
    };
  });

  const sent = entries.filter((e) => e.action.kind === 'create' || e.action.kind === 'replace');
  const blocked = entries.map((e) => e.action).find((a) => a.kind === 'blocked');
  return {
    entries,
    toSend: sent.length,
    othersMissing: entries.filter((e) => !e.wanted && e.action.kind !== 'leave').length,
    blocked: blocked?.reason ?? (sent.some((e) => !e.url) ? 'The index names no address for its archives' : null),
  };
}

/** One registration the person agreed to, with everything that is sent for it. */
export interface AgreedPack {
  readonly key: string;
  readonly name: string;
  readonly request: RegistrationRequest;
  readonly precondition: RegistrationPrecondition;
}

/** What is sent when the person agrees, in order; nothing when the list cannot be agreed to. */
export function agreed(list: RegistrationList): readonly AgreedPack[] {
  if (list.blocked) return [];
  return list.entries.flatMap(({ key, pack, url, action }): AgreedPack[] => {
    if (!pack || !url || (action.kind !== 'create' && action.kind !== 'replace')) return [];
    const source: PackSource = { kind: 'https_archive', packId: pack.name, url, sha256: pack.sha256 };
    return [{ key, name: pack.name, request: { via: 'source', source, dryRun: false }, precondition: action.precondition }];
  });
}
