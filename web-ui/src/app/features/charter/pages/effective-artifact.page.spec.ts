import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideSpartanHlm } from '@spartan-ng/helm/utils';

import { CharterPort } from '../data-access/charter-port';
import type { ArtifactEnvelope, EffectiveArtifactDetail } from '../data-access/charter.models';
import { ok, type Result } from '../data-access/result';
import { FixtureCharterPort } from '../testing';
import { EffectiveArtifactPage } from './effective-artifact.page';

// What Charter 0.2.0-rc.10 answers, shortened. A mission type comes in the envelope of a pack's artefact.
const MISSION_TYPE: unknown = {
  kind: 'mission_type',
  id: 'software-dev',
  packId: 'foundation',
  missionType: { id: 'software-dev', title: 'Software Development', steps: [{ id: 'specify', title: 'Specify' }] },
  _links: { artifact: { href: '/api/v1/packs/foundation/artifacts/mission_type/software-dev' } },
};
/** Charter's contract gives every mission type a title; the page must not depend on it. */
const UNTITLED_MISSION_TYPE: unknown = {
  kind: 'mission_type',
  id: 'software-dev',
  packId: 'foundation',
  missionType: { id: 'software-dev', steps: [] },
};
const ASSET: unknown = {
  activationId: 'my-project',
  revision: 'sha256:aaa',
  governanceFingerprint: 'sha256:fff',
  kind: 'asset',
  artifactId: 'structural-lint',
  packId: 'writing',
  policy: 'open',
  asset: { id: 'structural-lint', mime: 'text/x-python' },
};
/** No kind answers so today: the page must go by what is there, not by the kind. */
const PARTLY_ANSWERED: unknown = {
  activationId: 'my-project',
  revision: 'sha256:aaa',
  kind: 'directive',
  artifactId: 'DIRECTIVE_001',
  packId: 'foundation',
  state: 'active',
  required: false,
};
/** Charter's contract rules this out: a `required` that is there is yes or no. */
const REQUIRED_NULL: unknown = {
  kind: 'directive',
  artifactId: 'DIRECTIVE_001',
  packId: 'foundation',
  state: 'active',
  required: null,
};

async function open(kind: string, artifactId: string, answer?: unknown): Promise<HTMLElement> {
  // The answers are kept as Charter sends them, so the port's types are set aside here.
  const port = new FixtureCharterPort(
    answer === undefined
      ? {}
      : { effectiveArtifact: ok(answer as EffectiveArtifactDetail), effectiveBody: ok(answer as ArtifactEnvelope) },
  );
  TestBed.configureTestingModule({
    providers: [provideRouter([]), provideSpartanHlm(), { provide: CharterPort, useValue: port }],
  });
  const fixture = TestBed.createComponent(EffectiveArtifactPage);
  fixture.componentRef.setInput('activationId', 'my-project');
  fixture.componentRef.setInput('kind', kind);
  fixture.componentRef.setInput('artifactId', artifactId);
  fixture.detectChanges();
  await fixture.whenStable();
  fixture.detectChanges();
  return fixture.nativeElement as HTMLElement;
}

const textOf = (el: Element | null | undefined) => el?.textContent?.trim();

/** The rows of the page's header; the body below has lists of its own. */
function rows(el: HTMLElement): (string | undefined)[][] {
  return Array.from(el.querySelectorAll('header dt')).map((dt) => [textOf(dt), textOf(dt.nextElementSibling)]);
}

const packLink = (el: HTMLElement) => el.querySelector('header dl a')?.getAttribute('href');

