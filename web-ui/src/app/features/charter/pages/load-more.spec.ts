import type { Type } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideSpartanHlm } from '@spartan-ng/helm/utils';

import { CharterPort } from '../data-access/charter-port';
import type { ArtifactPage } from '../data-access/charter.models';
import { ok, refused, unavailable, type Result } from '../data-access/result';
import { FixtureCharterPort, FIXTURES } from '../testing';
import { ActivationPage } from './activation.page';
import { PackPage } from './pack.page';

const PROBLEM = { title: 'Stale input', status: 400, code: 'stale_input' };

interface Asked {
  pageCursor?: string;
  kind?: string;
  state?: string;
}

interface Listing {
  name: string;
  page: Type<unknown>;
  inputs: Record<string, string>;
  rows: string;
  shown: string;
  /** The rows of the first page. */
  count: number;
  further: string;
  /** What is chosen in each filter, by its label. */
  filters: Record<string, string>;
  /** What every read must then ask for. */
  chosen: Asked;
  /** A port with two pages, whose reads are answered by `read`. */
  port: (read: <T>(asked: Asked, first: T, further: T) => Result<T>) => FixtureCharterPort;
}

const EFFECTIVE = {
  ...FIXTURES.effective,
  items: FIXTURES.effective.items.filter((item) => item.kind === 'directive'),
};

const LISTINGS: Listing[] = [
  {
    name: 'activation',
    page: ActivationPage,
    inputs: { activationId: 'my-project' },
    rows: 'app-effective-table tbody tr',
    shown: 'DIRECTIVE_001',
    count: EFFECTIVE.items.length,
    further: 'DIRECTIVE_099',
    filters: { Kind: 'directive', State: 'active' },
    chosen: { kind: 'directive', state: 'active' },
    port: (read) => {
      const port = new FixtureCharterPort();
      port.effectiveArtifacts = (_, query = {}) => {
        const item = { ...EFFECTIVE.items[0], artifactId: 'DIRECTIVE_099' };
        const further = { ...EFFECTIVE, items: [item], pageInfo: undefined };
        return Promise.resolve(read(query, query.kind ? EFFECTIVE : FIXTURES.effective, further));
      };
      return port;
    },
  },
  {
    name: 'pack',
    page: PackPage,
    inputs: { packId: 'foundation' },
    rows: 'app-artifact-table tbody tr',
    shown: 'DIRECTIVE_001',
    count: 1,
    further: 'DIRECTIVE_099',
    filters: { Kind: 'directive' },
    chosen: { kind: 'directive' },
    port: (read) => {
      const port = new FixtureCharterPort();
      const page = { hasNextPage: true, nextPageCursor: 'c1', pageSize: 1 };
      port.packArtifacts = (_, kind, pageCursor) =>
        Promise.resolve(
          read<ArtifactPage>(
            { pageCursor, kind },
            { items: [{ kind: 'directive', id: 'DIRECTIVE_001' }], page },
            { items: [{ kind: 'directive', id: 'DIRECTIVE_099' }] },
          ),
        );
      return port;
    },
  },
];

/** The listing with its further page asked for once, and answered by `failure`. */
async function setup(listing: Listing, failure: Result<never>) {
  const reads: Asked[] = [];
  const port = listing.port(<T>(asked: Asked, first: T, further: T) => {
    reads.push(asked);
    if (!asked.pageCursor) return ok(first);
    return reads.filter((r) => r.pageCursor).length === 1 ? failure : ok(further);
  });
  TestBed.configureTestingModule({
    providers: [provideRouter([]), provideSpartanHlm(), { provide: CharterPort, useValue: port }],
  });
  const fixture = TestBed.createComponent(listing.page);
  for (const [name, value] of Object.entries(listing.inputs)) {
    fixture.componentRef.setInput(name, value);
  }
  const settle = async () => {
    await new Promise((resolve) => setTimeout(resolve, 0));
    await fixture.whenStable();
  };
  await settle();
  const el = fixture.nativeElement as HTMLElement;
  const press = async (text: string) => {
    const button = Array.from(el.querySelectorAll('button')).find(
      (b) => b.textContent?.trim() === text,
    );
    expect(button).toBeDefined();
    button!.click();
    await settle();
  };
  const rows = () => Array.from(el.querySelectorAll(listing.rows)).map((r) => r.textContent ?? '');
  for (const [name, value] of Object.entries(listing.filters)) {
    const select = Array.from(el.querySelectorAll('label'))
      .find((l) => l.querySelector('span')?.textContent === name)
      ?.querySelector('select') as HTMLSelectElement;
    select.value = value;
    select.dispatchEvent(new Event('change'));
    await settle();
  }
  await press('Load more');
  return { el, press, rows, reads };
}

describe.each(LISTINGS)('Further pages on the $name page', (listing) => {
  afterEach(() => TestBed.resetTestingModule());

  it.each([
    ['refuses', refused(PROBLEM), PROBLEM.title, 'Load more'],
    ['does not answer', unavailable('charter', 'down'), 'Charter is unavailable', 'Try again'],
  ])(
    'keeps the rows when Charter %s, and reads the same page again',
    async (_, failure, said, retry) => {
      const page = await setup(listing, failure);
      expect(page.el.textContent).toContain(said);
      expect(page.rows()).toHaveLength(listing.count);
      expect(page.rows()[0]).toContain(listing.shown);

      await page.press(retry);
      const further = { ...listing.chosen, pageCursor: 'c1' };
      expect(page.reads.slice(-3)).toEqual([listing.chosen, further, further]);
      expect(page.rows()).toHaveLength(listing.count + 1);
      expect(page.rows()[0]).toContain(listing.shown);
      expect(page.rows().at(-1)).toContain(listing.further);
      expect(page.el.textContent).not.toContain(said);
    },
  );
});
