// Controls/Radio: Checked (false / true) × State (default / hover / focus / disabled), 8 variants, from
// definitions/components.ts. Properties: Label (text) and Show label (boolean).
// A 16px "Circle" (size/16, radius/pill, a 2px stroke/2 ring, inside) and the Label beside it (Body-medium,
// text/primary, space/8 away). Unchecked is surface/raised with a border/strong ring; checked is an accent/default ring
// with an accent/default "Dot" (size/8, radius/pill) in its center, so a selected radio is never told by its fill alone
// and its center is never empty. Hover takes surface/hover inside, and accent/hover for a checked ring and dot.
// Disabled is border/disabled for the ring and the dot (exempt from contrast, as every disabled control), the label
// text/disabled. Focus keeps the default look and adds Foundry's focus ring outside the circle. Nothing follows the
// Density mode, as in code. Every fill, stroke, padding, gap and radius is bound to a variable, as the angular/ CSS does.

import { Kit, color, space, size, configureFrame } from "@mcasey10/foundry/plugin/core/helpers";
import {
  ComponentSetSpec, Props, combos, ensureFrame, ensureText, prune, reference, ensureFocusRing, defineProp, variantAxes,
} from "@mcasey10/foundry/plugin/core/ensure";
import { defaultText } from "../../../definitions/components";
import { describe } from "../docs";

const NAME = "Controls/Radio";

interface CircleLook {
  fill: string;
  ring: string;
}

/** The Circle's colors by State; the Dot takes the ring's color. Focus uses default. The same as radio.css. */
const LOOKS: Record<string, Record<string, CircleLook>> = {
  false: {
    default: { fill: "surface/raised", ring: "border/strong" },
    hover: { fill: "surface/hover", ring: "border/strong" },
    disabled: { fill: "surface/raised", ring: "border/disabled" },
  },
  true: {
    default: { fill: "surface/raised", ring: "accent/default" },
    hover: { fill: "surface/hover", ring: "accent/hover" },
    disabled: { fill: "surface/raised", ring: "border/disabled" },
  },
};

/** The ring: 2px, which the stroke scale binds to stroke/2. */
const RING = 2;

export function radioSpec(kit: Kit): ComponentSetSpec {
  return {
    name: NAME,
    description: describe(NAME),
    variants: combos(variantAxes(NAME)),
    columnProp: "State",

    async build(comp: ComponentNode, p: Props) {
      const look = LOOKS[p.Checked][p.State === "focus" ? "default" : p.State];
      const zero = space(kit, "space/0");
      const pill = space(kit, "radius/pill");
      configureFrame(comp, { direction: "HORIZONTAL", align: "CENTER", gap: space(kit, "space/8"), padding: zero, radius: space(kit, "radius/none") });
      const circle = ensureFrame(
        comp,
        "Circle",
        {
          direction: "HORIZONTAL",
          align: "CENTER",
          justify: "CENTER",
          gap: zero,
          padding: zero,
          width: size(kit, "size/16"),
          height: size(kit, "size/16"),
          radius: pill,
          fill: color(kit, look.fill),
          stroke: color(kit, look.ring),
          strokeSides: { top: RING, right: RING, bottom: RING, left: RING },
        },
        0
      );
      const dot =
        p.Checked === "true"
          ? ensureFrame(circle, "Dot", { gap: zero, padding: zero, width: size(kit, "size/8"), height: size(kit, "size/8"), radius: pill, fill: color(kit, look.ring) }, 0)
          : null;
      const ring = ensureFocusRing(kit, circle, p.State === "focus", pill);
      prune(circle, [dot, ring].filter((n): n is FrameNode => !!n));
      const label = await ensureText(kit, comp, "Label", defaultText(NAME, "Label"), "Body-medium", p.State === "disabled" ? "text/disabled" : "text/primary", 1);
      prune(comp, [circle, label]);
    },

    wire(set: ComponentSetNode, variants: ComponentNode[]) {
      const labelKey = defineProp(set, "Label");
      const showLabelKey = defineProp(set, "Show label");
      for (const comp of variants) {
        reference(comp, "Label", "characters", labelKey);
        reference(comp, "Label", "visible", showLabelKey);
      }
    },
  };
}
