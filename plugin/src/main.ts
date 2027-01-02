// Copper's plugin: hands Foundry's runPlugin Copper's config, tokens, tables and page builders.
//
// Menu command (Plugins → Development → Copper):
//   • Build library — the variables (each published one with its Web code syntax, its CSS custom property), the text
//     styles, and the Cover, Read me, Foundations, the component pages (Controls, Input, Data, Feedback, Overlay,
//     Navigation), Guidelines, Patterns and Test pages. The console's first line and the notification name the file.
//
// The components (Button, Checkbox, Link, Radio, Segmented control, Kebab menu, Text field, Amount input, Badge, Figure,
// Value row, Disclosure, Lot detail header, Lot detail row, Lot details table, Lot detail totals, Details row, Fund row, Fund table header,
// Summary banner, Allocation stacked bar, Expandable detail, Scenario card, Processing timeline, Summary card, Order fund
// row, Order entry, Account group, Notice, Coach mark, Popover, Dialog, and the shell: Page title, Header link, Top item,
// App header, Section tab, Section tabs, Screen header and Bottom navigation, and the Account card) are built from
// definitions/components.ts by Copper's specs (src/components/), with their descriptions and usage from
// definitions/docs.ts. The pages are drawn by Foundry's
// builders with Copper's words (content/figma.ts) and the config's roles. foundry.config.json gives the names (only the
// keys imported here are bundled); the pages build in the order below: the component pages first (with the Test page),
// since Foundations, Guidelines and Patterns show their components.

import { runPlugin } from "@mcasey10/foundry/plugin/main";
import type { PluginSetup, LibraryPage } from "@mcasey10/foundry/plugin/core/setup";
import { buildGuidelines, type GuidelinesScaffold } from "@mcasey10/foundry/plugin/library/pages/guidelines";
import { bindFill } from "@mcasey10/foundry/plugin/core/helpers";
import { roleVar } from "@mcasey10/foundry/plugin/core/roles";
import { buildReadme } from "@mcasey10/foundry/plugin/library/pages/readme";
import { buildCover, placeScaled, callouts } from "@mcasey10/foundry/plugin/library/pages/cover";
import type { Kit } from "@mcasey10/foundry/plugin/core/helpers";
import { designSystem, tokens as tokenModel, figma as figmaConfig, roles, targets, css } from "../../foundry.config.json";
import tokens from "../../tokens/tokens.json";
import { version } from "../../package.json";
import content, { COVER_CALLOUTS } from "../../content/figma";
import { COMPONENTS, componentDef, propertyDef, variantCount } from "../../definitions/components";
import { COMPONENT_DOCS, docFor } from "../../definitions/docs";
import { STORYBOOK_URL } from "../../definitions/addresses";
import { GUIDELINES } from "../../definitions/guidelines";
import { buildComponents, type Library } from "./pages/components";
import { buildFoundations } from "./pages/foundations";
import { buildPatterns } from "./pages/patterns";
import { LIBRARY_CHECKS, readInstances, useKit } from "./checks";
import { describe } from "./docs";

/** The component sets, which the component pages build and the pages after them show. */
let lib: Library;

/**
 * The cover's picture: a copy of the Scenario card's "System recommendation" example (from its examples row on the Data
 * page, so it holds the example's funds and words), scaled to the cover's height less 80 above and below and placed 96
 * from the right edge (Foundry's placeScaled: the copy stays linked to its main), with a callout on each of three of its
 * parts (COVER_CALLOUTS, in content/figma.ts). The cover is drawn again on every build, so the copy is always fresh.
 */
