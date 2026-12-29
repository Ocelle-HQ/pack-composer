import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideSpartanHlm } from '@spartan-ng/helm/utils';

import { CharterPort } from '../data-access/charter-port';
import type { ActivationPackList, PresetList } from '../data-access/charter.models';
import { ok, refused, unavailable, type Result } from '../data-access/result';
import { FixtureCharterPort } from '../testing';
import { ActivationPage } from './activation.page';

/** Cannot read the packs of an activation until `failure` is taken away. */
class PacksFail extends FixtureCharterPort {
  constructor(public failure: Result<ActivationPackList> | null) {
    super();
  }
  override activationPacks(activationId: string) {
    const answer = super.activationPacks(activationId);
    return this.failure ? Promise.resolve(this.failure) : answer;
  }
  override packPresets(packId: string) {
    void super.packPresets(packId);
    return Promise.resolve(ok<PresetList>({ items: [{ id: 'lean-start' }] }));
  }
}

describe('The presets of an activation whose packs could not be read', () => {
  afterEach(() => TestBed.resetTestingModule());

  async function open(failure: Result<ActivationPackList> | null) {
    const port = new PacksFail(failure);
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideSpartanHlm(), { provide: CharterPort, useValue: port }],
    });
    const fixture = TestBed.createComponent(ActivationPage);
    fixture.componentRef.setInput('activationId', 'my-project');
    const settle = async () => {
      for (let i = 0; i < 4; i++) {
        fixture.detectChanges();
        await new Promise((resolve) => setTimeout(resolve));
      }
    };
    await settle();
    const el = fixture.nativeElement as HTMLElement;
    const reads = (method: string) => port.calls.filter((c) => c.method === method).length;
    const press = async (label: string, within: Element) => {
      const button = Array.from(within.querySelectorAll('button')).find((b) => b.textContent?.trim() === label);
      expect(button, label).toBeDefined();
      button!.click();
      await settle();
    };
    return { port, el, section: el.querySelector('[hlmTabsContent="presets"]')!, reads, press };
  }

  for (const [failure, reason, label] of [
    [refused({ title: 'Forbidden', status: 403, code: 'scope_missing' }), "Charter refused to list this activation's packs: Forbidden", 'Read it again'],
    [unavailable('charter', 'down'), 'Charter is unavailable.', 'Try again'],
  ] as const) {
    it(`say why when that was ${failure.kind}, and "${label}" there reads the packs again`, async () => {
      const { port, section, reads, press } = await open(failure);
      expect(section.textContent).toContain(reason);
      expect(section.querySelector('app-loading-indicator')).toBeNull();
      expect(reads('packPresets')).toBe(0);

      await press(label, section);
      expect(reads('activationPacks')).toBe(2);
      expect(section.textContent).toContain(reason);

      port.failure = null;
      await press(label, section);
      expect(reads('activationPacks')).toBe(3);
      expect(reads('packPresets')).toBe(1);
      expect(section.textContent).not.toContain(reason);
      expect(section.textContent).toContain('lean-start');
    });
  }

  it('say it also after they were shown, and are back after "Read again" for the page', async () => {
    const { port, el, section, reads, press } = await open(null);
    expect(section.textContent).toContain('lean-start');
    port.failure = unavailable('charter', 'down');
    await press('Read again', el);
    expect(section.textContent).toContain('Charter is unavailable.');

    const before = [reads('activationPacks'), reads('packPresets')];
    port.failure = null;
    await press('Read again', el);
    expect(section.textContent).toContain('lean-start');
    expect([reads('activationPacks'), reads('packPresets')]).toEqual(before.map((n) => n + 1));
  });
});
