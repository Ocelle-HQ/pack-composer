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

/** The link of a kind that Charter lists in a pack. */
function listOf(kind: string): KindEntry['_links'] {
  return { artifacts: { href: `/api/v1/packs/{packId}/artifacts?kind=${kind}`, templated: true } };
}

/** Every kind as Charter answers it, in its order. */
const KINDS: KindEntry[] = [
  { kind: 'directive', artifact: true, activatable: true, artifactKind: 'directive', _links: listOf('directive') },
  { kind: 'tactic', artifact: true, activatable: true, artifactKind: 'tactic', _links: listOf('tactic') },
  { kind: 'styleguide', artifact: true, activatable: true, artifactKind: 'styleguide', _links: listOf('styleguide') },
  { kind: 'toolguide', artifact: true, activatable: true, artifactKind: 'toolguide', _links: listOf('toolguide') },
  { kind: 'paradigm', artifact: true, activatable: true, artifactKind: 'paradigm', _links: listOf('paradigm') },
  { kind: 'procedure', artifact: true, activatable: true, artifactKind: 'procedure', _links: listOf('procedure') },
  { kind: 'agent_profile', artifact: true, activatable: true, artifactKind: 'agent_profile', _links: listOf('agent_profile') },
  { kind: 'glossary_context', artifact: true, activatable: true, artifactKind: 'glossary', _links: listOf('glossary') },
  { kind: 'term', artifact: false, activatable: false, _links: {} },
  { kind: 'skill', artifact: true, activatable: true, artifactKind: 'skill', _links: listOf('skill') },
  { kind: 'anti_pattern', artifact: true, activatable: true, artifactKind: 'anti_pattern', _links: {} },
  { kind: 'asset', artifact: true, activatable: false, artifactKind: 'asset', _links: listOf('asset') },
  { kind: 'template', artifact: true, activatable: false, artifactKind: 'template', _links: {} },
  { kind: 'action', artifact: false, activatable: false, _links: {} },
  { kind: 'mission_type', artifact: true, activatable: true, artifactKind: 'mission_type', _links: listOf('mission_type') },
  { kind: 'guard', artifact: true, activatable: false, artifactKind: 'guard', _links: {} },
  { kind: 'lifecycle', artifact: true, activatable: false, artifactKind: 'lifecycle', _links: {} },
  { kind: 'step_enhancement', artifact: true, activatable: true, artifactKind: 'step_enhancement', _links: {} },
  { kind: 'routing_catalog', artifact: true, activatable: true, artifactKind: 'routing_catalog', _links: listOf('routing_catalog') },
];

/** Glossaries go by two words; which one a filter offers has a spec of its own. */
const GLOSSARY_WORDS = ['glossary_context', 'glossary'];

/** What the page's Kind filter offers, in order, without the glossaries. */
async function offered<T>(page: Type<T>, inputs: Record<string, unknown>, port: FixtureCharterPort): Promise<string[]> {
  TestBed.configureTestingModule({
    providers: [provideRouter([]), provideSpartanHlm(), { provide: CharterPort, useValue: port }],
  });
  const fixture = TestBed.createComponent(page);
  for (const [k, v] of Object.entries(inputs)) fixture.componentRef.setInput(k, v);
  fixture.detectChanges();
  await fixture.whenStable();
  fixture.detectChanges();
  const labels = Array.from((fixture.nativeElement as HTMLElement).querySelectorAll('label'));
  const filter = labels.find((l) => l.querySelector('span')?.textContent?.trim() === 'Kind')!;
  return Array.from(filter.querySelectorAll('option'))
    .map((o) => o.textContent?.trim() ?? '')
    .filter((word) => !GLOSSARY_WORDS.includes(word));
}

const answering = (kinds: KindEntry[]) => new FixtureCharterPort({ kinds: ok<KindTaxonomy>({ kinds }) });

describe('PackPage, the kinds its filter offers', () => {
  const inPack = (port: FixtureCharterPort) => offered(PackPage, { packId: 'foundation' }, port);

  it("are those Charter lists in a pack, in Charter's order", async () => {
    expect(await inPack(answering(KINDS))).toEqual([
      'every kind',
      'directive', 'tactic', 'styleguide', 'toolguide', 'paradigm', 'procedure', 'agent_profile', 'skill', 'asset', 'mission_type', 'routing_catalog',
    ]);
  });

  it("follow the link in Charter's answer, not the name of the kind", async () => {
    const altered = KINDS.map((k) => {
      if (k.kind === 'anti_pattern') return { ...k, _links: listOf('anti_pattern') };
      if (k.kind === 'directive') return { ...k, _links: {} };
      return k;
    });
    const kinds = await inPack(answering(altered));
    expect(kinds).toContain('anti_pattern');
    expect(kinds).not.toContain('directive');
  });

  it('leave out a kind that Charter answers without any links', async () => {
    const withoutLinks: KindEntry = { kind: 'field_note', artifact: true, activatable: true, artifactKind: 'field_note' };
    expect(await inPack(answering([KINDS[0], withoutLinks]))).toEqual(['every kind', 'directive']);
  });

  it("are the listed ones of the stand-in's answer too", async () => {
    const port = new FixtureCharterPort();
    const answer = await port.kinds();
    if (answer.kind !== 'ok') throw new Error('The fixture port refuses the kinds');
    const artefacts = answer.data.kinds.filter((k) => k.artifact);
    const listed = artefacts.filter((k) => k._links?.['artifacts']);
    expect(await inPack(port)).toEqual(['every kind', ...listed.map((k) => k.kind)]);
    expect(listed.length).toBeGreaterThan(0);
    expect(listed.length).toBeLessThan(artefacts.length);
  });
});

describe('ActivationPage, the kinds its filter offers', () => {
  it('are all that can be activated, also those no pack lists', async () => {
    expect(await offered(ActivationPage, { activationId: 'my-project' }, answering(KINDS))).toEqual([
      'every kind',
      'directive', 'tactic', 'styleguide', 'toolguide', 'paradigm', 'procedure', 'agent_profile', 'skill', 'anti_pattern', 'mission_type', 'step_enhancement', 'routing_catalog',
    ]);
  });
});
