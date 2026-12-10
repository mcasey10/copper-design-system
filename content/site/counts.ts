// Copper's counts, computed from its sources when the site builds: what the definitions diagram on How Copper is built
// shows. Nothing here is written by hand. scripts/check-counts.ts compares the component count with the one
// check:readme keeps in the README (both read definitions/components.ts).

import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { CODED } from "../../angular/src/coded";
import { COMPONENTS, componentCategories, variantCount } from "../../definitions/components";
import { CONTRACT } from "../../definitions/contract";
import { COMPONENT_DOCS } from "../../definitions/docs";
import { GUIDELINES, PATTERNS } from "../../definitions/guidelines";

/** A token group's own entries (its "$" keys are notes, modes and descriptions). */
const own = (group: Record<string, unknown>) => Object.keys(group).filter((k) => !k.startsWith("$"));

export interface CopperCounts {
  components: number;
  categories: { category: string; count: number }[];
  variants: number;
  properties: number;
  contracts: number;
  docs: number;
  coded: number;
  aiEntries: number;
  sections: number;
  patterns: number;
  colorThemes: string[];
  densityModes: string[];
  tokens: { color: number; primitives: number; spacing: number; size: number; density: number };
  textStyles: number;
  /** Every foreground and background pair of the contrast rules, in one theme (each is checked in every theme). */
  contrastRules: number;
  contrastPairsPerTheme: number;
}

/** The counts, from the token file, the definitions, the coded table and the committed AI files under `root`. */
export function copperCounts(root: string): CopperCounts {
  const tokens = JSON.parse(readFileSync(resolve(root, "tokens/tokens.json"), "utf8"));
  const ai = JSON.parse(readFileSync(resolve(root, "ai/components.json"), "utf8"));
  const defs = Object.values(COMPONENTS);
  const rules: { foreground: string[]; background: string[] }[] = tokens.contrast.rules;
  return {
    components: Object.keys(COMPONENTS).length,
    categories: componentCategories(),
    variants: defs.reduce((n, d) => n + variantCount(d), 0),
    properties: defs.reduce((n, d) => n + d.properties.length, 0),
    contracts: Object.keys(CONTRACT).length,
    docs: Object.keys(COMPONENT_DOCS).length,
    coded: Object.keys(CODED).length,
    aiEntries: ai.components.length,
    sections: GUIDELINES.length,
    patterns: PATTERNS.length,
    colorThemes: tokens.color.$modes,
    densityModes: tokens.density.$modes,
    tokens: {
      color: own(tokens.color).length,
      primitives: own(tokens.primitives).reduce((n, ramp) => n + own(tokens.primitives[ramp]).length, 0),
      spacing: own(tokens.spacing).length,
      size: own(tokens.size).length,
      density: own(tokens.density).length,
    },
    textStyles: Object.keys(tokens.typography.styles).length,
    contrastRules: rules.length,
    contrastPairsPerTheme: rules.reduce((n, r) => n + r.foreground.length * r.background.length, 0),
  };
}
