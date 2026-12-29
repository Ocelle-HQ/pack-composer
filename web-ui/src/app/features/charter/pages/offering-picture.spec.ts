import type { Offering, RefusedClosure } from '../data-access/charter.models';
import { ok, unavailable } from '../data-access/result';
import { HeldCharterPort } from '../testing';
import recorded from '../testing/recorded/offering.json';
import { text } from '../testing/text';
import { Visit, openVisit, startVisit } from '../testing/visit';

const RECORDED = recorded as Offering;
const PICTURE = '/packs?view=picture';
const pictureOf = (pack: string) => `${PICTURE}&pack=${pack}`;

class OfferingVisit extends Visit {
  get panel(): HTMLElement | null {
    return this.page.querySelector('app-pack-panel');
  }
  get panelHeading(): HTMLElement | null {
    return this.panel?.querySelector('h2') ?? null;
  }
  /** The ways to show the packs, the current one in brackets. */
  get ways(): string[] {
    return [...this.page.querySelectorAll('nav a')].map((a) =>
      a.hasAttribute('aria-current') ? `[${text(a)}]` : text(a),
    );
  }
  /** Follows the box of a pack, whose name goes on after its id. */
  choose(id: string, held = false): Promise<void> {
    const box = [...this.page.querySelectorAll('[role=region] a')].find(
      (a) => text(a).split(' ')[0] === id,
    );
    return this.follow(text(box), held);
  }
}

const port = (offering: Offering = RECORDED) => new HeldCharterPort({ offering: ok(offering) });
const start = (url: string, answers = port()) => startVisit(OfferingVisit, url, answers);
const open = (url: string, answers = port()) => openVisit(OfferingVisit, url, answers);

describe('OfferingPage, list and picture', () => {
  it.each(['/packs', '/packs?view=', '/packs?view=table', '/packs?view=list&pack=java'])(
    'shows the list at %s',
    async (url) => {
      const visit = await open(url);
      expect(visit.page.querySelectorAll('app-offering-table tbody tr')).toHaveLength(19);
      expect(visit.page.querySelector('app-pack-picture')).toBeNull();
      expect(visit.ways).toEqual(['[List]', 'Picture']);
      expect(visit.text).toContain('The packs Charter holds, in the order it lists them. Being on');
      expect(visit.text).not.toContain('to the right of');
    },
  );

  it('shows the picture by a link, and says how to read it instead of an order it does not have', async () => {
    const visit = await open('/packs');
    await visit.follow('Picture');
    expect(visit.location.path()).toBe(PICTURE);
    expect(visit.page.querySelector('app-offering-table')).toBeNull();
    expect(visit.page.querySelectorAll('[role=region] a')).toHaveLength(19);
    expect(visit.ways).toEqual(['List', '[Picture]']);
    expect(visit.page.querySelector('nav')!.getAttribute('aria-label')).toBeTruthy();
    expect(visit.text).toContain('The packs Charter holds. Being on offer adopts nothing');
    expect(visit.text).toContain(
      'A pack stands to the right of every pack it depends on, unless they need each other in a circle.',
    );
    // Charter composes over parent packs too, but this answer does not name them.
    expect(visit.text).toContain(
      "Only declared dependencies are shown. Charter's offering does not name a parent pack, or what a refused pack depends on.",
    );
    expect(visit.text).not.toContain('in the order it lists them');
    await visit.follow('List');
    expect(visit.location.path()).toBe('/packs');
  });

  it("puts Charter's refusals above the list and above the picture", async () => {
    const closure = { code: 'closure_refused', detail: 'Two versions of one pack.' };
    const visit = await open(
      '/packs',
      port({ ...RECORDED, refusedClosures: [closure as RefusedClosure] }),
    );
    for (const [way, shown] of [
      ['Picture', 'app-pack-picture'],
      ['List', 'app-offering-table'],
    ]) {
      await visit.follow(way);
      const refusals = visit.page.querySelector('app-refused-closures')!;
      expect(text(refusals)).toContain('Two versions of one pack.');
      expect(refusals.compareDocumentPosition(visit.page.querySelector(shown)!)).toBe(
        Node.DOCUMENT_POSITION_FOLLOWING,
      );
    }
  });

  it('shows the refusals also when no pack is on offer, and explains no picture then', async () => {
    const offering = { packs: [], refusedClosures: [{ detail: 'Nothing composes.' }] };
    const visit = await open(PICTURE, port(offering));
    expect(visit.text).toContain('Nothing composes.');
    expect(visit.page.querySelector('[role=region]')).toBeNull();
    expect(visit.text).toContain('No pack is on offer.');
    expect(visit.text).not.toContain('A pack stands to the right');
  });

  it('leaves the states to the frame', async () => {
    const visit = await open(
      pictureOf('java'),
      new HeldCharterPort({ offering: unavailable('charter', 'ECONNREFUSED') }),
    );
    expect(visit.text).toContain('Charter is unavailable. This is not an empty answer');
    expect(visit.page.querySelector('app-pack-picture')).toBeNull();
    expect(visit.text).not.toContain('not among the packs');
  });

  it('asks Charter for the offering once, however much is chosen', async () => {
    const visit = await open('/packs');
    expect(visit.port.counts()).toEqual({ activations: 1, offering: 1 });
    await visit.follow('Picture');
    await visit.choose('java');
    await visit.choose('foundation');
    await visit.follow('List');
    expect(visit.port.counts()).toEqual({ activations: 1, offering: 1 });
  });
});

