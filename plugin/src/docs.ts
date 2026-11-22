// The documentation registry (definitions/docs.ts) as the plugin reads it: each component's description, which is its
// Figma description. A component without an entry stops the build, so the registry stays the one place descriptions
// are written.

import { COMPONENT_DOCS } from "../../definitions/docs";

/** A component's one-sentence description from the registry; throws for a name with no entry. */
export function describe(name: string): string {
  const entry = COMPONENT_DOCS[name];
  if (!entry) throw new Error(`No entry for "${name}" in definitions/docs.ts`);
  return entry.description;
}
