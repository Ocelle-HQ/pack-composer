import { concat, readTar, writeTar, type ArchiveProblem, type PackFile, type PackFiles } from './tar';

/** Charter's own limit, packed and unpacked, taken over as a safety limit for this browser. */
export const MAX_BYTES = 32 * 1024 * 1024;

/** A pack's files as an archive holds them, with paths from the pack's own folder. */
export interface PackArchive {
  readonly files: PackFiles;
  /** The one folder all files were in, written again when the pack is saved; empty when there was none. */
  readonly topFolder: string;
  /** Folders without a file. A saved archive does not have them, so the page names them. */
  readonly emptyFolders: readonly string[];
}

export type OpenedArchive =
  | { readonly ok: true; readonly archive: PackArchive }
  | { readonly ok: false; readonly problems: readonly ArchiveProblem[] };

/** Opens a `.tar.gz` of a pack: whole, or not at all. */
export async function readArchive(file: Pick<Blob, 'size' | 'arrayBuffer'>): Promise<OpenedArchive> {
  const refuse = (reason: string): OpenedArchive => ({ ok: false, problems: [{ entry: null, reason }] });
  if (file.size > MAX_BYTES) return refuse('It is larger than 32 MiB.');
  const content = await file.arrayBuffer().catch(() => null);
  if (!content) return refuse('The browser could not read it. It may have been moved or changed since you chose it.');
  const packed = new Uint8Array(content);
  if (packed[0] === 0x50 && packed[1] === 0x4b) return refuse('It is a zip. This page opens .tar.gz only.');
  if (packed[0] !== 0x1f || packed[1] !== 0x8b) return refuse('It is not a .tar.gz.');
  const tar = await gunzip(packed);
  if (tar === 'too large') return refuse('It holds more than 32 MiB when unpacked.');
  if (tar === 'damaged') return refuse('It cannot be unpacked. It may be damaged or cut off.');
  const read = readTar(tar);
  if (!read.ok) return read;
  if (!read.files.size) return refuse('There is no file in it.');
  return { ok: true, archive: fromTop(read.files, read.folders) };
}

/** The same files as a `.tar.gz`, in the folder they came in. */
export async function writeArchive(files: PackFiles, topFolder: string): Promise<Uint8Array<ArrayBuffer>> {
  const placed = topFolder ? new Map([...files].map(([path, file]) => [`${topFolder}/${path}`, file])) : files;
  const packed = await through(new CompressionStream('gzip'), writeTar(placed), Infinity);
  if (typeof packed === 'string') throw new Error(`Packing failed: ${packed}`);
  return packed;
}

function gunzip(packed: Uint8Array): Promise<Uint8Array | 'too large' | 'damaged'> {
  return through(new DecompressionStream('gzip'), packed, MAX_BYTES);
}

async function through(
  stream: CompressionStream | DecompressionStream,
  bytes: Uint8Array,
  limit: number,
): Promise<Uint8Array<ArrayBuffer> | 'too large' | 'damaged'> {
  const writer = stream.writable.getWriter();
  // Both fail together with the reader below, which is where it is seen.
  writer.write(bytes as Uint8Array<ArrayBuffer>).catch(() => undefined);
  writer.close().catch(() => undefined);
  const reader = stream.readable.getReader();
  const parts: Uint8Array[] = [];
  let size = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) return concat(parts);
      size += value.length;
      if (size > limit) {
        await reader.cancel();
        return 'too large';
      }
      parts.push(value);
    }
  } catch {
    return 'damaged';
  }
}

function fromTop(files: PackFiles, folders: readonly string[]): PackArchive {
  // macOS puts a "._" file beside the pack's folder. It does not speak for where the pack starts.
  const tops = new Set([...files.keys()].filter((path) => !path.startsWith('._')).map((path) => (path.includes('/') ? path.split('/')[0] : '')));
  const topFolder = tops.size === 1 ? [...tops][0] : '';
  const inside = (path: string) => (topFolder && path.startsWith(`${topFolder}/`) ? path.slice(topFolder.length + 1) : path);
  const paths = [...files.keys()];
  const empty = folders.filter((folder) => !paths.some((path) => path.startsWith(`${folder}/`)));
  return {
    files: new Map<string, PackFile>([...files].map(([path, file]) => [inside(path), file])),
    topFolder,
    // Of nested empty folders, the innermost says it all.
    emptyFolders: empty.filter((folder) => !empty.some((other) => other.startsWith(`${folder}/`))).map(inside),
  };
}
