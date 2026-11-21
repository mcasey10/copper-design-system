// Copper's plugin: hands Foundry's runPlugin Copper's config, tokens and page builders.
//
// Menu command (Plugins → Development → Copper):
//   • Build library — the variables, the text styles, and the Cover, Read me and Foundations pages.
//
// The three pages are drawn by Foundry's builders with Copper's words (content/figma.ts) and the config's roles.
// Copper has no components yet, so its definitions and documentation tables are empty and there is no Components page.
// foundry.config.json gives the names (only the keys imported here are bundled); the pages build in the order below.

import { runPlugin } from "@mcasey10/foundry/plugin/main";
import type { PluginSetup } from "@mcasey10/foundry/plugin/core/setup";
import { buildFoundations } from "@mcasey10/foundry/plugin/library/pages/foundations";
import { buildReadme } from "@mcasey10/foundry/plugin/library/pages/readme";
import { buildCover } from "@mcasey10/foundry/plugin/library/pages/cover";
import { designSystem, tokens as tokenModel, figma as figmaConfig, roles } from "../../foundry.config.json";
import tokens from "../../tokens/tokens.json";
import { version } from "../../package.json";
import content from "../../content/figma";

/** Copper has no components yet: any lookup into the empty table is a mistake. */
const noComponents = (name: string): never => {
  throw new Error(`Copper has no components yet (${name})`);
};

runPlugin({
  designSystem,
  tokenModel: tokenModel as unknown as PluginSetup["tokenModel"],
  figma: figmaConfig,
  tokens,
  roles,
  version,
  definitions: { components: {}, componentDef: noComponents, propertyDef: noComponents, variantCount: () => 0 },
  docs: {
    components: {},
    icon: { description: () => "", details: "", use: "", dont: "", related: [], docs: { url: "" } },
    docFor: () => undefined,
    describe: () => "",
  },
  icons: { glyphs: {}, svgFor: (body) => body },
  pages: [
    { page: "Foundations", build: (kit, page) => buildFoundations(kit, page, content.foundations) },
    { page: "Read me", build: (kit, page) => buildReadme(kit, page, content.readme) },
    { page: "Cover", focus: true, build: (kit, page) => buildCover(kit, page, content.cover) },
  ],
  checks: { linkText: [], components: [], linkPages: [] },
  examples: {},
});
