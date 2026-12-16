// Copper's counts, computed from the files each time the site builds: what the counts figure on How Copper is built and
// its "Copper at a glance" list show. Nothing here is written by hand. Each count on the figure's right side is read from
// its own file (`appears`): the Figma drawing code's component files, the Angular sources' component declarations (not
// the coded table, which is kept by hand), and the committed files for AI tools; the left side's from the specifications. scripts/check-counts.ts compares the component count with the one
// check:readme keeps in the README (both read definitions/components.ts).

import { readFileSync, readdirSync } from "node:fs";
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
  /** Where what the specifications set appears, each counted from its own file. */
  appears: {
    /** The Figma drawing code's component files (plugin/src/components/*.ts). */
    pluginComponents: number;
    /**
     * The Angular components in their sources: every @Component( declaration under angular/src/, but in stories and in
     * src/foundations/ (Storybook's own Foundations pages, which the package doesn't export).
     */
    angularComponents: number;
    /** ai/components.json: its entries, and their Figma variants added up. */
    aiComponents: number;
    aiVariants: number;
    /** ai/tokens.dtcg.json: its text styles, its colors and their themes. */
    aiTextStyles: number;
    aiColors: number;
    aiColorThemes: string[];
  };
}

/** The @Component( declarations in the .ts files under dir, but stories and the folders named in skip. */
function componentDeclarations(dir: string, skip: string[]): number {
  return readdirSync(dir, { withFileTypes: true }).reduce((n, e) => {
    const p = resolve(dir, e.name);
    if (e.isDirectory()) return skip.includes(e.name) ? n : n + componentDeclarations(p, skip);
    if (!e.name.endsWith(".ts") || e.name.endsWith(".stories.ts")) return n;
    return n + (readFileSync(p, "utf8").match(/@Component\(/g) ?? []).length;
  }, 0);
}

/** A DTCG group's tokens (the entries with a $value), at any depth. */
const dtcgTokens = (group: Record<string, unknown>): number =>
  Object.entries(group)
    .filter(([k, v]) => !k.startsWith("$") && v !== null && typeof v === "object")
    .reduce((n, [, v]) => n + ("$value" in (v as object) ? 1 : dtcgTokens(v as Record<string, unknown>)), 0);

/** The counts, from the token file, the definitions, the coded table and the committed AI files under `root`. */
export function copperCounts(root: string): CopperCounts {
  const tokens = JSON.parse(readFileSync(resolve(root, "tokens/tokens.json"), "utf8"));
  const ai = JSON.parse(readFileSync(resolve(root, "ai/components.json"), "utf8"));
  const dtcg = JSON.parse(readFileSync(resolve(root, "ai/tokens.dtcg.json"), "utf8"));
  const dtcgModes = (Object.values(dtcg.$extensions)[0] as { modes: { color: string[] } }).modes.color;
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
    appears: {
      pluginComponents: readdirSync(resolve(root, "plugin/src/components")).filter((f) => f.endsWith(".ts")).length,
      angularComponents: componentDeclarations(resolve(root, "angular/src"), ["foundations"]),
      aiComponents: ai.components.length,
      aiVariants: ai.components.reduce((n: number, c: { figma: { variants: number } }) => n + c.figma.variants, 0),
      aiTextStyles: dtcgTokens(dtcg.typography),
      aiColors: dtcgTokens(dtcg.color),
      aiColorThemes: dtcgModes,
    },
  };
}
