// Copper's counts, computed from the files each time the site builds: what the counts figure on How Copper is built and
// its "Copper at a glance" list show. Nothing here is written by hand. Each count on the figure's right side is read from
// its own file (`appears`): the Figma drawing code's component files, the Angular sources' component declarations (not
// the coded table, which is kept by hand), and the committed files for AI tools; the left side's from the
// specifications. countPairs gives the figure's pairs, a left side and its right sides; scripts/check-counts.ts
// compares every pair (countPairProblems), and the component count with the one check:readme keeps in the README.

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
     * The Angular components in their sources: every @Component( declaration under angular/src/, but in stories and
     * what they share (src/stories/), in src/foundations/ (Storybook's own Foundations pages, which the package
     * doesn't export) and in src/examples/ (screens built with copper-angular, as an application builds them).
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
      angularComponents: componentDeclarations(resolve(root, "angular/src"), ["stories", "foundations", "examples"]),
      aiComponents: ai.components.length,
      aiVariants: ai.components.reduce((n: number, c: { figma: { variants: number } }) => n + c.figma.variants, 0),
      aiTextStyles: dtcgTokens(dtcg.typography),
      aiColors: dtcgTokens(dtcg.color),
      aiColorThemes: dtcgModes,
    },
  };
}

/** The counts figure's right-hand columns, in order: where each count is read from, and its kind of box. */
export const COUNT_COLUMNS: { title: string; kind: "people" | "command" }[] = [
  { title: "Figma drawing code", kind: "people" },
  { title: "Angular components", kind: "people" },
  { title: "Files for AI tools", kind: "command" },
];

/** One side of a pair: the count (and its themes, for colors), its words on the figure, and the file it is read from. */
export interface CountSide {
  value: number;
  themes?: string[];
  shown: string;
  file: string;
}

/** A pair on the counts figure: what the specifications set (left), and where it appears (right, by column). */
export interface CountPair {
  what: string;
  left: CountSide;
  right: (CountSide & { column: string })[];
}

/** The counts that pair across the figure, one row each, every side counted from its own file. */
export function countPairs(c: CopperCounts): CountPair[] {
  const themes = (t: string[]) => `${t.length} themes`;
  return [
    {
      what: "components",
      left: { value: c.components, shown: `${c.components} components`, file: "definitions/components.ts" },
      right: [
        { column: "Figma drawing code", value: c.appears.pluginComponents, shown: `${c.appears.pluginComponents} component files`, file: "plugin/src/components/" },
        { column: "Angular components", value: c.appears.angularComponents, shown: `${c.appears.angularComponents} component classes`, file: "@Component in angular/src/" },
        { column: "Files for AI tools", value: c.appears.aiComponents, shown: `${c.appears.aiComponents} component entries`, file: "ai/components.json" },
      ],
    },
    {
      what: "variants",
      left: { value: c.variants, shown: `${c.variants} variants`, file: "definitions/components.ts" },
      right: [{ column: "Files for AI tools", value: c.appears.aiVariants, shown: `${c.appears.aiVariants} variants`, file: "ai/components.json" }],
    },
    {
      what: "text styles",
      left: { value: c.textStyles, shown: `${c.textStyles} text styles`, file: "tokens/tokens.json" },
      right: [{ column: "Files for AI tools", value: c.appears.aiTextStyles, shown: `${c.appears.aiTextStyles} text styles`, file: "ai/tokens.dtcg.json" }],
    },
    {
      what: "colors",
      left: { value: c.tokens.color, themes: c.colorThemes, shown: `${c.tokens.color} colors in ${themes(c.colorThemes)}`, file: "tokens/tokens.json" },
      right: [
        {
          column: "Files for AI tools",
          value: c.appears.aiColors,
          themes: c.appears.aiColorThemes,
          shown: `${c.appears.aiColors} colors in ${themes(c.appears.aiColorThemes)}`,
          file: "ai/tokens.dtcg.json",
        },
      ],
    },
  ];
}

/** Every right side that doesn't match its left (its count, or for colors its themes), one line each. */
export function countPairProblems(pairs: CountPair[]): string[] {
  return pairs.flatMap((p) =>
    p.right.flatMap((r) => {
      const out: string[] = [];
      if (r.value !== p.left.value) out.push(`${p.what}: ${p.left.shown} (${p.left.file}), but ${r.shown} (${r.column}: ${r.file})`);
      if (p.left.themes && (r.themes ?? []).join(", ") !== p.left.themes.join(", "))
        out.push(`${p.what}: the themes ${p.left.themes.join(", ")} (${p.left.file}), but ${(r.themes ?? []).join(", ") || "none"} (${r.column}: ${r.file})`);
      return out;
    }),
  );
}
