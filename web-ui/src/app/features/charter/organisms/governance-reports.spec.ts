import { TestBed } from '@angular/core/testing';

import { TensionsReportView } from './governance-reports';
import type { TensionsReport } from '../data-access/charter.models';

describe('TensionsReportView', () => {
  const headings = (part: Pick<TensionsReport, 'tensions' | 'findings'>) => {
    const fixture = TestBed.createComponent(TensionsReportView);
    fixture.componentRef.setInput('report', {
      activationId: 'my-project',
      revision: 'sha256:aaa',
      governanceFingerprint: 'sha256:fff',
      ...part,
    });
    fixture.detectChanges();
    return Array.from((fixture.nativeElement as HTMLElement).querySelectorAll('h2'), (h) =>
      h.textContent?.trim(),
    );
  };

  it('heads findings at level 2 when there is no tension', () => {
    expect(headings({ tensions: [], findings: [{ summary: 'A missing tactic' }] })).toEqual([
      'Findings (1)',
    ]);
  });

  it('heads tensions at level 2 when there is no finding', () => {
    expect(headings({ tensions: [{ summary: 'Two pull apart' }], findings: [] })).toEqual([
      'Tensions (1)',
    ]);
  });
});
