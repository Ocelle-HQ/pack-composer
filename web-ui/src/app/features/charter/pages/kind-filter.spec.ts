import type { Type } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideSpartanHlm } from '@spartan-ng/helm/utils';

import { CharterPort, type EffectiveQuery } from '../data-access/charter-port';
import type { ArtifactPage, EffectiveArtifactPage, KindTaxonomy } from '../data-access/charter.models';
import { ok, refused, unavailable, type Result } from '../data-access/result';
import { FixtureCharterPort, FIXTURES } from '../testing';
import { ActivationPage } from './activation.page';
import { PackPage } from './pack.page';

const listed = { artifacts: { href: '/api/v1/packs/{packId}/artifacts', templated: true } };
/** Each page leaves out a kind the other offers. As in Charter's answer, the kinds a pack lists carry a link to that list. */
const KINDS = ok({
  kinds: [
    { kind: 'directive', artifact: true, activatable: true, _links: listed },
    { kind: 'glossary', artifact: true, activatable: false, _links: listed },
    { kind: 'overlay', artifact: false, activatable: true },
  ],
} as KindTaxonomy);
const REFUSED = refused({ title: 'Forbidden', status: 403, detail: 'The token does not hold offering:read.' });
const UNAVAILABLE = unavailable('network', 'The network is down.');

/** Answers the kinds as `kindsAnswer` says, and each list by the filters asked for. */
class KindsPort extends FixtureCharterPort {
  kindsAnswer: Result<KindTaxonomy> | Promise<Result<KindTaxonomy>> = KINDS;
  kindsReads = 0;
  /** The filters and the page of each read of the list. */
  readonly listReads: { kind?: string; state?: string; pageCursor?: string }[] = [];

  override kinds() {
    this.kindsReads++;
    return Promise.resolve(this.kindsAnswer);
  }

  override packArtifacts(_packId: string, kind?: string, pageCursor?: string): Promise<Result<ArtifactPage>> {
    this.listReads.push({ kind, pageCursor });
    const all = ['directive', 'glossary'].map((k) => ({ kind: k, id: `${k}-${pageCursor ?? 'c0'}`, title: k }));
    const pageInfo = { hasNextPage: pageCursor === undefined, nextPageCursor: 'c1', pageSize: 2 };
    return Promise.resolve(ok({ items: all.filter((a) => kind === undefined || a.kind === kind), pageInfo }));
  }

  override effectiveArtifacts(_activationId: string, query?: EffectiveQuery): Promise<Result<EffectiveArtifactPage>> {
    // The page reads the summary without a query, and the list always with one.
    if (query !== undefined) this.listReads.push(query);
    const [directive] = FIXTURES.effective.items;
    const items = [directive, { ...directive, kind: 'overlay', state: 'inactive' }].filter(
      (i) => (!query?.kind || i.kind === query.kind) && (!query?.state || i.state === query.state),
    );
    return Promise.resolve(ok({ ...FIXTURES.effective, items, pageInfo: undefined }));
  }

  /** Leaves the next reads of the kinds without an answer until the function it returns gives one. */
  holdKinds(): (answer: Result<KindTaxonomy>) => void {
    let answer!: (answer: Result<KindTaxonomy>) => void;
    this.kindsAnswer = new Promise((resolve) => (answer = resolve));
    return answer;
  }
}

interface PageCase {
  name: string;
  component: Type<unknown>;
  inputs: Record<string, string>;
  offered: string[];
  /** A kind only this page offers. */
  own: string;
}

const PACK: PageCase = {
  name: 'a pack',
  component: PackPage,
  inputs: { packId: 'foundation' },
  offered: ['every kind', 'directive', 'glossary'],
  own: 'glossary',
};
const ACTIVATION: PageCase = {
  name: 'an activation',
  component: ActivationPage,
  inputs: { activationId: 'my-project' },
  offered: ['every kind', 'directive', 'overlay'],
  own: 'overlay',
};

