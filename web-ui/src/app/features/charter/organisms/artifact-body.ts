import { Component, computed, input } from '@angular/core';

import { StructuredValue, isBlank, labelOf } from '../../../ui';
import type { ArtifactEnvelope } from '../data-access/charter.models';
import { MissionTypeDefinition } from './mission-type-definition';

/** The members of an envelope that the page or a section of its own already shows. */
const ENVELOPE_MEMBERS = new Set(['kind', 'id', 'packId', 'completeness', '_links', 'governance']);

/** How the item stands: a read under an activation answers it beside the body, and the page's header shows it. */
const STANDING_MEMBERS = new Set([
  'activationId', 'artifactId', 'revision', 'governanceFingerprint',
  'state', 'reason', 'required', 'policy', 'enforcement',
]);

/**
 * The member of an envelope that holds the body. By Charter's contract the
 * kind names it: `agent_profile` names `agentProfile`. Null when the envelope
 * has no such member.
 */
export function bodyMemberOf(envelope: Record<string, unknown>): string | null {
  const kind = envelope['kind'];
  if (typeof kind !== 'string') return null;
  const member = kind.replace(/_([a-z0-9])/g, (_, c: string) => c.toUpperCase());
  const body = envelope[member];
  return body && typeof body === 'object' ? member : null;
}

/** The members with something to show, but for those shown elsewhere. Null when there are none. */
function membersBut(record: Record<string, unknown>, shown: (key: string) => boolean): Record<string, unknown> | null {
  const others = Object.entries(record).filter(([key, value]) => !shown(key) && !isBlank(value));
  return others.length ? Object.fromEntries(others) : null;
}

/**
 * An artefact's body, rendered from what Charter answered. A mission type's
 * steps and lifecycle are laid out in the order Charter gives them; every
 * other member is shown as it comes. What Charter answers beside the body
 * follows it, and an answer Charter does not call complete says so first.
 */
@Component({
  selector: 'app-artifact-body',
  imports: [StructuredValue, MissionTypeDefinition],
  host: { class: 'flex flex-col gap-6' },
  template: `
    @if (incomplete(); as word) {
      <p class="border-border bg-muted rounded-md border p-3 text-sm">Charter calls this answer {{ word }}, not complete.</p>
    }
    @if (kind() === 'mission_type' && body(); as mt) {
      <app-mission-type-definition [definition]="mt" />
    }
    @if (rest(); as rest) {
      <section aria-labelledby="artifact-body-heading">
        <h2 id="artifact-body-heading" class="mb-3 text-sm font-semibold">{{ bodyLabel() }}</h2>
        <app-structured-value [value]="rest" />
      </section>
    }
    @if (governance()?.length) {
      <section aria-labelledby="artifact-governance-heading">
        <h2 id="artifact-governance-heading" class="mb-3 text-sm font-semibold">Governance it links to</h2>
        <app-structured-value [value]="governance()" />
      </section>
    }
    @if (besides(); as besides) {
      <section aria-labelledby="artifact-besides-heading">
        <h2 id="artifact-besides-heading" class="mb-3 text-sm font-semibold">Also in Charter's answer</h2>
        <app-structured-value [value]="besides" />
      </section>
    }
  `,
})
export class ArtifactBody {
  readonly envelope = input.required<ArtifactEnvelope>();

  protected readonly kind = computed(() => this.envelope().kind);
  private readonly member = computed(() => bodyMemberOf(this.envelope()));
  protected readonly bodyLabel = computed(() => labelOf(this.member() ?? 'content'));
  protected readonly body = computed<Record<string, unknown> | null>(() => {
    const m = this.member();
    const value = m ? this.envelope()[m] : null;
    return value && typeof value === 'object' ? (value as Record<string, unknown>) : null;
  });
  /** The body without what the mission type layout already shows; without a body, all of the answer. */
  protected readonly rest = computed(() => {
    const body = this.body();
    if (!body) return membersBut(this.envelope(), (k) => ENVELOPE_MEMBERS.has(k));
    if (this.kind() !== 'mission_type') return body;
    const { steps, workPackageLifecycle, ...others } = body;
    void steps; void workPackageLifecycle;
    return others;
  });
  /** What Charter answers beside the body, without what the page's header shows. */
  protected readonly besides = computed(() => {
    const member = this.member();
    if (!member) return null;
    const answersStanding = 'activationId' in this.envelope();
    return membersBut(this.envelope(), (k) => k === member || ENVELOPE_MEMBERS.has(k) || (answersStanding && STANDING_MEMBERS.has(k)));
  });
  /** Charter's word for an answer it does not call complete. */
  protected readonly incomplete = computed(() => {
    const word = this.envelope().completeness;
    return word && word !== 'complete' ? word : null;
  });
  protected readonly governance = computed(() => {
    const g = this.envelope()['governance'];
    return Array.isArray(g) ? g : null;
  });
}
