import { afterNextRender, type Injector } from '@angular/core';

/**
 * Puts the focus on a part of the page that is no control, under a name for
 * screen readers. The page does not scroll: the person may have moved on. Once
 * the focus is elsewhere, the part is what it was before.
 */
export function focusPart(part: HTMLElement, name: string): void {
  part.tabIndex = -1;
  part.setAttribute('role', 'group');
  part.setAttribute('aria-label', name);
  part.addEventListener('blur', leave);
  part.focus({ preventScroll: true });
}

function leave({ currentTarget }: FocusEvent): void {
  const part = currentTarget as HTMLElement;
  // Another window has the focus. It comes back to this part.
  if (part.ownerDocument.activeElement === part) return;
  part.removeEventListener('blur', leave);
  for (const name of ['tabindex', 'role', 'aria-label']) part.removeAttribute(name);
}

/**
 * Hands the focus on when a change takes away what has it. To be called before
 * the change is drawn. When the focus is inside `host`, `move` runs once it is
 * drawn, unless somebody chose another place by then. It is told what had the
 * focus, and whether that lost it. Of several that wait for the same drawing,
 * `write` comes first and `read` last.
 */
export function handFocusOn(
  host: HTMLElement,
  injector: Injector,
  phase: 'write' | 'mixedReadWrite' | 'read',
  move: (had: HTMLElement, lost: boolean) => void,
): void {
  const page = host.ownerDocument;
  const had = page.activeElement as HTMLElement | null;
  if (!had || !host.contains(had)) return;
  const act = () => {
    const lost = page.activeElement === page.body;
    if (lost || page.activeElement === had) move(had, lost);
  };
  afterNextRender({ [phase]: act }, { injector });
}
