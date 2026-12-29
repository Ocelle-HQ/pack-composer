import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideSpartanHlm } from '@spartan-ng/helm/utils';

import { CharterPort, type EffectiveQuery } from '../data-access/charter-port';
import type { Activation, EffectiveArtifactPage, Problem } from '../data-access/charter.models';
import { refused, unavailable, type Refused, type Result, type Unavailable } from '../data-access/result';
import { ActivationState } from '../state';
import { FixtureCharterPort } from '../testing';
import { ActivationPage } from './activation.page';

type Failure = Refused | Unavailable;
type Read = 'facts' | 'document';

const FORBIDDEN = refused({ title: 'Forbidden', status: 403, code: 'scope_missing' });
const DOWN = unavailable('charter', 'down');
const NOT_READ = 'The revision, the governance fingerprint and the counts by state could not be read';
const NOTE = 'Reading Charter again…';

/** Fails to read what stands above the sections of an activation, and more on demand. */
class FactsFail extends FixtureCharterPort {
  facts: Failure | null = null;
  list: Failure | null = null;
  document: Failure | null = null;
  /** The reads whose answers are held back until they are let through. */
  readonly slow = new Set<Read>();
  private waiting: { read: Read; answer: () => void }[] = [];

  letThrough(read: Read): void {
    this.slow.delete(read);
    for (const held of this.waiting.filter((w) => w.read === read)) held.answer();
    this.waiting = this.waiting.filter((w) => w.read !== read);
  }

  private when<T>(read: Read, answer: Promise<Result<T>>): Promise<Result<T>> {
    return this.slow.has(read) ? new Promise((resolve) => this.waiting.push({ read, answer: () => resolve(answer) })) : answer;
  }

  /** The page asks for its facts without a query, and for its list with one. */
  override effectiveArtifacts(activationId: string, query?: EffectiveQuery): Promise<Result<EffectiveArtifactPage>> {
    const answer = super.effectiveArtifacts(activationId, query);
    if (query) return this.list ? Promise.resolve(this.list) : answer;
    return this.when('facts', this.facts ? Promise.resolve(this.facts) : answer);
  }

  override activation(activationId: string): Promise<Result<Activation>> {
    const answer = super.activation(activationId);
    return this.when('document', this.document ? Promise.resolve(this.document) : answer);
  }
}

