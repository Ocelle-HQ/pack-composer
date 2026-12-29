import type { PackArchive } from './archive';
import { byCodePoint, type PackFiles } from './tar';
import { asShown, withEdit } from './text-edit';

/** Lists the checksums of a pack's files. It is wrong as soon as one of the files it lists changes. */
export const MANIFEST = 'pack-manifest.yaml';

export interface DraftFile {
  readonly path: string;
  readonly opened: Uint8Array;
  readonly now: Uint8Array;
  readonly executable: boolean;
}

/** What was last handed to the browser as a file. */
export interface HandedOver {
  /** The time of day, as the page says it. */
  readonly at: string;
  readonly name: string;
  readonly contents: ReadonlyMap<string, Uint8Array>;
  readonly withoutManifest: boolean;
}

/** A pack being changed. It is a value: a change makes a new one. */
export interface Draft {
  /** The file it was opened from, by which the page calls it. */
  readonly from: string;
  readonly topFolder: string;
  readonly emptyFolders: readonly string[];
  readonly beside: readonly string[];
  readonly files: readonly DraftFile[];
  readonly handedOver: HandedOver | null;
}

export interface FileGroup {
  readonly name: string;
  readonly files: readonly DraftFile[];
}

export function draftOf(from: string, archive: PackArchive): Draft {
  return {
    from,
    topFolder: archive.topFolder,
    emptyFolders: archive.emptyFolders,
    beside: archive.beside,
    files: [...archive.files]
      .map(([path, { bytes, executable }]) => ({ path, opened: bytes, now: bytes, executable }))
      .sort((a, b) => byCodePoint(a.path, b.path)),
    handedOver: null,
  };
}

/** By contents, so a change that is typed back is none. */
export function isChanged(file: DraftFile): boolean {
  return !sameBytes(file.now, file.opened);
}

export function changedFiles(draft: Draft): readonly DraftFile[] {
  return draft.files.filter(isChanged);
}

/** The files that differ from what the person has as a file: what was last handed over, or else what was opened. */
export function unsavedFiles(draft: Draft): readonly DraftFile[] {
  const saved = draft.handedOver?.contents;
  return draft.files.filter((file) => !sameBytes(file.now, saved?.get(file.path) ?? file.opened));
}

/** The manifest goes once anything has changed: Charter refuses a pack whose manifest does not fit. */
export function leavesOutManifest(draft: Draft): boolean {
  return draft.files.some((file) => file.path === MANIFEST) && changedFiles(draft).length > 0;
}

export function filesToSave(draft: Draft): PackFiles {
  const withoutManifest = leavesOutManifest(draft);
  return new Map(
    draft.files
      .filter((file) => !(withoutManifest && file.path === MANIFEST))
      .map((file) => [file.path, { bytes: file.now, executable: file.executable }]),
  );
}

/** `java-v3.1.0.tar.gz` is saved as `java-v3.1.0-draft.tar.gz`, and so is that one. */
export function savedName(draft: Draft): string {
  return `${draft.from.replace(/\.(tar\.gz|tgz)$/i, '').replace(/-draft$/, '')}-draft.tar.gz`;
}

/** The text in a file as a text field shows it; null when the file is not text. */
export function textOf(file: DraftFile): string | null {
  const text = decodeText(file.now);
  return text === null ? null : asShown(text);
}

/** The draft with the text of one file as edited in a text field. The manifest and files that are not text stay. */
export function withText(draft: Draft, path: string, typed: string): Draft {
  // With this character in it a file is no text any more, and could not be mended here.
  const edited = typed.replaceAll('\0', '');
  return {
    ...draft,
    files: draft.files.map((file) => {
      const text = file.path === path && path !== MANIFEST ? decodeText(file.now) : null;
      if (text === null) return file;
      // Typed back, it is the file that was opened, whatever became of its line ends in between.
      if (edited === asShown(decodeText(file.opened)!)) return { ...file, now: file.opened };
      return { ...file, now: new TextEncoder().encode(withEdit(text, edited)) };
    }),
  };
}

const PACK = 'Pack';
const RELATIONS = 'Relations';
const OTHER = 'Other files';
/** The part of a file name that says what is in it, with the kind it belongs to in Charter's words. */
const KINDS: Readonly<Record<string, string>> = {
  agent: 'agent_profile',
  'anti-pattern': 'anti_pattern',
  asset: 'asset',
  directive: 'directive',
  glossary: 'glossary',
  guard: 'guard',
  guide: 'toolguide',
  lifecycle: 'lifecycle',
  'mission-type': 'mission_type',
  paradigm: 'paradigm',
  preset: 'preset',
  procedure: 'procedure',
  'routing-catalog': 'routing_catalog',
  skill: 'skill',
  'step-enhancement': 'step_enhancement',
  styleguide: 'styleguide',
  tactic: 'tactic',
  toolguide: 'toolguide',
};

/** The files by what their names say. This is the page's own grouping, not Charter's. */
export function groupsOf(files: readonly DraftFile[]): readonly FileGroup[] {
  const groups = new Map<string, DraftFile[]>();
  for (const file of files) {
    const name = groupOf(file.path);
    const group = groups.get(name);
    if (group) group.push(file);
    else groups.set(name, [file]);
  }
  const rank = (name: string) => ({ [PACK]: 0, [RELATIONS]: 2, [OTHER]: 3 })[name] ?? 1;
  return [...groups].map(([name, inIt]) => ({ name, files: inIt })).sort((a, b) => rank(a.name) - rank(b.name) || byCodePoint(a.name, b.name));
}

function groupOf(path: string): string {
  const name = path.split('/').at(-1)!;
  const kind = /\.([a-z-]+)\.(?:yaml|yml|md)$/.exec(name)?.[1];
  if (kind && Object.hasOwn(KINDS, kind)) return KINDS[kind];
  if (kind === 'graph' || path.startsWith('drg/')) return RELATIONS;
  return path.includes('/') ? OTHER : PACK;
}

function decodeText(bytes: Uint8Array): string | null {
  try {
    const text = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(bytes);
    return text.includes('\0') ? null : text;
  } catch {
    return null;
  }
}

function sameBytes(a: Uint8Array, b: Uint8Array): boolean {
  return a === b || (a.length === b.length && a.every((byte, i) => byte === b[i]));
}
