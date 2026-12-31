import { TestBed } from '@angular/core/testing';

import { CharterPort } from '../data-access/charter-port';
import type { PresetList } from '../data-access/charter.models';
import { ok, type Result } from '../data-access/result';
import { FIXTURES, FixtureCharterPort } from '../testing';
import { ActivationState } from './activation.state';

/** Holds back the presets once asked to, and can answer other packs for the activation. */
class PresetsLater extends FixtureCharterPort {
  packs = [FIXTURES.offering.packs[0]];
  slow = false;
  waiting: (() => void)[] = [];
  readonly asked: string[] = [];

  override activationPacks() {
    return Promise.resolve(ok({ packs: this.packs }));
  }
  override packPresets(packId: string): Promise<Result<PresetList>> {
    this.asked.push(packId);
    const answer = ok<PresetList>({ items: [{ id: `preset-of-${packId}` }] });
    return this.slow ? new Promise((resolve) => this.waiting.push(() => resolve(answer))) : Promise.resolve(answer);
  }
}

describe('The presets of an activation that is read again', () => {
  const settle = async () => {
    for (let i = 0; i < 4; i++) {
      TestBed.tick();
      await new Promise((resolve) => setTimeout(resolve));
    }
  };

  async function open() {
    const port = new PresetsLater();
    TestBed.configureTestingModule({ providers: [ActivationState, { provide: CharterPort, useValue: port }] });
    const state = TestBed.inject(ActivationState);
    state.select('my-project');
    await settle();
    expect(state.presets.view()).toMatchObject({ status: 'ready', data: [{ packId: 'foundation' }] });
    port.asked.length = 0;
    port.slow = true;
    return { port, state };
  }

  afterEach(() => TestBed.resetTestingModule());

  it('stay while they are read, once, when it holds the same packs', async () => {
    const { port, state } = await open();
    state.reloadAll();
    await settle();
    expect(state.presets.view()).toMatchObject({ status: 'ready', refreshing: true, data: [{ packId: 'foundation' }] });
    expect(port.asked).toEqual(['foundation']);
    port.waiting.forEach((answer) => answer());
    await settle();
    expect(state.presets.view().refreshing).toBeFalsy();
    expect(port.asked).toEqual(['foundation']);
  });

  it('are read from the start when it holds others', async () => {
    const { port, state } = await open();
    port.packs = [FIXTURES.offering.packs[1]];
    state.reloadAll();
    await settle();
    expect(state.presets.view()).toEqual({ status: 'loading' });
    expect(port.asked.at(-1)).toBe('python');
    port.waiting.forEach((answer) => answer());
    await settle();
    expect(state.presets.view()).toMatchObject({ status: 'ready', data: [{ packId: 'python' }] });
  });

  it('follow the order of its packs', async () => {
    const { port, state } = await open();
    port.slow = false;
    const [first, second] = FIXTURES.offering.packs;
    for (const packs of [[first, second], [second, first]]) {
      port.packs = packs;
      state.reloadAll();
      await settle();
      expect(state.presets.view().data?.map((group) => group.packId)).toEqual(packs.map((pack) => pack.packId));
    }
  });
});
