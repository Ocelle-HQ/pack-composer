import type { IndexPack } from '../data-access/charter.models';
import { actionFor, packsReached, type ListAction } from './registration-list';
import type { HeldMatch, HeldPack } from './registration.state';

const HELD: HeldPack = { pack: { packId: 'a', descriptorPackId: 'D-A', version: '1.0.0' }, revision: 'sha256:p' };
const UNREADABLE: HeldPack = { ...HELD, revision: null, unreadable: 'Pack unreadable' };

const LEAVE: ListAction = { kind: 'leave' };
const CREATE: ListAction = { kind: 'create', precondition: { ifNoneMatch: '*' } };
const REPLACE: ListAction = { kind: 'replace', precondition: { ifMatch: '"sha256:p"' }, revision: 'sha256:p' };
const BLOCKED: ListAction = { kind: 'blocked', reason: 'The revision of the held pack could not be read: Pack unreadable' };

describe('actionFor', () => {
  const cases: [string, HeldMatch, ListAction, ListAction][] = [
    // what Charter holds, the match, the action for a pack that is not wanted, the action for the wanted one
    ['nothing', { kind: 'none' }, CREATE, CREATE],
    ['the same pack', { kind: 'same', held: HELD, compared: true, elsewhere: [] }, LEAVE, REPLACE],
    ['the same pack, here and under another id', { kind: 'same', held: HELD, compared: true, elsewhere: ['b'] }, LEAVE, REPLACE],
    ['the same pack, revision not readable', { kind: 'same', held: UNREADABLE, compared: true, elsewhere: [] }, LEAVE, BLOCKED],
    ['the same pack, matched by id only', { kind: 'same', held: HELD, compared: false, elsewhere: [] }, LEAVE, REPLACE],
    ['the same pack, matched by id only, revision not readable', { kind: 'same', held: UNREADABLE, compared: false, elsewhere: [] }, LEAVE, BLOCKED],
    ['the same pack under another id', { kind: 'elsewhere', elsewhere: ['b'] }, LEAVE, CREATE],
    ['the same pack under another id, another pack under this one', { kind: 'other', held: HELD, elsewhere: ['b'] }, LEAVE, CREATE],
    ['another pack under this id', { kind: 'other', held: HELD, elsewhere: [] }, CREATE, CREATE],
  ];
  for (const [holds, match, others, wanted] of cases) {
    it(`where Charter holds ${holds}`, () => {
      expect(actionFor(match, false, true)).toEqual(others);
      expect(actionFor(match, true, true)).toEqual(wanted);
    });
  }

  it('sends nothing for a pack in no index', () => {
    expect(actionFor({ kind: 'none' }, false, false)).toEqual({ kind: 'none' });
    expect(actionFor({ kind: 'elsewhere', elsewhere: ['b'] }, false, false)).toEqual(LEAVE);
  });

  it('says that the revision could not be read when no reason is known', () => {
    const held = { ...HELD, revision: null };
    expect(actionFor({ kind: 'same', held, compared: true, elsewhere: [] }, true, true)).toEqual({
      kind: 'blocked',
      reason: 'The revision of the held pack could not be read',
    });
  });
});

/** An index entry `name` with the descriptor id `D-name`, which builds on the packs of these names, by descriptor id. */
function entry(name: string, ...dependsOn: string[]): IndexPack {
  return {
    name,
    asset: `${name}.tar.gz`,
    sha256: `sha-${name}`,
    descriptor_pack_id: `D-${name}`,
    version: '1.0.0',
    depends_on: dependsOn.map((d) => ({ name: d, range: `==1 for ${name}`, descriptor_pack_id: `D-${d}` })),
  };
}

