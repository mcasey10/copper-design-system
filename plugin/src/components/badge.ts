// Data/Badge: Tone (warning / neutral / info / success) × Icon (warning / clock / info / check), 16 variants, from
// definitions/components.ts. Properties: Label (text) and Show icon (boolean).
// A pill (radius/pill) on the tone's solid fill: the icon (16px) and the label (Badge: 11/16, uppercase, letter spacing
// at 4% of the size), space/4 apart, with space/8 at the sides and space/2 above and below, so a badge is 2 + 16 + 2 = 20
// tall. The warning tone is status/warning-solid with text/on-warning for the label and the icon; neutral, info and
// success are status/neutral-solid, status/info-solid and status/success-solid with text/on-solid. The icon is the
// variant's glyph: "warning" (a triangle with an exclamation mark, the default), "clock" (a holding period, an order
// processing), "info" (the information sign) or "check" (done); every tone takes every icon, the docs name the pairs in
// use. It is shown by default (Show icon), and the label always says what the badge means, so it never relies on color
// alone.
// Nothing follows the Density mode: a badge is the same in both densities. Every fill, padding, gap and radius is bound
// to a variable, as the angular/ CSS does. The badge built before Icon existed ("Tone=warning") is renamed in place to
// "Tone=warning, Icon=warning", so its instances stay linked and keep their look.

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
}

/** Each tone's fill, and its text and icon color. The same tokens as angular/src/badge/badge.css. */
export const BADGE_TONES: Record<string, ToneLook> = {
  warning: { fill: "status/warning-solid", ink: "text/on-warning" },
  neutral: { fill: "status/neutral-solid", ink: "text/on-solid" },
  info: { fill: "status/info-solid", ink: "text/on-solid" },
  success: { fill: "status/success-solid", ink: "text/on-solid" },
};

/** Each Icon value's glyph (definitions/glyphs.ts). The same table as angular/src/badge/badge.ts. */
export const BADGE_ICONS: Record<string, GlyphName> = { warning: "warning", clock: "clock", info: "info", check: "check" };

export function badgeSpec(kit: Kit): ComponentSetSpec {
  return {
    name: NAME,
    description: describe(NAME),
    variants: combos(variantAxes(NAME)),
    // Before Icon: one variant, the warning tone, which showed the warning sign.
    legacyVariantName: (p: Props) => (p.Tone === "warning" && p.Icon === "warning" ? "Tone=warning" : undefined),
    columnProp: "Icon",

    async build(comp: ComponentNode, p: Props) {
      const tone = BADGE_TONES[p.Tone];
      configureFrame(comp, {
        direction: "HORIZONTAL",
        align: "CENTER",
        gap: space(kit, "space/4"),
        padding: { x: space(kit, "space/8"), y: space(kit, "space/2") },
        radius: space(kit, "radius/pill"),
        fill: color(kit, tone.fill),
      });
      const icon = ensureGlyph(kit, comp, "Icon", BADGE_ICONS[p.Icon], tone.ink, 0);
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