async function montage(kit: Kit, root: FrameNode) {
  const data = figma.root.children.find((p) => p.name === "Data");
  if (!data) return;
  await data.loadAsync();
  const inExamples = (n: BaseNode) => {
    for (let p = n.parent; p; p = p.parent) if (p.name.startsWith("Examples/")) return true;
    return false;
  };
  let source: InstanceNode | undefined;
  for (const n of data.findAll((x) => x.type === "INSTANCE" && x.name === "System recommendation") as InstanceNode[]) {
    const main = await n.getMainComponentAsync();
    if (main?.parent?.name === "Data/Scenario card" && inExamples(n)) {
      source = n;
      break;
    }
  }
  if (!source) return;
  const copy = source.clone();
  placeScaled(root, copy, { right: 96, vpad: 80 });
  await callouts(kit, root, copy, COVER_CALLOUTS);
}

/**
 * The Guidelines page's sections (definitions/guidelines.ts GUIDELINES): Foundry's section panel with the name, its text
 * the rules, one line each, made bullet lines (layer "Rules") in the text color.
 */
async function guidelineSections(kit: Kit, scaffold: GuidelinesScaffold) {
  for (const g of GUIDELINES) {
    const section = await scaffold.section({ name: g.name, summary: g.rules.join("\n") });
    const rules = section.children[section.children.length - 1];
    if (rules?.type !== "TEXT") continue;
    rules.name = "Rules";
    bindFill(rules, roleVar(kit, "text"));
    rules.setRangeListOptions(0, rules.characters.length, { type: "UNORDERED" });
  }
}

const LIBRARY_PAGES: LibraryPage[] = [
  // The first component page's step builds every component page and the Test page (Foundry's scaffold).
  {
    page: "Controls",
    build: async (kit, page) => {
      useKit(kit);
      lib = await buildComponents(kit, page);
    },
  },
  { page: "Foundations", build: (kit, page) => buildFoundations(kit, page, lib) },
  // The rules that hold across every component; each component's own guidance is in its section on its category page
  // (figma.guidance "sections"), and its documentation link points to its Docs page in Storybook.
  { page: "Guidelines", build: (kit, page) => buildGuidelines(kit, page, content.guidelines, { icons: new Map(), sections: (s) => guidelineSections(kit, s) }) },
  { page: "Patterns", build: (kit, page) => buildPatterns(kit, page, lib) },
  { page: "Read me", build: (kit, page) => buildReadme(kit, page, content.readme) },
  // The last page built, so its step also lists the instances the check rows read on every page, each with its main
  // component read from the instance itself (getMainComponentAsync), and every Button instance's stroke (check row 11).
  // The cover's scaled copy of the Scenario card is left out of those rows: its sizes are the copy's scale.
  {
    page: "Cover",
    focus: true,
    build: async (kit, page) => {
      const cover = await buildCover(kit, page, content.cover, { montage });
      await readInstances(figma.root.children, cover);
      return cover;
    },
  },
];

runPlugin({
  // The JSON import widens sampleProduct.status's "done" to a string; check:config checks the file itself.
  designSystem: designSystem as PluginSetup["designSystem"],
  tokenModel: tokenModel as unknown as PluginSetup["tokenModel"],
  // The JSON import widens componentPages.layout's "annotated" to a string; check:config checks the file itself.
  figma: figmaConfig as unknown as PluginSetup["figma"],
  // For the Web code syntax: each variable's CSS custom property, by tokens:css's rule.
  css,
  tokens,
  roles,
  version,
  definitions: { file: targets.angular.definitions, components: COMPONENTS, componentDef, propertyDef, variantCount },
  docs: {
    file: targets.angular.storybook.docs,
    components: COMPONENT_DOCS,
    // Copper has no icons: nothing reads this entry.
    icon: { description: () => "", details: "", use: "", dont: "", related: [], docs: { url: "" } },
    // Each component's documentation link: its Docs page in the published Storybook (DOCS_TARGET, definitions/docs.ts).
    docFor: (name) => docFor(name, STORYBOOK_URL),
    describe,
  },
  icons: { glyphs: {}, svgFor: (body) => body },
  pages: LIBRARY_PAGES,
  checks: LIBRARY_CHECKS,
  examples: {},
});