describe('packsReached', () => {
  /** The keys reached from these packs of the index, when these are left alone because they are held. */
  const keys = (index: IndexPack[], wanted: string[], leftAlone: string[] = []) =>
    packsReached(index.filter((p) => wanted.includes(p.name)), index, (p) => leftAlone.includes(p.name)).map((r) => r.key);

  it('reaches what a pack builds on, each once and in the order of the index', () => {
    const index = [entry('base'), entry('other'), entry('left', 'base'), entry('right', 'base'), entry('top', 'right', 'left')];
    expect(keys(index, ['top'])).toEqual(['D-base', 'D-left', 'D-right', 'D-top']);
  });

  it('keeps the order of the index when a pack stands before one it builds on', () => {
    expect(keys([entry('top', 'base'), entry('base')], ['top'])).toEqual(['D-top', 'D-base']);
  });

  it('stops at a pack that is left alone, and lists it', () => {
    const index = [entry('base'), entry('middle', 'base'), entry('top', 'middle')];
    expect(keys(index, ['top'], ['middle'])).toEqual(['D-middle', 'D-top']);
    expect(keys(index, ['top'], ['top'])).toEqual(['D-top']);
  });

  it('ends on a circle, and on a pack that builds on itself', () => {
    expect(keys([entry('a', 'b'), entry('b', 'a')], ['a'])).toEqual(['D-a', 'D-b']);
    expect(keys([entry('a', 'a')], ['a'])).toEqual(['D-a']);
  });

  it('goes by descriptor id, whatever name stands beside it', () => {
    const index = [entry('base'), { ...entry('top'), depends_on: [{ name: 'old-name', descriptor_pack_id: 'D-base' }] }];
    expect(keys(index, ['top'])).toEqual(['D-base', 'D-top']);
    const renamed = [entry('base'), { ...entry('top'), depends_on: [{ name: 'base', descriptor_pack_id: 'D-other' }] }];
    expect(keys(renamed, ['top'])).toEqual(['D-other', 'D-top']);
  });

  it('goes by name where the index gives no descriptor id, on either side', () => {
    const noId = { ...entry('base'), descriptor_pack_id: undefined };
    expect(keys([noId, entry('top', 'base')], ['top'])).toEqual(['base', 'D-top']);
    expect(keys([entry('base'), { ...entry('top'), depends_on: [{ name: 'base' }] }], ['top'])).toEqual(['D-base', 'D-top']);
  });

  it('ends on names and descriptor ids that occur twice, and lists a descriptor id once', () => {
    const twiceNamed = [entry('a', 'b'), { ...entry('a', 'b'), descriptor_pack_id: 'D-a2' }, entry('b', 'a')];
    expect(keys(twiceNamed, ['b'])).toEqual(['D-a', 'D-b']);
    const sameId = [entry('a'), { ...entry('a-again'), descriptor_pack_id: 'D-a' }, { ...entry('top', 'a'), depends_on: [{ name: 'a-again' }, { descriptor_pack_id: 'D-a' }] }];
    expect(keys(sameId, ['top'])).toEqual(['D-a', 'D-top']);
  });

  it('puts a pack that is in no index before the first that asks for it, once', () => {
    const index = [entry('base'), entry('left', 'gone'), entry('top', 'left', 'gone', 'base')];
    expect(keys(index, ['top'])).toEqual(['D-base', 'D-gone', 'D-left', 'D-top']);
    expect(packsReached([index[2]], index, () => false)[1]).toEqual({
      key: 'D-gone',
      descriptorId: 'D-gone',
      name: 'gone',
      pack: null,
      askedBy: [
        { name: 'left', range: '==1 for left' },
        { name: 'top', range: '==1 for top' },
      ],
    });
  });

  it('says for every pack who asks for it, also a pack that is left alone', () => {
    const index = [entry('base', 'gone'), entry('middle', 'base', 'unlisted'), entry('unlisted'), entry('top', 'middle', 'base')];
    const reached = packsReached([index[3]], index, (p) => p.name === 'middle' || p.name === 'base');
    expect(reached.map((r) => [r.key, r.askedBy.map((a) => a.name)])).toEqual([
      ['D-base', ['middle', 'top']],
      ['D-middle', ['top']],
      ['D-top', []],
    ]);
  });

  it('passes over a dependency without id and name', () => {
    expect(keys([{ ...entry('top'), depends_on: [{ range: '>=1' }] }], ['top'])).toEqual(['D-top']);
    expect(keys([{ ...entry('top'), depends_on: undefined }], ['top'])).toEqual(['D-top']);
  });
});
