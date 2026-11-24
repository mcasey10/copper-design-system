// Data/Badge: Tone (warning), 1 variant so far, from definitions/components.ts. Properties: Label (text) and Show icon
// (boolean).
// A pill (radius/pill) on the tone's solid fill: the icon (the tone's glyph, 16px) and the label (Badge: 11/16,
// uppercase, letter spacing at 4% of the size), space/4 apart, with space/8 at the sides and space/2 above and below, so
// a badge is 2 + 16 + 2 = 20 tall. The warning tone is status/warning-solid with text/on-warning for the label and the
// glyph "warning" (a triangle with an exclamation mark), shown by default (Show icon); the label always says what the
// badge means, so it never relies on color alone. Nothing follows the Density mode: a badge is the same in both
// densities. Every fill, padding, gap and radius is bound to a variable, as the angular/ CSS does.

import { Kit, color, space, configureFrame } from "@mcasey10/foundry/plugin/core/helpers";
import { ComponentSetSpec, Props, combos, ensureText, prune, reference, defineProp, variantAxes } from "@mcasey10/foundry/plugin/core/ensure";
import { defaultText } from "../../../definitions/components";
import type { GlyphName } from "../../../definitions/glyphs";
import { describe } from "../docs";
import { ensureGlyph } from "../glyph";

const NAME = "Data/Badge";

interface ToneLook {
  fill: string;
  ink: string;
  glyph: GlyphName;
}

/** Each tone's fill, its text and icon color, and its glyph. The same tokens as angular/src/badge/badge.css. */
const TONES: Record<string, ToneLook> = {
  warning: { fill: "status/warning-solid", ink: "text/on-warning", glyph: "warning" },
};

export function badgeSpec(kit: Kit): ComponentSetSpec {
  return {
    name: NAME,
    description: describe(NAME),
    variants: combos(variantAxes(NAME)),
    columnProp: "Tone",

    async build(comp: ComponentNode, p: Props) {
      const tone = TONES[p.Tone];
      configureFrame(comp, {
        direction: "HORIZONTAL",
        align: "CENTER",
        gap: space(kit, "space/4"),
        padding: { x: space(kit, "space/8"), y: space(kit, "space/2") },
        radius: space(kit, "radius/pill"),
        fill: color(kit, tone.fill),
      });
      const icon = ensureGlyph(kit, comp, "Icon", tone.glyph, tone.ink, 0);
      const label = await ensureText(kit, comp, "Label", defaultText(NAME, "Label"), "Badge", tone.ink, 1);
      prune(comp, [icon, label]);
    },

    wire(set: ComponentSetNode, variants: ComponentNode[]) {
      const labelKey = defineProp(set, "Label");
      const showIconKey = defineProp(set, "Show icon");
      for (const comp of variants) {
        reference(comp, "Label", "characters", labelKey);
        reference(comp, "Icon", "visible", showIconKey);
      }
    },
  };
}
