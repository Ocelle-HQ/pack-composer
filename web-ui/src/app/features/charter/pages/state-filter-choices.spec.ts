import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideSpartanHlm } from '@spartan-ng/helm/utils';

import { CharterPort, type EffectiveQuery } from '../data-access/charter-port';
import type { EffectiveArtifact, EffectiveArtifactPage } from '../data-access/charter.models';
import { ok, refused, type Result } from '../data-access/result';
import { FixtureCharterPort, FIXTURES } from '../testing';
import { ActivationPage } from './activation.page';

const [directive] = FIXTURES.effective.items;
const ITEMS: EffectiveArtifact[] = [
  directive,
  { ...directive, artifactId: 'DIRECTIVE_002' },
  { ...directive, artifactId: 'DIRECTIVE_003', state: 'inactive' },
];

/** Answers as a running Charter does: six counts in the summary, and a refusal for a state that is none. */
class CountingPort extends FixtureCharterPort {
  /** The state of each read of the list. */
  readonly listReads: (string | undefined)[] = [];

  override effectiveArtifacts(_activationId: string, query?: EffectiveQuery): Promise<Result<EffectiveArtifactPage>> {
    // The page reads the summary without a query, and the list always with one.
    if (query !== undefined) this.listReads.push(query.state);
    const state = query?.state;
    if (state !== undefined && !['active', 'inactive', 'excluded'].includes(state)) {
      const detail = `The query parameter state is "${state}", which is not one of active, inactive or excluded.`;
      return Promise.resolve(refused({ title: 'Invalid request', status: 400, detail }));
    }
    const summary = { active: 2, inactive: 1, excluded: 0, required: 4, locked: 5, skipped: 6 };
    const items = ITEMS.filter((i) => state === undefined || i.state === state);
    return Promise.resolve(ok({ ...FIXTURES.effective, summary, items, pageInfo: undefined }));
  }
}

async function setup() {
  const port = new CountingPort();
  TestBed.configureTestingModule({
    providers: [provideRouter([]), provideSpartanHlm(), { provide: CharterPort, useValue: port }],
  });
  const fixture = TestBed.createComponent(ActivationPage);
  fixture.componentRef.setInput('activationId', 'my-project');
  const settle = async () => {
    await new Promise((resolve) => setTimeout(resolve, 0));
    await fixture.whenStable();
  };
  await settle();
  const el = fixture.nativeElement as HTMLElement;
  const select = () =>
    Array.from(el.querySelectorAll('label')).find((l) => l.textContent?.trim().startsWith('State'))!.querySelector('select')!;
  const offered = () => Array.from(select().options, (o) => o.text);
  const choose = async (label: string) => {
    select().selectedIndex = offered().indexOf(label);
    select().dispatchEvent(new Event('change'));
    await settle();
  };
  const refusals = () => Array.from(el.querySelectorAll('app-problem-view p'), (p) => p.textContent?.trim());
  const counts = () => Array.from(el.querySelectorAll('ul[aria-label^="Charter\'s summary"] li'), (li) => li.textContent?.trim());
  const rows = () => el.querySelectorAll('app-effective-table tbody tr').length;
  return { port, offered, choose, refusals, counts, rows };
}

describe('The choices of the State filter', () => {
  afterEach(() => TestBed.resetTestingModule());

  it('are every state and the three states Charter can be asked for', async () => {
    const page = await setup();
    expect(page.offered()).toEqual(['every state', 'active', 'inactive', 'excluded']);
  });

  it('each ask Charter for what they say, and none is refused', async () => {
    const page = await setup();
    const [everyState, ...states] = page.offered();
    for (const state of states) {
      await page.choose(state);
      expect(page.refusals()).toEqual([]);
      expect(page.port.listReads.at(-1)).toBe(state);
      expect(page.rows()).toBe(ITEMS.filter((i) => i.state === state).length);
    }
    await page.choose(everyState);
    expect(page.refusals()).toEqual([]);
    expect(page.port.listReads).toEqual([undefined, ...states, undefined]);
    expect(page.rows()).toBe(ITEMS.length);
  });

  it("leave Charter's six counts above the list as they are", async () => {
    const page = await setup();
    expect(page.counts()).toEqual(['active2', 'inactive1', 'excluded0', 'required4', 'locked5', 'skipped6']);
  });
});
