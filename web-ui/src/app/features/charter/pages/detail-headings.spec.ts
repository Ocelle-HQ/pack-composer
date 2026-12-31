import { type Type } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideSpartanHlm } from '@spartan-ng/helm/utils';

import { CharterPort } from '../data-access/charter-port';
import { refused, unavailable, type Result } from '../data-access/result';
import { FixtureCharterPort } from '../testing';
import { ArtifactPage } from './artifact.page';
import { EffectiveArtifactPage } from './effective-artifact.page';
import { PackPage } from './pack.page';

const REFUSED = refused({ title: 'Forbidden', status: 403, code: 'scope_missing' });
const UNAVAILABLE = unavailable('charter', 'ECONNREFUSED');

interface Detail {
  page: Type<unknown>;
  inputs: Record<string, string>;
  port: (answer: Result<never>) => FixtureCharterPort;
  /** What the heading names while the page has no content to take it from. */
  named: string;
}

const DETAILS: Record<string, Detail> = {
  PackPage: {
    page: PackPage,
    inputs: { packId: 'foundation' },
    port: (answer) => new FixtureCharterPort({ pack: answer }),
    named: 'foundation',
  },
  ArtifactPage: {
    page: ArtifactPage,
    inputs: { packId: 'foundation', kind: 'directive', artifactId: 'DIRECTIVE_001' },
    port: (answer) => new FixtureCharterPort({ packArtifact: answer }),
    named: 'DIRECTIVE_001',
  },
  EffectiveArtifactPage: {
    page: EffectiveArtifactPage,
    inputs: { activationId: 'my-project', kind: 'directive', artifactId: 'DIRECTIVE_001' },
    port: (answer) => new FixtureCharterPort({ effectiveArtifact: answer }),
    named: 'DIRECTIVE_001',
  },
};

describe.each(Object.entries(DETAILS))('%s heading', (_name, detail) => {
  afterEach(() => TestBed.resetTestingModule());

  function create(port: FixtureCharterPort) {
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideSpartanHlm(), { provide: CharterPort, useValue: port }],
    });
    const fixture = TestBed.createComponent(detail.page);
    for (const [name, value] of Object.entries(detail.inputs)) fixture.componentRef.setInput(name, value);
    fixture.detectChanges();
    return fixture;
  }

  const headings = (element: HTMLElement) =>
    Array.from(element.querySelectorAll('h1'), (h) => [h.textContent?.trim(), h.classList.contains('sr-only')]);

  it('names what was asked for while loading', () => {
    const fixture = create(new FixtureCharterPort());
    expect(headings(fixture.nativeElement)).toEqual([[detail.named, true]]);
  });

  it.each([
    ['refused', REFUSED],
    ['unavailable', UNAVAILABLE],
  ])('names what was asked for when %s', async (_state, answer) => {
    const fixture = create(detail.port(answer));
    await fixture.whenStable();
    fixture.detectChanges();
    expect(headings(fixture.nativeElement)).toEqual([[detail.named, true]]);
  });

  it('has only the heading of the content once it is ready', async () => {
    const fixture = create(new FixtureCharterPort());
    await fixture.whenStable();
    fixture.detectChanges();
    expect(headings(fixture.nativeElement).map(([, hidden]) => hidden)).toEqual([false]);
  });
});