describe('OfferingPage, the chosen pack', () => {
  it('names both directions of all 41 dependencies, with their ranges, as the offering has them', async () => {
    const nameOf = (id: string) => RECORDED.packs.find((p) => p.descriptorPackId === id)!.packId;
    const all = RECORDED.packs.flatMap((pack) =>
      pack.dependsOn.map((d) => ({
        needs: nameOf(d.descriptorPackId),
        pack: pack.packId,
        range: d.range,
      })),
    );
    expect(all).toHaveLength(41);
    const visit = await open(PICTURE);
    const shown = { depends: 0, needed: 0 };
    for (const { packId, version } of RECORDED.packs) {
      await visit.choose(packId);
      expect(text(visit.panelHeading)).toBe(packId);
      expect(visit.text).toContain(version);
      const [depends, needed] = [...visit.panel!.querySelectorAll('h3')].map((heading) => ({
        name: text(heading),
        ends: [...visit.panel!.querySelectorAll(`[aria-labelledby="${heading.id}"] li`)].map(text),
      }));
      const wanted = all.filter((d) => d.pack === packId).map((d) => `${d.needs} ${d.range}`);
      const wantedBy = all.filter((d) => d.needs === packId).map((d) => `${d.pack} ${d.range}`);
      expect(depends).toEqual({ name: `Depends on (${wanted.length})`, ends: wanted });
      expect(needed).toEqual({ name: `Needed by (${wantedBy.length})`, ends: wantedBy });
      shown.depends += depends.ends.length;
      shown.needed += needed.ends.length;
    }
    expect(shown).toEqual({ depends: 41, needed: 41 });
  });
});

describe('OfferingPage, a pack Charter refuses', () => {
  it('is said to be refused, not to be missing, when the address names it', async () => {
    const closure = { root: 'broken', code: 'pack_parent_unresolved', detail: 'No such parent.' };
    const visit = await open(
      pictureOf('broken'),
      port({ ...RECORDED, refusedClosures: [closure] }),
    );
    expect(text(visit.panelHeading)).toBe(
      'Charter refuses the closure of broken, so the pack is not in the picture.',
    );
    expect(document.activeElement).toBe(visit.panelHeading);
    await visit.go(pictureOf('gone'));
    expect(text(visit.panelHeading)).toBe('gone is not among the packs listed.');
  });
});

describe('OfferingPage, the focus', () => {
  const landedOnPack = (visit: OfferingVisit, id: string) => {
    expect(text(visit.panelHeading)).toBe(id);
    expect(document.activeElement).toBe(visit.panelHeading);
  };

  it('is left alone on the first load of the document', async () => {
    const visit = await start(pictureOf('java'));
    expect(text(visit.panelHeading)).toBe('java');
    expect(document.activeElement).toBe(document.body);
  });

  it('goes to the heading of the pack that is chosen, in the picture or in the panel, and on Back', async () => {
    const visit = await open(PICTURE);
    await visit.choose('java');
    landedOnPack(visit, 'java');
    await visit.follow('testing');
    landedOnPack(visit, 'testing');
    await visit.back();
    landedOnPack(visit, 'java');
    await visit.back();
    expect(visit.panel).toBeNull();
    expect(document.activeElement).toBe(visit.h1);
  });

  it('goes to the words for a pack that is not listed', async () => {
    const visit = await open(pictureOf('gone'));
    expect(text(visit.panelHeading)).toBe('gone is not among the packs listed.');
    expect(document.activeElement).toBe(visit.panelHeading);
  });

  it('stays on the link that switches between list and picture', async () => {
    const visit = await open('/packs');
    for (const way of ['Picture', 'List', 'Picture']) {
      await visit.follow(way);
      expect(document.activeElement).toBe(visit.link(way));
    }
    // "Picture" also leads from a chosen pack to none.
    await visit.choose('java');
    await visit.follow('Picture');
    expect(visit.panel).toBeNull();
    expect(document.activeElement).toBe(visit.link('Picture'));
  });

  it('waits for the panel on Back from the page of the pack, while the offering is read', async () => {
    const visit = await open(pictureOf('java'));
    await visit.follow('Open pack');
    expect(visit.location.path()).toBe('/packs/java');
    visit.port.hold();
    await visit.back(true);
    expect(visit.page.querySelector('app-loading-indicator')).not.toBeNull();
    expect(document.activeElement).toBe(document.body);
    visit.port.release();
    await visit.settled();
    landedOnPack(visit, 'java');
  });

  it('is not taken from a place the person went to meanwhile', async () => {
    const visit = await open(pictureOf('java'));
    await visit.follow('Open pack');
    visit.port.hold();
    await visit.back(true);
    const elsewhere = document.body.appendChild(document.createElement('button'));
    elsewhere.focus();
    visit.port.release();
    await visit.settled();
    expect(text(visit.panelHeading)).toBe('java');
    expect(document.activeElement).toBe(elsewhere);
    elsewhere.remove();
  });

  it('goes to the heading of the page when the offering cannot be read on Back', async () => {
    const visit = await open(pictureOf('java'));
    await visit.follow('Open pack');
    const offering = vi
      .spyOn(visit.port, 'offering')
      .mockResolvedValue(unavailable('charter', 'ECONNREFUSED'));
    await visit.back();
    offering.mockRestore();
    expect(visit.text).toContain('Charter is unavailable.');
    expect(document.activeElement).toBe(visit.h1);
  });
});