describe('The facts above the sections of an activation', () => {
  let page: HTMLElement | undefined;

  afterEach(() => {
    page?.remove();
    TestBed.resetTestingModule();
  });

  async function open(port: FactsFail) {
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideSpartanHlm(), { provide: CharterPort, useValue: port }],
    });
    const fixture = TestBed.createComponent(ActivationPage);
    fixture.componentRef.setInput('activationId', 'my-project');
    const el = (page = fixture.nativeElement as HTMLElement);
    document.body.append(el);
    const settle = async () => {
      for (let i = 0; i < 4; i++) {
        fixture.detectChanges();
        await new Promise((resolve) => setTimeout(resolve));
      }
    };
    await settle();
    const header = el.querySelector('header')!;
    const button = (label: string) => Array.from(header.querySelectorAll('button')).find((b) => b.textContent?.trim() === label);
    const press = async (label: string) => {
      expect(button(label), label).toBeDefined();
      button(label)!.focus();
      button(label)!.click();
      await settle();
    };
    const section = (name: string) => el.querySelector(`[hlmTabsContent="${name}"]`)!;
    const counts = () => el.querySelector(`[aria-label="Charter's summary of the effective set"]`);
    const buttons = () => Array.from(header.querySelectorAll('button'), (b) => b.textContent?.trim());
    return { el, header, button, buttons, press, settle, section, counts };
  }

  for (const [failure, reason, label] of [
    [FORBIDDEN, 'Charter refused to read the revision, the fingerprint and the counts: Forbidden', 'Read these again'],
    [DOWN, 'Charter is unavailable.', 'Try again'],
  ] as const) {
    it(`say why when they are ${failure.kind}, and "${label}" there reads only them again`, async () => {
      const port = new FactsFail();
      port.facts = failure;
      const { header, section, counts, press } = await open(port);
      expect(header.textContent).toContain(reason);
      expect(header.querySelector('h2')?.textContent).toBe(NOT_READ);
      expect(header.textContent).not.toContain('The Document section says why.');
      expect(header.querySelector('dl')).toBeNull();
      expect(section('effective').querySelector('app-effective-table')).not.toBeNull();

      const before = port.calls.length;
      port.facts = null;
      await press(label);
      expect(port.calls.slice(before)).toEqual([{ method: 'effectiveArtifacts', args: ['my-project', {}] }]);
      expect(header.textContent).toContain('sha256:fff');
      expect(counts()).not.toBeNull();
      expect(header.textContent).not.toContain(reason);
      expect(header.textContent).not.toContain(NOT_READ);
    });

    it(`give way to the reason when they are ${failure.kind} after "Read again"`, async () => {
      const port = new FactsFail();
      const { header, press, button } = await open(port);
      expect(header.textContent).toContain('sha256:fff');
      port.facts = failure;
      await press('Read again');
      expect(header.textContent).toContain(reason);
      expect(button(label)).toBeDefined();
    });
  }

  it('keep the reason, the button and the focus while they are read again, and then have the focus', async () => {
    const port = new FactsFail();
    port.facts = DOWN;
    const { header, press, button, settle } = await open(port);
    port.slow.add('facts');
    port.facts = null;
    await press('Try again');
    expect(header.textContent).toContain('Charter is unavailable.');
    expect(header.textContent).toContain(NOTE);
    expect(document.activeElement).toBe(button('Try again'));
    port.letThrough('facts');
    await settle();
    expect(document.activeElement).toBe(header.querySelector('app-charter-view-frame'));
    expect(document.activeElement?.textContent).toContain('sha256:fff');
  });

  it('say that they are being read, the first time', async () => {
    const port = new FactsFail();
    port.slow.add('facts');
    const { header, settle } = await open(port);
    expect(header.querySelector('app-loading-indicator')).not.toBeNull();
    expect(header.querySelector('h2')).toBeNull();
    port.letThrough('facts');
    await settle();
    expect(header.querySelector('app-loading-indicator')).toBeNull();
    expect(header.textContent).toContain('sha256:fff');
  });

  it('do not move the page by a note of their own when they are there and are read again', async () => {
    const port = new FactsFail();
    const { header, press, settle } = await open(port);
    const before = header.textContent;
    port.slow.add('facts');
    await press('Read again');
    expect(header.textContent).toBe(before);
    port.letThrough('facts');
    await settle();
    expect(header.textContent).toBe(before);
  });

  for (const failure of [FORBIDDEN, DOWN]) {
    it(`leave the reason to the sections when the whole activation is ${failure.kind} for the same one`, async () => {
      const port = new FactsFail();
      port.facts = port.list = port.document = failure;
      const { header, section, buttons } = await open(port);
      const reason = failure === DOWN ? 'Charter is unavailable.' : '403 scope_missing';
      expect(header.querySelector('h2')?.textContent).toBe(NOT_READ);
      expect(header.textContent).toContain('The Document section says why.');
      expect(header.textContent).not.toContain(reason);
      expect(buttons()).toEqual(['Read again', 'Delete']);
      expect(section('document').textContent).toContain(reason);
      expect(section('effective').textContent).toContain(reason);
    });
  }

  it('say why themselves when the activation could not be read for another reason', async () => {
    const port = new FactsFail();
    port.facts = DOWN;
    port.document = FORBIDDEN;
    const { header, section } = await open(port);
    expect(header.textContent).toContain('Charter is unavailable.');
    expect(section('document').textContent).toContain('403 scope_missing');
  });

  const refusal = (problem: Partial<Problem>) => refused({ title: 'Forbidden', status: 403, code: 'scope_missing', ...problem });

  it.each([
    [refusal({ type: 'urn:a', instance: '/activations/my-project/artifacts' }), refusal({ type: 'urn:b', instance: '/activations/my-project' })],
    [unavailable('charter', 'Not shown.'), unavailable('charter', 'Not shown either.')],
  ])('take a reason for the same one when they differ in nothing that is shown (%#)', async (facts, activation) => {
    const port = new FactsFail();
    port.facts = facts;
    port.document = activation;
    const { header, buttons } = await open(port);
    expect(header.textContent).toContain('The Document section says why.');
    expect(buttons()).toEqual(['Read again', 'Delete']);
  });

  it.each([
    [refusal({ detail: 'It needs activation:effective.' }), refusal({ detail: 'It needs activation:read.' }), 'It needs activation:effective.'],
    [unavailable('network', 'gone'), DOWN, 'The local host did not answer.'],
    [unavailable('host', 'No token.'), unavailable('host', 'No address.'), 'No token.'],
  ])('take two reasons for different ones when they say different things (%#)', async (facts, activation, said) => {
    const port = new FactsFail();
    port.facts = facts;
    port.document = activation;
    const { header } = await open(port);
    expect(header.textContent).toContain(said);
    expect(header.textContent).not.toContain('The Document section says why.');
  });

  it('do not lose the focus when the next answer leaves the reason to the sections', async () => {
    const port = new FactsFail();
    port.facts = DOWN;
    port.document = FORBIDDEN;
    const { header, press, buttons } = await open(port);
    port.facts = FORBIDDEN;
    await press('Try again');
    expect(buttons()).toEqual(['Read again', 'Delete']);
    expect(document.activeElement).toBe(header.querySelector('app-charter-view-frame'));
    expect(document.activeElement?.textContent?.trim()).toBe('The Document section says why.');
  });

  it('do not show a reason and take it back when the activation is answered last', async () => {
    const port = new FactsFail();
    port.facts = port.list = port.document = DOWN;
    port.slow.add('document');
    const { header, press, settle, counts } = await open(port);
    expect(header.querySelector('app-loading-indicator')).not.toBeNull();
    expect(header.textContent).not.toContain('Charter is unavailable.');
    port.letThrough('document');
    await settle();
    expect(header.textContent).toContain('The Document section says why.');

    port.facts = port.list = port.document = null;
    await press('Read again');
    expect(header.textContent).toContain('sha256:fff');
    port.facts = port.document = DOWN;
    port.slow.add('document');
    await press('Read again');
    expect(header.textContent).toContain('sha256:fff');
    expect(counts()).not.toBeNull();
    port.letThrough('document');
    await settle();
    expect(header.textContent).toContain('The Document section says why.');
    expect(header.textContent).not.toContain('Charter is unavailable.');
  });

  it.each([
    ['is there', null, 'sha256:fff'],
    ['is refused for another reason', FORBIDDEN, '403 scope_missing'],
  ] as const)('do not point to the Document section any more when it %s and they are answered last', async (_, answer, shown) => {
    const port = new FactsFail();
    port.facts = port.list = port.document = DOWN;
    const { header, section, press, settle } = await open(port);
    const before = header.textContent;
    port.facts = port.list = null;
    port.document = answer;
    port.slow.add('facts').add('document');
    await press('Read again');
    expect(header.textContent).toBe(before);

    port.letThrough('document');
    await settle();
    expect(section('document').textContent).not.toContain('Charter is unavailable.');
    expect(header.querySelector('app-loading-indicator')).not.toBeNull();
    expect(header.textContent).not.toContain('The Document section says why.');
    expect(header.textContent).not.toContain('Charter is unavailable.');
    port.facts = answer;
    port.letThrough('facts');
    await settle();
    expect(header.querySelector('app-loading-indicator')).toBeNull();
    expect((answer ? section('document') : header).textContent).toContain(shown);
  });

  it('stay when they fail before the activation is answered, and say that it is not settled', async () => {
    const port = new FactsFail();
    port.slow.add('document');
    const { header, press, settle } = await open(port);
    port.facts = DOWN;
    await press('Read again');
    expect(header.textContent).toContain('sha256:fff');
    expect(header.textContent).toContain(NOTE);
    port.letThrough('document');
    await settle();
    expect(header.textContent).toContain('Charter is unavailable.');
    expect(header.textContent).not.toContain(NOTE);
  });

  it('give a new reason at once where an old one stands', async () => {
    const port = new FactsFail();
    port.facts = FORBIDDEN;
    const { header, press } = await open(port);
    port.facts = DOWN;
    port.slow.add('document');
    await press('Read again');
    expect(header.textContent).toContain('Charter is unavailable.');
    expect(header.textContent).not.toContain('403 scope_missing');
  });

  it('are not said to be read again when only the Document section is', async () => {
    const port = new FactsFail();
    port.facts = DOWN;
    port.document = FORBIDDEN;
    const { header, section, settle } = await open(port);
    const before = header.textContent;
    port.slow.add('document');
    section('document').querySelector('button')!.click();
    await settle();
    expect(section('document').textContent).toContain(NOTE);
    expect(header.textContent).toBe(before);
  });

  it('are never those of another activation', async () => {
    const port = new FactsFail();
    TestBed.configureTestingModule({ providers: [ActivationState, { provide: CharterPort, useValue: port }] });
    const state = TestBed.inject(ActivationState);
    const settle = async () => {
      for (let i = 0; i < 4; i++) {
        TestBed.tick();
        await new Promise((resolve) => setTimeout(resolve));
      }
    };
    state.select('my-project');
    await settle();
    expect(state.facts().data).toBeDefined();
    port.facts = DOWN;
    port.slow.add('document');
    state.select('another');
    await settle();
    expect(state.facts()).toEqual({ status: 'loading' });
  });
});
