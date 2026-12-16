// The words of Copper's token reference (site/tokens/index.html), which Foundry's tokens:site builds from the token
// file. Named in foundry.config.json `site.tokenSite`. The format: TokenSiteCopy in @mcasey10/foundry/site/types.ts.

import type { TokenSiteCopy } from "@mcasey10/foundry/site/types";

/**
 * A density switch's class as plain text, without the code element Foundry gives it. Code takes a tinted fill, and
 * inside a muted paragraph it would keep the muted color: 4.0:1 on the tint in Reference. The lead's command name
 * is plain text for the same reason.
 */
const plain = (html: string) => html.replace(/<\/?code>/g, "");

const copy: TokenSiteCopy = {
  title: "Copper tokens",
  description: "Every Copper design token, with its value in both color themes, Patina and Reference, and the contrast of every text and background pair.",
  heading: "Token reference",
  lead: ({ modes, version }) =>
    `Every Copper token, with its value in both themes, ${modes[0]} (the default) and ${modes.slice(1).join(" and ")}, and ` +
    `the contrast of every text and background pair in each. The two themes share every size, space and text style, and ` +
    `differ only in color. Foundry's tokens:site builds this page from the token file, version ${version}: the same ` +
    `tokens are the Figma library's ` +
    `variables and the custom properties of the copper-angular package.`,
  sections: [
    { id: "color", label: "Color", heading: "Color", intro: "Each color in both themes, with the primitive it names. Components use these, never a raw value." },
    { id: "primitives", label: "Primitives", heading: "Primitives", intro: "The color ramps every theme color names. Only the theme colors use them." },
    {
      id: "scales",
      label: "Spacing, radius, size",
      heading: "Spacing, radius and size",
      intro: "Gaps and padding use spacing; fixed widths and heights use size; strokes are border widths; elevations are shadow offsets.",
    },
    {
      id: "density",
      label: "Density",
      heading: "Density",
      intro: ({ defaultMode, switches }) =>
        `Heights, side paddings and gaps, each an alias to a Size or Spacing step. ${defaultMode} is the default; the ` +
        `application adds ${switches.map(plain).join(" or ")} to an ancestor to switch.`,
    },
    {
      id: "type",
      label: "Type",
      heading: "Type",
      intro: ({ fontFamily }) => `Every text style, in ${fontFamily}. The numeric styles use tabular figures, so digits line up.`,
    },
    {
      id: "contrast",
      label: "Contrast",
      heading: "Contrast",
      intro: ({ pairs, modes, failures }) =>
        `<strong>${pairs} pairs checked across ${modes} themes: ${failures} below their minimum.</strong> Text needs 4.5:1; large ` +
        "text, icons, borders and focus rings need 3:1; disabled content is reported only.",
    },
  ],
  samples: { text: "Review the sale", numeric: "$25,000.00  +$1,234.56  −1.0%", mono: "--cu-color-text-primary" },
};
export default copy;
