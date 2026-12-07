// Copper's plugin: hands Foundry's runPlugin Copper's config, tokens, tables and page builders.
//
// Menu command (Plugins → Development → Copper):
//   • Build library — the variables (each published one with its Web code syntax, its CSS custom property), the text
//     styles, and the Cover, Read me, Foundations, the component pages (Controls, Input, Data, Feedback, Overlay,
//     Navigation), Guidelines, Patterns and Test pages. The console's first line and the notification name the file.
//
// The components (Button, Checkbox, Link, Radio, Segmented control, Kebab menu, Text field, Amount input, Badge, Figure,
// Lot detail header, Lot detail row, Lot details table, Lot detail totals, Details row, Fund row, Fund table header,
// Summary banner, Allocation stacked bar, Expandable detail, Scenario card, Processing timeline, Summary card, Order fund
// row, Order entry, Account group, Notice, Coach mark, Popover, Dialog, and the shell: Page title, Header link, Top item,
// App header, Section tab and Section tabs) are built from
// definitions/components.ts by Copper's specs (src/components/), with their descriptions and usage from
// definitions/docs.ts. The pages are drawn by Foundry's
// builders with Copper's words (content/figma.ts) and the config's roles. foundry.config.json gives the names (only the
// keys imported here are bundled); the pages build in the order below: the component pages first (with the Test page),
// since Foundations, Guidelines and Patterns show their components.

import { runPlugin } from "@mcasey10/foundry/plugin/main";
import type { PluginSetup, LibraryPage } from "@mcasey10/foundry/plugin/core/setup";
import { buildGuidelines } from "@mcasey10/foundry/plugin/library/pages/guidelines";
import { buildReadme } from "@mcasey10/foundry/plugin/library/pages/readme";
import { buildCover } from "@mcasey10/foundry/plugin/library/pages/cover";
import { designSystem, tokens as tokenModel, figma as figmaConfig, roles, targets, css } from "../../foundry.config.json";
import tokens from "../../tokens/tokens.json";
import { version } from "../../package.json";
import content from "../../content/figma";
import { COMPONENTS, componentDef, propertyDef, variantCount } from "../../definitions/components";
import { COMPONENT_DOCS, docFor } from "../../definitions/docs";
import { buildComponents, type Library } from "./pages/components";
import { buildFoundations } from "./pages/foundations";
import { buildPatterns } from "./pages/patterns";
import { LIBRARY_CHECKS, readInstances, useKit } from "./checks";
import { describe } from "./docs";

/** The component sets, which the component pages build and the pages after them show. */
let lib: Library;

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
  // Only "Component usage": each component's documentation link opens its entry there, until Copper's Storybook is
  // published.
  { page: "Guidelines", build: (kit, page) => buildGuidelines(kit, page, content.guidelines, { icons: new Map(), sections: async () => {} }) },
  { page: "Patterns", build: (kit, page) => buildPatterns(kit, page, lib) },
  { page: "Read me", build: (kit, page) => buildReadme(kit, page, content.readme) },
  // The last page built, so its step also lists the instances the check rows read on every page, each with its main
  // component read from the instance itself (getMainComponentAsync), and every Button instance's stroke (check row 11).
  {
    page: "Cover",
    focus: true,
    build: async (kit, page) => {
      const cover = await buildCover(kit, page, content.cover);
      await readInstances(figma.root.children);
      return cover;
    },
  },
];

runPlugin({
  designSystem,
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
    docFor,
    describe,
  },
  icons: { glyphs: {}, svgFor: (body) => body },
  pages: LIBRARY_PAGES,
  checks: LIBRARY_CHECKS,
  examples: {},
});