async function setup({ component, inputs }: PageCase, port = new KindsPort()) {
  TestBed.configureTestingModule({
    providers: [provideRouter([]), provideSpartanHlm(), { provide: CharterPort, useValue: port }],
  });
  const fixture = TestBed.createComponent(component);
  for (const [name, value] of Object.entries(inputs)) fixture.componentRef.setInput(name, value);
  /** Lets every answer that is there come in; unlike whenStable(), it does not wait for one that is held. */
  const settle = async () => {
    for (let turn = 0; turn < 4; turn++) {
      await new Promise((resolve) => setTimeout(resolve, 0));
      fixture.detectChanges();
    }
  };
  await settle();
  const el = fixture.nativeElement as HTMLElement;
  const textsOf = (selector: string, root = el) => Array.from(root.querySelectorAll(selector), (e) => e.textContent?.trim() ?? '');
  const select = (label: string) =>
    Array.from(el.querySelectorAll('label')).find((l) => l.querySelector('span')?.textContent === label)!.querySelector('select')!;
  /** The open tab, which holds the filters and the list; the other tabs have words of their own. */
  const tab = () => select('Kind').closest<HTMLElement>('[role="tabpanel"]')!;
  const offered = () => Array.from(select('Kind').options, (o) => o.text);
  const choose = async (label: string, value: string) => {
    select(label).value = value;
    select(label).dispatchEvent(new Event('change'));
    await settle();
  };
  const button = (label: string) => {
    expect(textsOf('button')).toContain(label);
    return Array.from(el.querySelectorAll('button')).find((b) => b.textContent?.trim() === label)!;
  };
  /** Presses a button as a keyboard does, with the focus on it. */
  const press = async (label: string) => {
    button(label).focus();
    button(label).click();
    await settle();
  };
  const focused = () => {
    const active = document.activeElement;
    if (active === document.body) return 'nothing';
    return active === select('Kind') ? 'the Kind filter' : active?.textContent?.trim();
  };
  return {
    port,
    el,
    settle,
    offered,
    choose,
    button,
    press,
    focused,
    buttons: () => textsOf('button'),
    alert: () => textsOf('[role="alert"]', tab()).join(' '),
    status: () => textsOf('[role="status"]', tab()).filter(Boolean).join(' '),
    rows: () => el.querySelectorAll('app-artifact-table tbody tr, app-effective-table tbody tr').length,
    lastRead: () => port.listReads.at(-1),
  };
}

/** Opens the page while the kinds are answered so. */
function openWith(page: PageCase, kinds: Result<KindTaxonomy>) {
  const port = new KindsPort();
  port.kindsAnswer = kinds;
  return setup(page, port);
}

