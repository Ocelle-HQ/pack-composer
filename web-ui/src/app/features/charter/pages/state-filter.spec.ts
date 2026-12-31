import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideSpartanHlm } from '@spartan-ng/helm/utils';

import { CharterPort, type EffectiveQuery } from '../data-access/charter-port';
import type { EffectiveArtifact, EffectiveArtifactPage } from '../data-access/charter.models';
import { ok, refused, unavailable, type Result } from '../data-access/result';
import { FixtureCharterPort, FIXTURES } from '../testing';
import { ActivationPage } from './activation.page';

/** Answers the unfiltered read as `summary` says, and the list by the state asked for. */
class FilteringPort extends FixtureCharterPort {
  summary: Result<EffectiveArtifactPage> | Promise<Result<EffectiveArtifactPage>> = summaryOf({ active: 2, inactive: 1 });
  items: EffectiveArtifact[] = [...FIXTURES.effective.items, { ...FIXTURES.effective.items[0], artifactId: 'DIRECTIVE_002', state: 'inactive' }];
  /** The activation and state of each read of the list. */
  readonly listReads: { id: string; state: string | undefined }[] = [];

  constructor() {
    const config = { ...FIXTURES.activation.config, deactivated: { directive: ['DIRECTIVE_002'] } };
    super({ activation: ok({ ...FIXTURES.activation, config }, 200, '"sha256:etag"') });
  }

  override effectiveArtifacts(activationId: string, query?: EffectiveQuery) {
    // The page reads the summary without a query, and the list always with one.
    if (query === undefined) return Promise.resolve(this.summary);
    this.listReads.push({ id: activationId, state: query.state });
    const items = this.items.filter((i) => query.state === undefined || i.state === query.state);
    return Promise.resolve(ok({ ...FIXTURES.effective, items, pageInfo: undefined }));
  }

  override reactivateArtifact(activationId: string, kind: string, artifactId: string, ifMatch: string) {
    this.items = this.items.map((i) => ({ ...i, state: 'active' }));
    this.summary = summaryOf({ active: 3 });
    return super.reactivateArtifact(activationId, kind, artifactId, ifMatch);
  }
}

function summaryOf(summary: Record<string, number>): Result<EffectiveArtifactPage> {
  return ok({ ...FIXTURES.effective, summary });
}

async function setup() {
  const port = new FilteringPort();
  TestBed.configureTestingModule({
    providers: [provideRouter([]), provideSpartanHlm(), { provide: CharterPort, useValue: port }],
  });
  const fixture = TestBed.createComponent(ActivationPage);
  const settle = async () => {
    await new Promise((resolve) => setTimeout(resolve, 0));
    await fixture.whenStable();
  };
  const open = async (activationId: string) => {
    fixture.componentRef.setInput('activationId', activationId);
    await settle();
  };
  await open('my-project');
  const el = fixture.nativeElement as HTMLElement;
  const select = () =>
    Array.from(el.querySelectorAll('label')).find((l) => l.textContent?.trim().startsWith('State'))!.querySelector('select')!;
  const shown = () => select().selectedOptions[0]?.textContent?.trim();
  const offered = () => Array.from(select().options, (o) => o.textContent?.trim());
  /** Picks an option as a browser does: only another one than the one shown is a change. */
  const choose = async (label: string) => {
    expect(offered()).toContain(label);
    if (shown() === label) return;
    select().selectedIndex = offered().indexOf(label);
    select().dispatchEvent(new Event('change'));
    await settle();
  };
  const press = async (label: string) => {
    const button = Array.from(el.querySelectorAll('button')).find((b) => b.textContent?.trim() === label);
    expect(button).toBeDefined();
    button!.click();
    await settle();
  };
  const counts = () => Array.from(el.querySelectorAll('ul[aria-label^="Charter\'s summary"] li'), (li) => li.textContent?.trim());
  const rows = () => el.querySelectorAll('app-effective-table tbody tr').length;
  const turn = async () => {
    await new Promise((resolve) => setTimeout(resolve, 0));
    fixture.detectChanges();
  };
  return { port, turn, open, press, choose, shown, offered, counts, rows, lastRead: () => port.listReads.at(-1) };
}

