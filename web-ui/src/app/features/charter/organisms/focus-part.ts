/**
 * Puts the focus on a part of the page that is no control, under a name for
 * screen readers. The page does not scroll: the person may have moved on.
 */
export function focusPart(part: HTMLElement, name: string): void {
  part.tabIndex = -1;
  part.setAttribute('role', 'group');
  part.setAttribute('aria-label', name);
  part.focus({ preventScroll: true });
}