describe('EffectiveArtifactPage', () => {
  afterEach(() => TestBed.resetTestingModule());

  describe('for a mission type that Charter answers without a standing, as 0.2.0-rc.10 does', () => {
    it('shows no row but the pack', async () => {
      const el = await open('mission_type', 'software-dev', MISSION_TYPE);
      expect(rows(el)).toEqual([['From pack', 'foundation']]);
    });

    it('shows no badge', async () => {
      const el = await open('mission_type', 'software-dev', MISSION_TYPE);
      expect(packLink(el)).toBeTruthy();
      expect(el.querySelectorAll('app-tone-badge')).toHaveLength(0);
    });

    it('links to the mission type in its pack', async () => {
      const el = await open('mission_type', 'software-dev', MISSION_TYPE);
      expect(packLink(el)).toBe('/packs/foundation/mission_type/software-dev');
    });

    it('names the activation above the heading', async () => {
      const el = await open('mission_type', 'software-dev', MISSION_TYPE);
      expect(textOf(el.querySelector('header p'))).toBe('mission_type under my-project');
    });

    it('is headed by the id of its address when its body has no title', async () => {
      const el = await open('mission_type', 'software-dev', UNTITLED_MISSION_TYPE);
      expect(textOf(el.querySelector('h1'))).toBe('software-dev');
    });

    it('is headed by its title and shows its steps', async () => {
      const el = await open('mission_type', 'software-dev', MISSION_TYPE);
      expect(textOf(el.querySelector('h1'))).toBe('Software Development');
      expect(textOf(el.querySelector('app-mission-type-definition li'))).toContain('specify');
    });
  });

  it('leaves out what Charter does not answer for an asset', async () => {
    const el = await open('asset', 'structural-lint', ASSET);
    expect(rows(el)).toEqual([
      ['From pack', 'writing'],
      ['Policy', 'open'],
      ['Revision', 'sha256:aaa'],
      ['Governance fingerprint', 'sha256:fff'],
    ]);
    expect(packLink(el)).toBe('/packs/writing/asset/structural-lint');
  });

  it('goes by what the answer holds, whatever the kind', async () => {
    const el = await open('directive', 'DIRECTIVE_001', PARTLY_ANSWERED);
    expect(rows(el)).toEqual([
      ['State', 'active'],
      ['From pack', 'foundation'],
      ['Required', 'no'],
      ['Revision', 'sha256:aaa'],
    ]);
  });

  it('does not take "required: null" for a "no"', async () => {
    const el = await open('directive', 'DIRECTIVE_001', REQUIRED_NULL);
    expect(rows(el)).toEqual([
      ['State', 'active'],
      ['From pack', 'foundation'],
    ]);
  });

  it('asks for the artefact and its body under the activation of its address', async () => {
    await open('mission_type', 'software-dev', MISSION_TYPE);
    const { calls } = TestBed.inject(CharterPort) as FixtureCharterPort;
    const asked = ['my-project', 'mission_type', 'software-dev'];
    expect(calls).toEqual([
      { method: 'effectiveArtifact', args: asked },
      { method: 'effectiveBody', args: asked },
    ]);
  });

  it('shows everything Charter answers for a directive, and "no" when it is not required', async () => {
    const el = await open('directive', 'DIRECTIVE_001');
    expect(rows(el)).toEqual([
      ['State', 'active'],
      ['Reason', 'selected'],
      ['From pack', 'foundation'],
      ['Required', 'no'],
      ['Policy', 'open'],
      ['Enforcement', 'required'],
      ['Revision', 'sha256:aaa'],
      ['Governance fingerprint', 'sha256:fff'],
    ]);
    expect(packLink(el)).toBe('/packs/foundation/directive/DIRECTIVE_001');
  });

  it('says "yes" when Charter requires the artefact, and names no enforcement it did not answer', async () => {
    const el = await open('agent_profile', 'generic-agent');
    expect(rows(el)).toEqual([
      ['State', 'active'],
      ['Reason', 'locked'],
      ['From pack', 'foundation'],
      ['Required', 'yes'],
      ['Policy', 'locked'],
      ['Revision', 'sha256:aaa'],
      ['Governance fingerprint', 'sha256:fff'],
    ]);
  });

  it('never pairs the answer for one artefact with the address of another', async () => {
    const port = new FixtureCharterPort();
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideSpartanHlm(), { provide: CharterPort, useValue: port }],
    });
    const fixture = TestBed.createComponent(EffectiveArtifactPage);
    fixture.componentRef.setInput('activationId', 'my-project');
    fixture.componentRef.setInput('kind', 'directive');
    fixture.componentRef.setInput('artifactId', 'DIRECTIVE_001');
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    expect(packLink(el)).toBe('/packs/foundation/directive/DIRECTIVE_001');

    let answer!: (result: Result<EffectiveArtifactDetail>) => void;
    port.effectiveArtifact = () => new Promise((resolve) => (answer = resolve));
    fixture.componentRef.setInput('kind', 'asset');
    fixture.componentRef.setInput('artifactId', 'structural-lint');
    fixture.detectChanges();
    await Promise.resolve();
    fixture.detectChanges();
    expect(el.querySelector('header')).toBeNull();

    answer(ok(ASSET as EffectiveArtifactDetail));
    await fixture.whenStable();
    expect(packLink(el)).toBe('/packs/writing/asset/structural-lint');
  });

  describe('with the fixture port', () => {
    it('shows how the mission type stands, and its steps', async () => {
      const el = await open('mission_type', 'software-dev');
      expect(rows(el)).toContainEqual(['State', 'active']);
      expect(textOf(el.querySelector('app-mission-type-definition li'))).toContain('specify');
    });

    it('is refused a mission type no pack holds', async () => {
      const el = await open('mission_type', 'not-held');
      expect(el.textContent).toContain('404 artifact_not_found');
    });
  });
});
