import { joined, rawEntry, rawTar, type RawEntry } from '../testing/archives';
import { MAX_ENTRIES, readTar, writeTar, type PackFiles } from './tar';

const text = (bytes: Uint8Array) => new TextDecoder().decode(bytes);
const file = (content: string, executable = false) => ({ bytes: new TextEncoder().encode(content), executable });

function refusals(...entries: RawEntry[]) {
  const read = readTar(rawTar(...entries));
  return read.ok ? [] : read.problems;
}

function paths(tar: Uint8Array): string[] {
  const read = readTar(tar);
  if (!read.ok) throw new Error(JSON.stringify(read.problems));
  return [...read.files.keys()];
}

describe('readTar', () => {
  it('reads every file, with its contents and whether it can be executed', () => {
    const read = readTar(rawTar({ name: 'p/', type: '5' }, { name: 'p/a.yaml', text: 'a: 1\n' }, { name: './p/run.py', text: 'x', mode: 0o755 }));
    if (!read.ok) throw new Error('refused');
    expect([...read.files].map(([path, f]) => [path, text(f.bytes), f.executable])).toEqual([
      ['p/a.yaml', 'a: 1\n', false],
      ['p/run.py', 'x', true],
    ]);
    expect(read.folders).toEqual(['p']);
  });

  it.each([
    ['a symbolic link', { name: 'p/x', type: '2' }, 'link'],
    ['a hard link', { name: 'p/x', type: '1' }, 'link'],
    ['a device', { name: 'p/x', type: '3' }, 'device'],
    ['a pipe', { name: 'p/x', type: '6' }, 'pipe'],
    ['any other type', { name: 'p/x', type: 'S' }, 'neither a file nor a folder'],
    ['an absolute path', { name: '/etc/x' }, 'does not start in the pack'],
    ['a path that leads out', { name: 'p/../../x' }, 'leads out of the pack'],
    ['a folder that leads out', { name: '../x/', type: '5' }, 'leads out of the pack'],
    ['a backslash', { name: 'p\\x' }, 'character'],
    ['a space', { name: 'p/a b' }, 'character'],
    ['an accent', { name: 'p/é' }, 'character'],
    ['a path with an empty part', { name: 'p//x' }, 'cannot be read'],
  ])('refuses %s and names it', (_, entry, reason) => {
    const found = refusals({ name: 'p/fine' }, entry);
    expect(found).toEqual([{ entry: entry.name, reason: expect.stringContaining(reason) }]);
  });

  it('refuses two files at one path, and two whose paths differ only in case', () => {
    expect(refusals({ name: 'p/a' }, { name: 'p/a' })).toEqual([{ entry: 'p/a', reason: 'It is in the archive twice.' }]);
    expect(refusals({ name: 'p/a' }, { name: 'p/A' })).toEqual([{ entry: 'p/A', reason: 'It differs from p/a only in upper and lower case.' }]);
  });

  it('refuses a file where another needs a folder, in either order', () => {
    const problem = { entry: 'p/a/b', reason: 'p/a is a file, so nothing can be inside it.' };
    expect(refusals({ name: 'p/a' }, { name: 'p/a/b' })).toEqual([problem]);
    expect(refusals({ name: 'p/a/b' }, { name: 'p/a' })).toEqual([problem]);
    expect(refusals({ name: 'p/a/', type: '5' }, { name: 'p/a' })).toEqual([{ entry: 'p/a', reason: 'It is a file and a folder.' }]);
  });

  it('names every entry it refuses, not only the first', () => {
    expect(refusals({ name: 'p/a b' }, { name: 'p/x', type: '2' }).map((p) => p.entry)).toEqual(['p/a b', 'p/x']);
  });

  it('takes as many entries as the limit and refuses one more', () => {
    const one = rawEntry({ name: 'p/', type: '5' });
    const many = (count: number) => {
      const tar = new Uint8Array((count + 2) * 512);
      for (let i = 0; i < count; i++) tar.set(one, i * 512);
      return tar;
    };
    expect(readTar(many(MAX_ENTRIES)).ok).toBe(true);
    expect(readTar(many(MAX_ENTRIES + 1))).toEqual({ ok: false, problems: [{ entry: null, reason: 'It holds more than 10,000 entries.' }] });
  });

  it('refuses an archive that is cut off, before an entry, inside one and at its end', () => {
    const whole = rawTar({ name: 'p/a', text: 'abc' });
    for (const length of [100, 512, 600, 1024]) {
      const read = readTar(whole.subarray(0, length));
      expect(read.ok ? [] : read.problems[0].reason).toContain('cut off');
    }
    expect(readTar(whole).ok).toBe(true);
  });

  it('refuses a wrong checksum, a size that is no number, and anything after the end', () => {
    expect(refusals({ name: 'p/a', checksum: '000001\0 ' })[0].reason).toContain('checksum');
    expect(refusals({ name: 'p/a', size: '12z' })[0]).toEqual({ entry: 'p/a', reason: 'Its size cannot be read.' });
    const more = readTar(joined(rawTar({ name: 'p/a' }), rawTar({ name: 'p/b' })));
    expect(more.ok ? [] : more.problems[0].reason).toContain('after its end');
  });

  it('checks the path an extra header gives, not the harmless one beside it', () => {
    const pax = '18 path=../../bad\n';
    expect(pax.length).toBe(18);
    expect(refusals({ name: 'x', type: 'x', text: pax }, { name: 'p/fine' })).toEqual([{ entry: '../../bad', reason: 'Its path leads out of the pack.' }]);
    expect(refusals({ name: 'x', type: 'L', text: '/bad\0' }, { name: 'p/fine' })[0].entry).toBe('/bad');
    expect(refusals({ name: 'x', type: 'x', text: '99 path=a\n' }, { name: 'p/fine' })[0].reason).toContain('extra header');
  });

  it('uses an extra header for one entry only, and one for all for every entry', () => {
    const forOne = rawTar({ name: 'x', type: 'x', text: '12 path=p/b\n' }, { name: 'p/a' }, { name: 'p/c' });
    expect(paths(forOne)).toEqual(['p/b', 'p/c']);
    const comment = rawTar({ name: 'x', type: 'g', text: '15 comment=abc\n' }, { name: 'p/a' }, { name: 'p/c' });
    expect(paths(comment)).toEqual(['p/a', 'p/c']);
  });
});

describe('writeTar', () => {
  const long = `missions/${'a'.repeat(70)}/${'b'.repeat(80)}.yaml`;
  const tooLongForUstar = `missions/${'c'.repeat(120)}.yaml`;
  const files: PackFiles = new Map([
    ['b.yaml', file('b')],
    ['a.py', file('x'.repeat(512), true)],
    [long, file('long')],
    [tooLongForUstar, file('longer')],
    ['empty', file('')],
  ]);

  it('gives back what was put in', () => {
    const read = readTar(writeTar(files));
    if (!read.ok) throw new Error(JSON.stringify(read.problems));
    const plain = (all: PackFiles) => [...all].map(([path, f]) => [path, text(f.bytes), f.executable]).sort();
    expect(plain(read.files)).toEqual(plain(files));
  });

  it('gives the same bytes for the same files, in whatever order they come', () => {
    expect(writeTar(new Map([...files].reverse()))).toEqual(writeTar(files));
  });
});