describe('The Kind filter', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    TestBed.resetTestingModule();
  });

  for (const page of [PACK, ACTIVATION]) {
    describe(`of ${page.name}`, () => {
      const failures = [
        {
          when: 'Charter refuses to list the kinds',
          kinds: REFUSED,
          says: ['Charter refused to list the kinds: Forbidden', '403', 'The token does not hold offering:read.'],
        },
        {
          when: 'the host cannot reach Charter',
          kinds: unavailable('charter', 'connect ECONNREFUSED', { title: 'Charter unavailable', status: 502, detail: 'connect ECONNREFUSED' }),
          says: ['The kinds to filter by could not be read. connect ECONNREFUSED'],
        },
        { when: 'nothing answers', kinds: UNAVAILABLE, says: ['The kinds to filter by could not be read. The network is down.'] },
      ];
      for (const { when, kinds, says } of failures) {
        it(`says why it has no kinds when ${when}`, async () => {
          const view = await openWith(page, kinds);
          for (const text of says) expect(view.alert()).toContain(text);
          expect(view.buttons()).toContain('Try again');
          expect(view.status()).toBe('');
          expect(view.offered()).toEqual(['every kind']);
        });
      }

      it('says that the kinds are being read until they are there', async () => {
        const port = new KindsPort();
        const answer = port.holdKinds();
        const view = await setup(page, port);
        expect(view.status()).toBe('Reading the kinds');
        expect(view.alert()).toBe('');

        answer(KINDS);
        await view.settle();
        expect(view.status()).toBe('');
        expect(view.offered()).toEqual(page.offered);
      });

      it('offers the kinds Charter lists for it, and the list is asked for the chosen one', async () => {
        const view = await openWith(page, KINDS);
        expect(view.offered()).toEqual(page.offered);
        expect(view.alert() + view.status()).toBe('');
        expect(view.buttons()).not.toContain('Try again');
        expect(view.rows()).toBe(2);

        await view.choose('Kind', page.own);
        expect(view.lastRead()?.kind).toBe(page.own);
        expect(view.rows()).toBe(1);
      });

      it('says nothing more when Charter lists no kind for it', async () => {
        const view = await openWith(page, ok({ kinds: [{ kind: 'lifecycle', artifact: false, activatable: false }] }));
        expect(view.offered()).toEqual(['every kind']);
        expect(view.alert() + view.status()).toBe('');
        expect(view.buttons()).not.toContain('Try again');
      });

      for (const [was, kinds] of [['refused', REFUSED], ['unavailable', UNAVAILABLE]] as const) {
        it(`asks again when the kinds were ${was}, and has them and the focus once they are answered`, async () => {
          const view = await openWith(page, kinds);
          const answer = view.port.holdKinds();
          await view.press('Try again');
          expect(view.status()).toBe('Reading the kinds again…');
          expect(view.button('Try again').disabled).toBe(false);
          expect(view.focused()).toBe('Try again');

          answer(KINDS);
          await view.settle();
          expect(view.alert() + view.status()).toBe('');
          expect(view.buttons()).not.toContain('Try again');
          expect(view.offered()).toEqual(page.offered);
          expect(view.focused()).toBe('the Kind filter');

          await view.choose('Kind', page.own);
          expect(view.lastRead()?.kind).toBe(page.own);
          expect(view.rows()).toBe(1);
        });
      }

      const again = [
        { from: 'refused', first: REFUSED, to: 'refused', then: refused({ title: 'Gone', status: 410 }), says: 'Charter refused to list the kinds: Gone' },
        { from: 'refused', first: REFUSED, to: 'unavailable', then: UNAVAILABLE, says: 'The network is down.' },
        { from: 'unavailable', first: UNAVAILABLE, to: 'refused', then: REFUSED, says: 'The token does not hold offering:read.' },
      ];
      for (const { from, first, to, then, says } of again) {
        it(`says so when it asks again and the kinds, first ${from}, are ${to}`, async () => {
          const view = await openWith(page, first);
          const answer = view.port.holdKinds();
          await view.press('Try again');
          expect(view.status()).toBe('Reading the kinds again…');
          expect(view.alert()).not.toContain(says);

          answer(then);
          await view.settle();
          expect(view.alert()).toContain(says);
          expect(view.status()).toBe('The kinds still could not be read.');
          expect(view.focused()).toBe('Try again');
          expect(view.button('Try again').disabled).toBe(false);
        });
      }

      it('leaves the focus where the person put it while the kinds were read again', async () => {
        const view = await openWith(page, REFUSED);
        const answer = view.port.holdKinds();
        await view.press('Try again');
        const link = view.el.querySelector<HTMLElement>('app-breadcrumb a')!;
        link.focus();
        answer(KINDS);
        await view.settle();
        expect(view.offered()).toEqual(page.offered);
        expect(document.activeElement === link).toBe(true);
      });

      it('gives the filter the focus without scrolling away from what the person reads', async () => {
        const view = await openWith(page, REFUSED);
        const focus = vi.spyOn(HTMLSelectElement.prototype, 'focus');
        view.port.kindsAnswer = KINDS;
        await view.press('Try again');
        expect(view.focused()).toBe('the Kind filter');
        expect(focus.mock.calls).toEqual([[{ preventScroll: true }]]);
      });

      for (const { answered, kinds, offers } of [
        { answered: 'there', kinds: KINDS, offers: page.offered },
        { answered: 'refused again', kinds: REFUSED, offers: ['every kind'] },
      ]) {
        it(`leaves the focus on nothing when the person left the button and the kinds are ${answered}`, async () => {
          const view = await openWith(page, REFUSED);
          const answer = view.port.holdKinds();
          await view.press('Try again');
          view.button('Try again').blur();
          answer(kinds);
          await view.settle();
          expect(view.offered()).toEqual(offers);
          expect(view.status()).not.toBe('Reading the kinds again…');
          expect(view.focused()).toBe('nothing');
        });
      }
    });
  }

  describe('leaves the list alone', () => {
    const states = [
      { kinds: 'refused', open: (page: PageCase) => openWith(page, REFUSED) },
      { kinds: 'unavailable', open: (page: PageCase) => openWith(page, UNAVAILABLE) },
      {
        kinds: 'still being read',
        open: (page: PageCase) => {
          const port = new KindsPort();
          port.holdKinds();
          return setup(page, port);
        },
      },
    ];
    for (const { kinds, open } of states) {
      it(`of a pack while the kinds are ${kinds}, with more to load`, async () => {
        const view = await open(PACK);
        expect(view.rows()).toBe(2);
        await view.press('Load more');
        expect(view.lastRead()?.pageCursor).toBe('c1');
        expect(view.rows()).toBe(4);
      });

      it(`of an activation while the kinds are ${kinds}, with the State filter`, async () => {
        const view = await open(ACTIVATION);
        expect(view.rows()).toBe(2);
        await view.choose('State', 'inactive');
        expect(view.lastRead()?.state).toBe('inactive');
        expect(view.rows()).toBe(1);
      });
    }
  });

  describe('when the page of an activation reads again', () => {
    const occasions = [
      { was: 'refused', kinds: REFUSED, when: 'on "Read again"', label: 'Read again' },
      { was: 'unavailable', kinds: UNAVAILABLE, when: 'on "Read again"', label: 'Read again' },
      { was: 'refused', kinds: REFUSED, when: 'after a write', label: 'Unselect' },
    ];
    for (const { was, kinds, when, label } of occasions) {
      it(`has the kinds that were ${was} before, ${when}`, async () => {
        const view = await openWith(ACTIVATION, kinds);
        view.port.kindsAnswer = KINDS;
        await view.press(label);
        expect(view.offered()).toEqual(ACTIVATION.offered);
        expect(view.alert()).toBe('');
        expect(view.port.kindsReads).toBe(2);
      });
    }

    it('does not read again the kinds it has', async () => {
      const view = await openWith(ACTIVATION, KINDS);
      const reads = view.port.listReads.length;
      await view.press('Read again');
      expect(view.port.listReads.length).toBe(reads + 1);
      expect(view.port.kindsReads).toBe(1);
    });

    it('does not move the focus when no one asked at the filter', async () => {
      const view = await openWith(ACTIVATION, REFUSED);
      view.port.kindsAnswer = KINDS;
      view.button('Read again').click();
      await view.settle();
      expect(view.offered()).toEqual(ACTIVATION.offered);
      expect(view.focused()).toBe('nothing');
    });

    it('does not move the focus for a press that was answered before', async () => {
      const view = await openWith(ACTIVATION, REFUSED);
      await view.press('Try again');
      expect(view.status()).toBe('The kinds still could not be read.');
      view.button('Try again').blur();
      view.port.kindsAnswer = KINDS;
      view.button('Read again').click();
      await view.settle();
      expect(view.offered()).toEqual(ACTIVATION.offered);
      expect(view.focused()).toBe('nothing');
    });
  });
});
