// Copper's words on its documentation pages: the Cover, Read me and Foundations. The plugin (plugin/src/main.ts)
// passes them to Foundry's page builders; the name, tagline and version come from foundry.config.json's designSystem
// and package.json. What the pages draw with is the config's roles, and what they show comes from tokens/tokens.json.
// Every sample here is fictional.

import type { FigmaContent } from "@mcasey10/foundry/format/figma";

const content = {
  foundations: {
    title: "Foundations",
    intro:
      "Drawn from tokens/tokens.json each time the plugin builds the library. Change the tokens and build again: " +
      "changes made here by hand are replaced.",
    sections: [
      {
        kind: "colors",
        collection: "color",
        title: "Color",
        description:
          "The semantic colors, each an alias of a primitive, in both themes side by side: Patina, the default, and " +
          "Reference. A theme changes colors only. Never rely on color alone: a gain, a loss or a status also carries a " +
          "sign, an icon or a label.",
        groups: [
          { label: "Surface", prefixes: ["surface/"] },
          { label: "Border", prefixes: ["border/"] },
          { label: "Text", prefixes: ["text/"] },
          { label: "Accent and focus", prefixes: ["accent/", "focus/"] },
          { label: "Status", prefixes: ["status/"] },
          { label: "Finance", prefixes: ["finance/"] },
          { label: "Chart", prefixes: ["chart/"] },
          { label: "Shadow", prefixes: ["shadow/"] },
        ],
      },
      {
        kind: "ramps",
        collection: "primitives",
        title: "Primitives",
        description: "The raw values the semantic colors alias, grouped by hue. Hidden from publishing: use the semantic colors in designs.",
      },
      {
        kind: "typography",
        title: "Typography",
        description: "One font family for every style, with a line height of 1.5 times the size. Each style shows its size, line height and font style.",
        samples: {
          Display: "Account overview",
          Title: "Review your changes",
          Heading: "Holdings",
          Body: "Changes stay in a draft until you submit them.",
          "Body-medium": "Keep the current allocation",
          "Body-strong": "$12,480.00",
          "Body-link": "View details",
          "Body-strong-link": "Sample Growth Fund",
          Small: "Sample Bond Fund · 1,204.551 shares",
          "Small-strong": "Total",
          "Small-italic": "Details are shown for the selected account.",
          Label: "Market value",
          "Label-strong": "+$318.40 (+2.6%)",
          "Label-link": "View definitions",
          Caption: "As of the last close · fictional data",
          Eyebrow: "Target allocation",
          Badge: "Required",
        },
      },
      {
        kind: "scales",
        title: "Spacing, radius, size, stroke and elevation",
        description:
          "Spacing (gaps and padding) and radius share the Spacing collection; sizes, strokes and shadow offsets share Size. " +
          "Bars, squares and corners are bound to the variables they show; shadow offsets are listed as values.",
        row: "Scales/Row",
        panels: [
          { name: "Spacing/Scale", label: "Spacing · gap and padding", collection: "spacing", match: "^space/" },
          { name: "Radius/Scale", label: "Radius", collection: "spacing", match: "^radius/", row: { name: "Radius/Row" } },
          { name: "Size/Scale", label: "Size and stroke", collection: "size", match: "^(size|stroke)/", row: { name: "Size/Row", align: "MAX" } },
          { name: "Elevation/Scale", label: "Elevation · shadow offsets", collection: "size", match: "^elevation/" },
        ],
      },
    ],
  },

  readme: {
    title: "Read me",
    width: 960,
    subtitle: ({ version }) => `Version ${version}`,
    intro: ({ tagline }) =>
      `${tagline}. Every page in this file is drawn from tokens/tokens.json by Copper's plugin. All data shown is fictional.`,
    sections: [
      {
        kind: "definitions",
        title: "What's in this file",
        rows: [
          ["Variables", "Primitives, Color (two themes: Patina and Reference), Spacing and Size."],
          ["Text styles", "Every text style, in one font family."],
          ["Foundations", "Every color in both themes, the primitives, the text styles, and the spacing, radius, size, stroke and elevation scales."],
          ["Components", "Not yet. They come next, built on these variables and text styles."],
        ],
      },
      {
        kind: "definitions",
        title: "The two themes",
        rows: [
          ["Patina", "The default theme: the first mode of the Color collection, and the one these pages are shown in."],
          ["Reference", "Colors measured from a working prototype, with a darker value wherever a measured color fell short of contrast."],
          ["Switching", "Set a frame's Color mode to Patina or Reference. A theme changes colors only: type, spacing, radius, sizes and strokes are the same in both."],
        ],
      },
      {
        kind: "definitions",
        title: "Using the colors",
        rows: [
          ["Semantic colors", "Use the Color variables in designs, never the primitives."],
          ["Never color alone", "Pair a gain, a loss, a status or a direction with a sign, an icon or a label."],
          ["Muted text", "text/muted goes on white surfaces only (surface/page, surface/raised); text/muted-on-tint goes on any tinted surface."],
          ["Contrast", "Every text and background pair the color roles define is checked in both themes."],
        ],
      },
      {
        kind: "steps",
        title: "Changing Copper",
        items: [
          "Change tokens/tokens.json.",
          "Run the checks: npm run contrast and npm run check:tokens.",
          "Build the plugin: npm run build in plugin/.",
          "Run Build library again. The Cover, this page and Foundations are drawn again where they were.",
        ],
      },
    ],
    footer: "Drawn from tokens/tokens.json each time the plugin builds the library. Change the tokens, not this page.",
  },

  cover: {
    title: "Cover",
    width: 1920,
    height: 960,
    padding: 96,
    titleWidth: 1200,
    pinModes: { color: "Patina" },
    eyebrow: { text: "TOKENS · THEMES · FOUNDATIONS", size: 28, style: "Semi Bold", letterSpacing: 12 },
    name: { size: 200, style: "Bold" },
    tagline: { size: 44, style: "Regular", breakAfter: "screens," },
    version: { text: ({ version }) => `Version ${version}`, size: 28, style: "Medium" },
  },
} satisfies FigmaContent;

export default content;
