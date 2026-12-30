import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideSpartanHlm } from '@spartan-ng/helm/utils';

import { FETCH, provideCharterHttp } from '../data-access/charter-http.adapter';
import { CharterPort } from '../data-access/charter-port';
import { FixtureCharterPort } from '../testing';
import { ArtifactPage } from './artifact.page';
import { EffectiveArtifactPage } from './effective-artifact.page';

const ITEMS = '/api/charter/activations/a-1/artifacts';
const PACK = '/api/charter/packs/main/artifacts';
const NOT_SERVED = { title: 'Not Found', status: 404 };
const standing = (kind: string, artifactId: string) => ({
  activationId: 'a-1', revision: 'sha256:3f1b', governanceFingerprint: 'sha256:9e8d',
  kind, artifactId, packId: 'main', state: 'active', required: false, policy: 'open', reason: 'selected',
});
const DIRECTIVE_TEXT = { kind: 'directive', id: 'DIRECTIVE_010', packId: 'main', completeness: 'complete', directive: { title: 'Guard the gate', intent: 'Guard it.' } };
const RESEARCH = { kind: 'mission_type', id: 'research', packId: 'main', completeness: 'complete', missionType: { id: 'research', title: 'Research', steps: [{ id: 'question', title: 'Ask the question' }, { id: 'methodology', title: 'Choose the method' }] } };

/** The page of an item over the HTTP adapter, with a Charter that answers by address. */
async function open(kind: string, artifactId: string, answers: Record<string, Record<string, unknown>>) {
  TestBed.configureTestingModule({
    providers: [
      provideRouter([]),
      provideSpartanHlm(),
      provideCharterHttp(),
      {
        provide: FETCH,
        useValue: (path: string) => {
          const body = answers[path] ?? NOT_SERVED;
          return Promise.resolve(new Response(JSON.stringify(body), { status: typeof body['status'] === 'number' ? body['status'] : 200 }));
        },
      },
    ],
  });
  const fixture = TestBed.createComponent(EffectiveArtifactPage);
  for (const [k, v] of Object.entries({ activationId: 'a-1', kind, artifactId })) fixture.componentRef.setInput(k, v);
  for (let i = 0; i < 3; i++) {
    fixture.detectChanges();
    await fixture.whenStable();
  }
  fixture.detectChanges();
  return fixture.nativeElement as HTMLElement;
}

/** The rows of the page's header: what stands beside each term. */
function rowsOf(page: HTMLElement): Record<string, string> {
  const terms = Array.from(page.querySelectorAll('header dt'));
  return Object.fromEntries(terms.map((dt) => [dt.textContent!.trim(), dt.nextElementSibling!.textContent!.trim()]));
}

const STANDS = { State: 'active', Reason: 'selected', 'From pack': 'main', Required: 'no', Policy: 'open' };

describe('The page of an item under an activation', () => {
  it('says how a directive stands and shows its text from the pack', async () => {
    const page = await open('directive', 'DIRECTIVE_010', {
      [`${ITEMS}/directive/DIRECTIVE_010/meta`]: standing('directive', 'DIRECTIVE_010'),
      [`${PACK}/directive/DIRECTIVE_010`]: DIRECTIVE_TEXT,
    });
    expect(rowsOf(page)).toMatchObject(STANDS);
    expect(page.querySelector('h1')?.textContent).toBe('Guard the gate');
    expect(page.textContent).toContain('Guard it.');
  });

  it('says the same when Charter answers it at the own address of the directive', async () => {
    const page = await open('directive', 'DIRECTIVE_010', {
      [`${ITEMS}/directive/DIRECTIVE_010`]: standing('directive', 'DIRECTIVE_010'),
      [`${PACK}/directive/DIRECTIVE_010`]: DIRECTIVE_TEXT,
    });
    expect(rowsOf(page)).toMatchObject(STANDS);
    expect(page.textContent).toContain('Guard it.');
  });

  it('says how a mission type stands and shows it as it is in force', async () => {
    const page = await open('mission_type', 'research', {
      [`${ITEMS}/mission_type/research/meta`]: standing('mission_type', 'research'),
      [`${ITEMS}/mission_type/research`]: RESEARCH,
    });
    expect(rowsOf(page)).toMatchObject(STANDS);
    expect(page.querySelector('app-artifact-body')?.textContent).toContain('Choose the method');
  });

  it('lays out the steps of a mission type, and shows a directive under its own heading', async () => {
    const mission = await open('mission_type', 'research', {
      [`${ITEMS}/mission_type/research/meta`]: standing('mission_type', 'research'),
      [`${ITEMS}/mission_type/research`]: RESEARCH,
    });
    const steps = Array.from(mission.querySelectorAll('app-mission-type-definition ol > li'));
    expect(steps.map((li) => li.textContent?.replace(/\s+/g, ' ').trim())).toEqual(['1questionAsk the question', '2methodologyChoose the method']);

    TestBed.resetTestingModule();
    const directive = await open('directive', 'DIRECTIVE_010', {
      [`${ITEMS}/directive/DIRECTIVE_010/meta`]: standing('directive', 'DIRECTIVE_010'),
      [`${PACK}/directive/DIRECTIVE_010`]: DIRECTIVE_TEXT,
    });
    expect(directive.querySelector('app-artifact-body h2')?.textContent).toBe('Directive');
  });

  it('still says how a directive stands when its text may not be read', async () => {
    const page = await open('directive', 'DIRECTIVE_010', {
      [`${ITEMS}/directive/DIRECTIVE_010/meta`]: standing('directive', 'DIRECTIVE_010'),
      [`${PACK}/directive/DIRECTIVE_010`]: { title: 'Forbidden', status: 403, code: 'scope_missing', detail: 'The token does not hold the scope this operation requires: offering:read.' },
    });
    expect(rowsOf(page)).toMatchObject(STANDS);
    expect(page.textContent).toContain('scope_missing');
    expect(page.textContent).toContain('offering:read');
  });
});

describe('The page of an item in its pack', () => {
  it('has the title and the body of the kind that was asked for from the stand-in, which calls its answer complete', async () => {
    const port = new FixtureCharterPort();
    TestBed.configureTestingModule({ providers: [provideRouter([]), provideSpartanHlm(), { provide: CharterPort, useValue: port }] });
    const fixture = TestBed.createComponent(ArtifactPage);
    for (const [k, v] of Object.entries({ packId: 'foundation', kind: 'agent_profile', artifactId: 'generic-agent' })) fixture.componentRef.setInput(k, v);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    const page = fixture.nativeElement as HTMLElement;
    expect(page.querySelector('h1')?.textContent?.trim()).toBe('Architectural Integrity');
    expect(page.querySelector('app-artifact-body h2')?.textContent).toBe('Agent profile');
    expect(await port.packArtifact('foundation', 'agent_profile', 'generic-agent')).toMatchObject({ data: { completeness: 'complete' } });
  });
});
