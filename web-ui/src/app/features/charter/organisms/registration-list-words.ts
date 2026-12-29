import type { Problem } from '../data-access/charter.models';
import type { ListEntry, RegistrationList, RegistrationRun, RunPack } from '../state/registration.state';

/*
 * What the page says about a list and its run: pure functions, so that the
 * heading, the text below it and the announcement cannot tell different stories.
 */

/** "a", "a and b", "a, b and c". */
export function namesOf(names: readonly string[]): string {
  return names.length < 2 ? (names[0] ?? '') : `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`;
}

function counted(n: number): string {
  return `${n} ${n === 1 ? 'pack' : 'packs'}`;
}

/** The packs the list was opened for. */
export function wantedNames(list: RegistrationList): string[] {
  return list.entries.filter((e) => e.wanted).map((e) => e.name ?? e.key);
}

/** Whether another pack holds the id this one would be registered under. */
export function isTaken(entry: ListEntry): boolean {
  return entry.action.kind === 'create' && entry.match.kind === 'other';
}

/** The entry that takes the place of a held pack, if there is one: only ever a wanted pack. */
export function replacement(list: RegistrationList): ListEntry | undefined {
  return list.entries.find((e) => e.action.kind === 'replace' || e.action.kind === 'blocked');
}

/** Whether all that was wanted is held, so that there is nothing to agree to. */
export function nothingLeft(list: RegistrationList): boolean {
  return list.toSend === 0 && !list.blocked;
}

export function listHeading(list: RegistrationList): string {
  if (nothingLeft(list)) return 'Nothing is left to send';
  const wanted = wantedNames(list);
  const several = wanted.length > 1;
  if (!list.othersMissing) return `${namesOf(wanted)} ${several ? 'are' : 'is'} still to be ${replacement(list) ? 'replaced' : 'registered'}`;
  return `${namesOf(wanted)} ${several ? 'build' : 'builds'} on ${list.othersMissing === 1 ? 'a pack' : 'packs'} Charter does not hold`;
}

export function listLead(list: RegistrationList, again: boolean): string {
  if (nothingLeft(list)) return `Charter holds ${namesOf(wantedNames(list))}. There is nothing to agree to.`;
  return [
    ...(list.othersMissing ? ['Charter refuses a pack while a pack it builds on is not held.'] : []),
    'These are the packs the index names, in the order it publishes them.',
    again ? 'The list is made from what Charter holds now. Nothing of it has been sent yet.' : 'Nothing has been sent yet.',
  ].join(' ');
}

/** The words of the button that agrees to the list. */
export function agreeLabel(list: RegistrationList): string {
  const replaced = replacement(list)?.name;
  const created = list.entries.filter((e) => e.action.kind === 'create');
  if (replaced) return created.length ? `Register ${counted(created.length)} and replace ${replaced}` : `Replace ${replaced}`;
  return created.length === 1 ? `Register ${created[0].name}` : `Register these ${created.length} packs`;
}

/** The pack sent last. */
export function packInHand(run: RegistrationRun): RunPack {
  return run.packs[run.at];
}

/** Charter's problem about a pack, wherever it gave it: its answer to a request, or in the status of the registration. */
export function problemOf({ inHand }: RunPack): Problem | null {
  const result = inHand?.result;
  if (result?.kind === 'refused') return result.problem;
  return (result?.kind === 'ok' && result.data.problem) || null;
}

const namesIn = (run: RegistrationRun, state: RunPack['state']) => run.packs.filter((p) => p.state === state).map((p) => p.agreed.name);

/** "2 of 5 packs registered". */
function registeredCount(run: RegistrationRun): string {
  return `${namesIn(run, 'succeeded').length} of ${counted(run.packs.length)} registered`;
}

function allRegistered(run: RegistrationRun): string {
  return run.packs.length === 1 ? `${run.packs[0].agreed.name} is registered` : `All ${run.packs.length} packs are registered`;
}

export function runHeading(run: RegistrationRun): string {
  const { name } = packInHand(run).agreed;
  switch (run.end) {
    case null:
      return `Registering ${counted(run.packs.length)}: ${run.at + 1} of ${run.packs.length}, ${name}`;
    case 'completed':
      return allRegistered(run);
    case 'refused':
      return `Stopped at ${name}: ${registeredCount(run)}`;
    case 'noAnswer':
      return `No answer about ${name}: ${registeredCount(run)}`;
    case 'stopped':
      return `Stopped after ${name}: ${registeredCount(run)}`;
  }
}

