import type { Type } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideSpartanHlm } from '@spartan-ng/helm/utils';

import { CharterPort } from '../data-access/charter-port';
import { ok, refused, unavailable, type Result } from '../data-access/result';
import { FixtureCharterPort, FIXTURES } from '../testing';
import { ActivationPage } from './activation.page';
import { PackPage } from './pack.page';

const PROBLEM = { title: 'Cursor expired', status: 400 };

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
  /** What a further page is asked with: the cursor and every filter. */
  asked: Asked;
  /** A port with a further page, whose later reads are answered by `later`. */
  port: (later: <T>(asked: Asked, page: T) => Result<T>) => FixtureCharterPort;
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
    asked: { pageCursor: 'c1', kind: 'directive', state: 'active' },
    port: (later) => {
      const port = new FixtureCharterPort();
      port.effectiveArtifacts = (_, query) => {
        if (!query?.pageCursor)
          return Promise.resolve(ok(query?.kind ? EFFECTIVE : FIXTURES.effective));
        const item = { ...EFFECTIVE.items[0], artifactId: 'DIRECTIVE_099' };
        const last = { ...EFFECTIVE, items: [item], pageInfo: undefined };
        return Promise.resolve(later(query, last));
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
    asked: { pageCursor: 'c1', kind: 'directive' },
    port: (later) => {
      const port = new FixtureCharterPort();
      const page = { hasNextPage: true, nextPageCursor: 'c1', pageSize: 1 };
      port.packArtifacts = (_, kind, cursor) =>
        Promise.resolve(
          cursor
            ? later(
                { pageCursor: cursor, kind },
                { items: [{ kind: 'directive', id: 'DIRECTIVE_099' }] },
              )
            : ok({ items: [{ kind: 'directive', id: 'DIRECTIVE_001' }], page }),
        );
      return port;
    },
  },
];

/** The listing with its further page asked for once, and answered by `failure`. */
async function setup(listing: Listing, failure: Result<never>) {
  const further: Asked[] = [];
  const port = listing.port(<T>(asked: Asked, page: T) => {
    further.push(asked);
    return further.length === 1 ? failure : ok(page);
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
  // What is chosen must be kept when a further page is asked for.
  for (const [name, value] of Object.entries(listing.filters)) {
    const select = Array.from(el.querySelectorAll('label'))
      .find((l) => l.querySelector('span')?.textContent === name)
      ?.querySelector('select') as HTMLSelectElement;
    select.value = value;
    select.dispatchEvent(new Event('change'));
    await settle();
  }
  await press('Load more');
  return { el, press, rows, further };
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
      expect(page.further).toEqual([listing.asked, listing.asked]);
      expect(page.rows()).toHaveLength(listing.count + 1);
      expect(page.rows()[0]).toContain(listing.shown);
      expect(page.rows().at(-1)).toContain(listing.further);
      expect(page.el.textContent).not.toContain(said);
    },
  );
});
