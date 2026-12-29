import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideSpartanHlm } from '@spartan-ng/helm/utils';

import { CharterPort } from '../data-access/charter-port';
import type { Activation, Offering } from '../data-access/charter.models';
import { ok, type Result } from '../data-access/result';
import { RegistrationState } from '../state';
import { FIXTURES, FixtureCharterPort } from '../testing';
import { ActivationPage } from './activation.page';

/**
 * A Charter that is slow to answer: it says what it holds at the moment it is
 * asked, and the test lets the answers through.
 */
class SlowCharter extends FixtureCharterPort {
  slow = false;
  private readonly selected: Record<string, string[]> = { directive: ['DIRECTIVE_001'] };
  private revision = 1;
  private waiting: (() => void)[] = [];

  answerWaiting(): void {
    for (const answer of this.waiting.splice(0)) answer();
  }

  private later<T>(answer: Promise<Result<T>>): Promise<Result<T>> {
    if (!this.slow) return answer;
    return new Promise((resolve) => this.waiting.push(() => resolve(answer)));
  }

  override activation(activationId: string): Promise<Result<Activation>> {
    void super.activation(activationId);
    const config = { ...FIXTURES.activation.config, selected: structuredClone(this.selected) };
    return this.later(Promise.resolve(ok({ ...FIXTURES.activation, config }, 200, `"revision-${this.revision}"`)));
  }

  override selectArtifact(...args: Parameters<FixtureCharterPort['selectArtifact']>) {
    const [, kind, artifactId] = args;
    (this.selected[kind] ??= []).push(artifactId);
    this.revision++;
    return super.selectArtifact(...args);
  }

  override offering(): Promise<Result<Offering>> {
    return this.later(super.offering());
  }
}

function provide(port: CharterPort) {
  TestBed.configureTestingModule({
    providers: [provideRouter([]), provideSpartanHlm(), { provide: CharterPort, useValue: port }, RegistrationState],
  });
}

describe('A change while the page is reading', () => {
  afterEach(() => {
    vi.useRealTimers();
    TestBed.resetTestingModule();
  });

  it('is on the page once the reads have ended, and the next change names its revision', async () => {
    const port = new SlowCharter();
    provide(port);
    const fixture = TestBed.createComponent(ActivationPage);
    fixture.componentRef.setInput('activationId', 'my-project');
    const el = fixture.nativeElement as HTMLElement;
    const settle = async () => {
      for (let i = 0; i < 3; i++) {
        fixture.detectChanges();
        await new Promise((resolve) => setTimeout(resolve));
      }
    };
    const press = (label: string, within: Element = el) =>
      Array.from(within.querySelectorAll('button')).find((b) => b.textContent?.trim() === label)!.click();
    const row = () => Array.from(el.querySelectorAll('app-effective-table tbody tr')).find((r) => r.textContent?.includes('generic-agent'))!;
    await settle();

    port.slow = true;
    press('Read again');
    await settle();
    press('Select', row());
    await settle();
    expect(port.calls.filter((c) => c.method === 'selectArtifact')).toHaveLength(1);
    port.answerWaiting();
    await settle();
    port.answerWaiting();
    await settle();

    // Offered only for what the page shows as selected.
    expect(row().textContent).toContain('Unselect');
    press('Exclude', row());
    await settle();
    expect(port.calls.find((c) => c.method === 'excludeArtifact')?.args.at(-1)).toBe('"revision-2"');
  });

  it('reads the offering again after a registration has ended, also when it was being read', async () => {
    vi.useFakeTimers();
    const port = new SlowCharter();
    provide(port);
    const state = TestBed.inject(RegistrationState);
    const pass = async (ms = 0) => {
      for (let i = 0; i < 3; i++) {
        TestBed.tick();
        await vi.advanceTimersByTimeAsync(i === 0 ? ms : 0);
      }
    };
    const offerings = () => port.calls.filter((c) => c.method === 'offering').length;
    await pass();
    expect(state.canSubmit()).toBe(true);

    state.submit({ via: 'source', dryRun: false, source: { kind: 'git', packId: 'rust', url: 'https://example.test/rust.git' } });
    await pass();
    port.slow = true;
    state.reread();
    await pass();
    const before = offerings();
    await pass(1000);
    expect(state.inHand()?.following).toBe(false);
    port.answerWaiting();
    await pass();
    expect(offerings()).toBe(before + 1);
  });
});