/** Why there is no answer about the pack in hand, as far as the page knows. */
export function noAnswerReason({ agreed: { name }, inHand }: RunPack): string {
  const result = inHand?.result;
  if (!inHand || !result) return `This page lost track of ${name}. Charter may still finish it.`;
  if (!inHand.accepted) {
    return result.kind === 'unavailable'
      ? `The request for ${name} got no answer: ${result.reason.replace(/\.$/, '')}. Charter may still have accepted it.`
      : `Charter's answer does not say whether it accepted ${name}.`;
  }
  switch (result.kind) {
    case 'unavailable':
      return `Charter did not answer 5 status reads in a row; this page stopped following ${name}. Charter may still finish it.`;
    case 'refused':
      return `The status of ${name} could not be read. Charter may still finish it.`;
    default:
      return `This page stopped following ${name} after ten minutes. Charter may still finish it.`;
  }
}

/** What the person can do after a run that ended early, and whether asking again can help. */
function nextStep(list: RegistrationList, run: RegistrationRun): string {
  if (run.end === 'noAnswer') return 'Show what is still missing to read again what Charter holds.';
  const goOn = 'To go on, look at what is still missing and agree again.';
  const pack = packInHand(run);
  const problem = problemOf(pack);
  if (run.end !== 'refused' || !problem) return goOn;
  const { name, precondition } = pack.agreed;
  if (problem.status === 412) {
    const entry = list.entries.find((e) => e.key === pack.agreed.key);
    if (entry && isTaken(entry)) return `Another pack holds the id ${name}: asking again gives the same list while it does.`;
    return 'ifMatch' in precondition
      ? `${name} was changed in Charter after the list was made, and was not replaced. ${goOn}`
      : `Somebody else registered ${name} after the list was made; it was not replaced. ${goOn}`;
  }
  if ([problem, ...(problem.violations ?? [])].some((p) => p.code === 'pack_dependency_out_of_range')) {
    return 'Held packs are left as they are: asking again gives the same list while the pack Charter names is held. The README says what remains, under "Running locally".';
  }
  return goOn;
}

export function runLead(list: RegistrationList, run: RegistrationRun): string {
  if (run.end === null) {
    return 'The next pack is sent when Charter says this one succeeded. Leaving this page ends it; Charter finishes the pack it has accepted. The table below still shows what was held before; it is read again at the end.';
  }
  if (run.end === 'completed') {
    const wanted = namesOf(wantedNames(list));
    return list.entries.some((e) => e.action.kind === 'none') ? `Charter holds ${wanted}.` : `Charter holds ${wanted} and every pack the index says it builds on.`;
  }
  const registered = namesIn(run, 'succeeded');
  const notSent = namesIn(run, 'notSent');
  return [
    registered.length ? `${namesOf(registered)} ${registered.length === 1 ? 'stays' : 'stay'} registered; nothing is removed here.` : 'No pack was registered.',
    ...namesIn(run, 'noAnswer').map((name) => `${name} may or may not be${registered.length ? '' : ' registered'}.`),
    ...(notSent.length ? [`${namesOf(notSent)} ${notSent.length === 1 ? 'was' : 'were'} not sent.`] : []),
    'Registering puts a new pack in force nowhere; an activation does. Nothing is sent again by itself.',
    nextStep(list, run),
  ].join(' ');
}

/** The run in one sentence at a time, for a screen reader: at its start, after each pack, when a stop is asked for, and at its end. */
export function runAnnouncement(list: RegistrationList, run: RegistrationRun, stopAsked: boolean): string {
  const total = run.packs.length;
  const pack = packInHand(run);
  const { name } = pack.agreed;
  const place = `${run.at + 1} of ${total}`;
  if (run.end === null) {
    if (stopAsked) return stopping(run);
    return run.at === 0 ? `Registering ${counted(total)}, one after the other, starting with ${name}.` : `${run.packs[run.at - 1].agreed.name} is registered, ${run.at} of ${total}.`;
  }
  if (run.end === 'completed') return `${name} is registered, ${place}. ${allRegistered(run)}. Browse ${namesOf(wantedNames(list))}, or create an activation with it.`;
  const why = {
    refused: `Charter refused ${name}, ${place}: ${problemOf(pack)?.title ?? 'no reason given'}.`,
    noAnswer: `No answer about ${name}, ${place}. ${noAnswerReason(pack)}`,
    stopped: `${name} is registered, ${place}. Stopped as you asked.`,
  }[run.end];
  const notSent = namesIn(run, 'notSent').length;
  return `${why} ${registeredCount(run)}${notSent ? `, ${notSent} not sent` : ''}. ${nextStep(list, run)}`;
}

export function stopping(run: RegistrationRun): string {
  return `Stopping after ${packInHand(run).agreed.name}: no other pack is sent.`;
}
