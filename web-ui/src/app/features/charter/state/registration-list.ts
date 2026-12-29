import type { IndexPack } from '../data-access/charter.models';
import type { HeldMatch } from './registration.state';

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
