/** The id in a URN such as `directive:DIRECTIVE_001`, which may hold colons itself. */
export function idOf(urn: string): string {
  return urn.slice(urn.indexOf(':') + 1);
}
