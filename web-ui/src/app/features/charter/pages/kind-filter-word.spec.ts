import type { Type } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideSpartanHlm } from '@spartan-ng/helm/utils';

import { CharterPort } from '../data-access/charter-port';
import type { KindEntry, KindTaxonomy } from '../data-access/charter.models';
import { ok } from '../data-access/result';
import { FixtureCharterPort } from '../testing';
import { ActivationPage } from './activation.page';
import { PackPage } from './pack.page';

/** The glossary as Charter answers it: its lists take, and show, another word than the kind's own. */
const GLOSSARY: KindEntry = {
  kind: 'glossary_context', artifact: true, activatable: true, artifactKind: 'glossary',
  _links: { artifacts: { href: '/api/v1/packs/{packId}/artifacts?kind=glossary', templated: true } },
};
/** No kind of Charter's: the word comes from the row, whatever the kind. */
const INVENTED: KindEntry = {
  kind: 'field_note', artifact: true, activatable: true, artifactKind: 'note',
  _links: { artifacts: { href: '/api/v1/packs/{packId}/artifacts?kind=note', templated: true } },
};
const WITHOUT_WORD: KindEntry = {
  kind: 'directive', artifact: true, activatable: true,
  _links: { artifacts: { href: '/api/v1/packs/{packId}/artifacts?kind=directive', templated: true } },
};

/** The page with its Kind filter, over a Charter that answers these kinds. */
async function open(page: Type<unknown>, inputs: Record<string, unknown>, kinds: KindEntry[]) {
  const port = new FixtureCharterPort({ kinds: ok<KindTaxonomy>({ kinds }) });
  TestBed.configureTestingModule({
    providers: [provideRouter([]), provideSpartanHlm(), { provide: CharterPort, useValue: port }],
  });
  const fixture = TestBed.createComponent(page);
  for (const [k, v] of Object.entries(inputs)) fixture.componentRef.setInput(k, v);
  const settle = async () => {
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  };
  await settle();
  const labels = Array.from((fixture.nativeElement as HTMLElement).querySelectorAll('label'));
  const filter = labels.find((l) => l.querySelector('span')?.textContent?.trim() === 'Kind')!.querySelector('select')!;
  return {
    port,
    offered: () => Array.from(filter.options).map((o) => o.textContent?.trim()),
    choose: async (index: number) => {
      filter.selectedIndex = index;
      filter.dispatchEvent(new Event('change'));
      await settle();
    },
  };
}

const pages: { name: string; page: Type<unknown>; inputs: Record<string, unknown>; asked: (port: FixtureCharterPort) => unknown }[] = [
  {
    name: 'PackPage',
    page: PackPage,
    inputs: { packId: 'foundation' },
    asked: (port) => port.calls.filter((c) => c.method === 'packArtifacts').at(-1)?.args[1],
  },
  {
    name: 'ActivationPage',
    page: ActivationPage,
    inputs: { activationId: 'my-project' },
    asked: (port) => (port.calls.filter((c) => c.method === 'effectiveArtifacts').at(-1)?.args[1] as { kind?: string }).kind,
  },
];

for (const { name, page, inputs, asked } of pages) {
  describe(`${name}, the word of its Kind filter`, () => {
    it("is the one Charter's lists take for a glossary", async () => {
      const { offered } = await open(page, inputs, [GLOSSARY]);
      expect(offered()).toEqual(['every kind', 'glossary']);
    });

    it('is what Charter is asked for when the glossary is chosen', async () => {
      const { port, choose } = await open(page, inputs, [GLOSSARY]);
      await choose(1);
      expect(asked(port)).toBe('glossary');
    });

    it("comes from Charter's answer for any kind", async () => {
      const { offered } = await open(page, inputs, [INVENTED]);
      expect(offered()).toEqual(['every kind', 'note']);
    });

    it("is the kind's own when Charter names no other", async () => {
      const { offered } = await open(page, inputs, [WITHOUT_WORD]);
      expect(offered()).toEqual(['every kind', 'directive']);
    });
  });
}
