// Copper's words in its DTCG token file (npm run tokens:dtcg writes dist/tokens.dtcg.json): the file's description, each
// group's, and how the CSS names relate. Foundry's tokens:dtcg reads them (tokens.dtcg.content in foundry.config.json).

import type { DtcgContent } from "@mcasey10/foundry/format/ai";

const content = {
  description: ({ defaultModes, extensionKey }) =>
    "Copper's design tokens in the Design Tokens (DTCG) format, version 2025.10. Group paths follow the token names " +
    "(surface/page is color.surface.page). The format has no modes, so each Color token's $value is its default theme " +
    `(${defaultModes.color}), each Density token's is its default density (${defaultModes.density}), and every mode is ` +
    `listed under $extensions["${extensionKey}"].modes, with the value each resolves to. The same block gives the name ` +
    "in Figma and the CSS custom property or class.",
  groups: {
    primitives: () => "The raw color values, grouped by hue. Hidden in Figma: designs use the semantic Color tokens, never these.",
    color: ({ defaultMode }) => `Semantic colors in two themes. $value is the ${defaultMode} theme; both themes are in $extensions.`,
    spacing: () => "Spacing (gaps and padding) and corner radius.",
    size: () => "Fixed sizes, stroke widths and shadow offsets.",
    density: ({ defaultMode }) =>
      `Heights, paddings and gaps of controls in two densities, Default and Compact. $value is the ${defaultMode} density; ` +
      "both are in $extensions. Every value is an alias of a Size or Spacing step.",
    typography: () => "Text styles. Each is a class in tokens.css, named in $extensions.",
  },
  css:
    "tokens.css sets the default theme, Patina, on :root, and Reference on :root[data-theme=\"reference\"]. " +
    "data-theme=\"patina\" keeps the default. The Default density is on :root too; the Compact density applies " +
    "under the class cu-density-compact on any ancestor.",
} satisfies DtcgContent;

export default content;
