import type { Type } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideSpartanHlm } from '@spartan-ng/helm/utils';

import { CharterPort } from '../data-access/charter-port';
import type { PageInfo } from '../data-access/charter.models';
import { ok } from '../data-access/result';
import { FixtureCharterPort, FIXTURES } from '../testing';
import { ActivationPage } from './activation.page';
import { PackPage } from './pack.page';

const UNFINISHED = 'Charter has listed nothing so far, and has more.';
const MORE: PageInfo = { hasNextPage: true, nextPageCursor: 'c1', pageSize: 2 };
const LAST: PageInfo = { hasNextPage: false, nextPageCursor: null, pageSize: 2 };

interface Listing {
  name: string;
  page: Type<unknown>;
  inputs: Record<string, string>;
  table: string;
  empty: string;
  /** A port whose first page holds nothing, with `paging`; the page after it holds one item. */
  port: (paging: PageInfo) => FixtureCharterPort;
}

const LISTINGS: Listing[] = [
  {
    name: 'pack',
    page: PackPage,
    inputs: { packId: 'foundation' },
    table: 'app-artifact-table',
    empty: 'This pack holds no artefacts.',
    port: (paging) => {
      const port = new FixtureCharterPort();
      const item = { kind: 'directive', id: 'DIRECTIVE_001' };
      port.packArtifacts = (_, __, cursor) =>
        Promise.resolve(ok(cursor ? { items: [item], page: LAST } : { items: [], page: paging }));
      return port;
    },
  },
  {
    name: 'activation',
    page: ActivationPage,
    inputs: { activationId: 'my-project' },
    table: 'app-effective-table',
    empty: 'Charter lists no artefact for this choice.',
    port: (paging) => {
      const port = new FixtureCharterPort();
      const { effective } = FIXTURES;
      port.effectiveArtifacts = (_, query) =>
        Promise.resolve(
          ok(
            query?.pageCursor
              ? { ...effective, items: effective.items.slice(0, 1), pageInfo: LAST }
              : { ...effective, items: [], pageInfo: paging },
          ),
        );
      return port;
    },
  },
];

async function open(listing: Listing, paging: PageInfo) {
  TestBed.configureTestingModule({
    providers: [
      provideRouter([]),
      provideSpartanHlm(),
      { provide: CharterPort, useValue: listing.port(paging) },
    ],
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
  const more = () =>
    Array.from(el.querySelectorAll('button')).find((b) => b.textContent?.trim() === 'Load more');
  const table = () => el.querySelector(listing.table);
  return { el, settle, more, table };
}

describe.each(LISTINGS)('A list without items on the $name page', (listing) => {
  afterEach(() => TestBed.resetTestingModule());

  it('says that there is more, and shows it in one press, when Charter names a next page', async () => {
    const { el, settle, more, table } = await open(listing, MORE);
    expect(el.textContent).not.toContain(listing.empty);
    expect(el.textContent).toContain(UNFINISHED);
    expect(table()).toBeNull();

    more()!.click();
    await settle();
    expect(table()?.textContent).toContain('DIRECTIVE_001');
    expect(el.textContent).not.toContain(UNFINISHED);
    expect(more()).toBeUndefined();
  });

  it('says that it is empty, and offers nothing, when there is no next page', async () => {
    const { el, more, table } = await open(listing, LAST);
    expect(el.textContent).toContain(listing.empty);
    expect(el.textContent).not.toContain(UNFINISHED);
    expect(table()).toBeNull();
    expect(more()).toBeUndefined();
  });
});