describe('The State filter', () => {
  afterEach(() => TestBed.resetTestingModule());

  type Page = Awaited<ReturnType<typeof setup>>;
  const cases: { when: string; act: (page: Page) => Promise<void>; counts: string[] }[] = [
    { when: "a change after which Charter's summary leaves it out", act: (page) => page.press('Reactivate'), counts: ['active3'] },
    {
      when: 'a new read whose summary leaves it out',
      act: (page) => {
        page.port.summary = summaryOf({ active: 3 });
        return page.press('Read again');
      },
      counts: ['active3'],
    },
    {
      when: 'a new read whose summary Charter refuses',
      act: (page) => {
        page.port.summary = refused({ title: 'Forbidden', status: 403 });
        return page.press('Read again');
      },
      counts: [],
    },
    {
      when: 'a new read whose summary never comes',
      act: (page) => {
        page.port.summary = unavailable('charter', 'socket hang up');
        return page.press('Read again');
      },
      counts: [],
    },
  ];

  for (const { when, act, counts } of cases) {
    it(`shows the state the list asks for after ${when}, and leads back to every state`, async () => {
      const page = await setup();
      await page.choose('inactive');
      expect(page.lastRead()).toEqual({ id: 'my-project', state: 'inactive' });
      const reads = page.port.listReads.length;

      await act(page);
      expect(page.port.listReads.length).toBeGreaterThan(reads);
      expect(page.lastRead()).toEqual({ id: 'my-project', state: 'inactive' });
      expect(page.shown()).toBe('inactive');
      expect(page.counts()).toEqual(counts);

      await page.choose('every state');
      expect(page.lastRead()).toEqual({ id: 'my-project', state: undefined });
      expect(page.shown()).toBe('every state');
      expect(page.offered()).not.toContain('inactive');
      expect(page.rows()).toBe(3);
    });
  }

  it('lets go of a state Charter no longer names once another is chosen', async () => {
    const page = await setup();
    await page.choose('inactive');
    await page.press('Reactivate');
    await page.choose('active');
    expect(page.lastRead()).toEqual({ id: 'my-project', state: 'active' });
    expect(page.shown()).toBe('active');
    expect(page.offered()).toEqual(['every state', 'active']);
  });

  it("offers a state once, at Charter's place, when Charter names it again", async () => {
    const page = await setup();
    await page.choose('inactive');
    await page.press('Reactivate');
    expect(page.offered()).toEqual(['every state', 'active', 'inactive']);
    page.port.summary = summaryOf({ inactive: 1, active: 2 });
    await page.press('Read again');
    expect(page.offered()).toEqual(['every state', 'inactive', 'active']);
    expect(page.shown()).toBe('inactive');
  });

  it('offers a state once when Charter counts it as 0', async () => {
    const page = await setup();
    await page.choose('inactive');
    page.port.summary = summaryOf({ active: 3, inactive: 0 });
    await page.press('Read again');
    expect(page.offered()).toEqual(['every state', 'active', 'inactive']);
    expect(page.shown()).toBe('inactive');
    expect(page.counts()).toEqual(['active3', 'inactive0']);
  });

  it('keeps showing the chosen state when another activation is opened', async () => {
    const page = await setup();
    await page.choose('inactive');
    let answer!: (summary: Result<EffectiveArtifactPage>) => void;
    page.port.summary = new Promise((resolve) => (answer = resolve));
    const opened = page.open('other-project');
    await page.turn();
    expect(page.counts()).toEqual([]);
    expect(page.lastRead()).toEqual({ id: 'other-project', state: 'inactive' });
    expect(page.shown()).toBe('inactive');

    answer(summaryOf({ active: 3 }));
    await opened;
    expect(page.counts()).toEqual(['active3']);
    expect(page.shown()).toBe('inactive');
  });
});
