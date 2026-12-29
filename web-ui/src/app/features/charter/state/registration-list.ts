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
