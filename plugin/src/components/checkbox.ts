// Controls/Checkbox: Size (md / lg) × Checked (false / true) × State (default / hover / focus / disabled), 16 variants,
// from definitions/components.ts. Properties: Label (text) and Show label (boolean).
// Size is newer than the set: each variant made before it ("Checked=false, State=default") is the md one, renamed in place
// (legacyVariantName), so it keeps its ID and every instance stays linked. lg is the touch size: a size/24 Box and a Body
// label in a target at least size/48 each way.
// At md a 16px Box (size/16, radius/xs, a 1.5px stroke/control border, inside) and the Label beside it (Label, text/primary,
// space/8 away). Unchecked is surface/raised with a border/strong border; checked fills the box with accent/default,
// its border the same color, and draws the check mark (the glyph "check", text/on-solid), so a checked box is never
// told by color alone. Hover takes surface/hover, or accent/hover when checked. Disabled is border/disabled, and the
// checked box surface/disabled; the label text/disabled. Focus keeps the default look and adds Foundry's focus ring
// outside the Box. Nothing follows the Density mode: the box and the gap, space/8, are the same in both densities, as in
// code. Every fill, stroke, padding, gap and radius is bound to a variable, as the angular/ CSS does.

import { Kit, color, space, size, configureFrame, setNum } from "@mcasey10/foundry/plugin/core/helpers";
import {
  ComponentSetSpec, Props, combos, ensureFrame, ensureText, prune, reference, ensureFocusRing, defineProp, variantAxes, variantName,
} from "@mcasey10/foundry/plugin/core/ensure";
import { defaultText } from "../../../definitions/components";
import { describe } from "../docs";
import { ensureGlyph, ensureLargeGlyph } from "../glyph";

const NAME = "Controls/Checkbox";

interface BoxLook {
  fill: string;
  stroke: string;
}

/** The Box's colors by Checked and State; focus uses default. The same tokens as angular/src/checkbox/checkbox.css. */
const LOOKS: Record<string, Record<string, BoxLook>> = {
  false: {
    default: { fill: "surface/raised", stroke: "border/strong" },
    hover: { fill: "surface/hover", stroke: "border/strong" },
    disabled: { fill: "surface/raised", stroke: "border/disabled" },
  },
  true: {
    default: { fill: "accent/default", stroke: "accent/default" },
    hover: { fill: "accent/hover", stroke: "accent/hover" },
    disabled: { fill: "surface/disabled", stroke: "border/disabled" },
  },
};

/** The Box's border: 1.5px, which the stroke scale binds to stroke/control. */
const BORDER = 1.5;

export function checkboxSpec(kit: Kit): ComponentSetSpec {
  return {
    name: NAME,
    description: describe(NAME),
    variants: combos(variantAxes(NAME)),
    // Before Size: eight variants, all of them what md is now.
    legacyVariantName: ({ Size, ...rest }: Props) => (Size === "md" ? variantName(rest) : undefined),
    columnProp: "State",

    async build(comp: ComponentNode, p: Props) {
      const lg = p.Size === "lg";
      const side = size(kit, lg ? "size/24" : "size/16");
      const look = LOOKS[p.Checked][p.State === "focus" ? "default" : p.State];
      const zero = space(kit, "space/0");
      configureFrame(comp, {
        direction: "HORIZONTAL",
        align: "CENTER",
        gap: space(kit, "space/8"),
        padding: zero,
        radius: space(kit, "radius/none"),
      });
      if (lg) for (const field of ["minWidth", "minHeight"] as const) setNum(comp, field, size(kit, "size/48"));
      const box = ensureFrame(
        comp,
        "Box",
        {
          direction: "HORIZONTAL",
          align: "CENTER",
          justify: "CENTER",
          gap: zero,
          padding: zero,
          width: side,
          height: side,
          radius: space(kit, "radius/xs"),
          fill: color(kit, look.fill),
          stroke: color(kit, look.stroke),
          strokeSides: { top: BORDER, right: BORDER, bottom: BORDER, left: BORDER },
        },
        0
      );
      const check = p.Checked === "true" ? (lg ? ensureLargeGlyph : ensureGlyph)(kit, box, "Check", "check", "text/on-solid", 0) : null;
      const ring = ensureFocusRing(kit, box, p.State === "focus", space(kit, "radius/xs"));
      prune(box, [check, ring].filter((n): n is FrameNode => !!n));
      const label = await ensureText(kit, comp, "Label", defaultText(NAME, "Label"), lg ? "Body" : "Label", p.State === "disabled" ? "text/disabled" : "text/primary", 1);
      prune(comp, [box, label]);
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
