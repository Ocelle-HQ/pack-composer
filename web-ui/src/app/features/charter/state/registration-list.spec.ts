import { actionFor, type ListAction } from './registration-list';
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
