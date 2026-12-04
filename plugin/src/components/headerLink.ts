// Navigation/Header link: Icon (search / help / messages / documents / profile / sign-out) × State (default / hover /
// focus), 18 variants, from definitions/components.ts. Property: Label (text).
// One of the App header's global features: a vertical frame, centered, space/4 between its parts, space/4 above and below
// and space/8 at its sides, radius/sm, no fill: its "Icon" (the variant's header icon, 24 on its own grid, in a size/24
// frame, text/primary; glyph.ts's ensureHeaderIcon) over its "Label" (Body, text/primary; referenced by Label). Under the
// pointer the label is underlined (Body-link: the style carries the underline, never a decoration on the layer), as every
// navigation item marks the pointer; focus keeps the default look and adds Foundry's focus ring outside, radius/sm. No
// badge. Nothing follows the Density mode. Every fill, stroke, padding, gap and radius is bound to a variable.

import { Kit, space, configureFrame } from "@mcasey10/foundry/plugin/core/helpers";
import { ComponentSetSpec, Props, combos, ensureText, prune, ensureFocusRing, defineProp, variantAxes } from "@mcasey10/foundry/plugin/core/ensure";
import { componentDef, defaultText } from "../../../definitions/components";
import type { HeaderIconName } from "../../../definitions/glyphs";
import { describe } from "../docs";
import { ensureHeaderIcon } from "../glyph";
import { referenceAt } from "../layers";

const NAME = "Navigation/Header link";

/** The label's text style under the pointer (underlined) and at rest. */
export const headerLinkStyle = (state: string) => (state === "hover" ? "Body-link" : "Body");

export function headerLinkSpec(kit: Kit): ComponentSetSpec {
  return {
    name: NAME,
    description: describe(NAME),
    variants: combos(variantAxes(NAME)),
    columnProp: "State",

    async build(comp: ComponentNode, p: Props) {
      const sm = space(kit, "radius/sm");
      configureFrame(comp, {
        align: "CENTER",
        gap: space(kit, "space/4"),
        padding: { x: space(kit, "space/8"), y: space(kit, "space/4") },
        radius: sm,
      });
      const icon = ensureHeaderIcon(kit, comp, "Icon", p.Icon as HeaderIconName, "text/primary", 0);
      const label = await ensureText(kit, comp, "Label", defaultText(NAME, "Label"), headerLinkStyle(p.State), "text/primary", 1);
      const ring = ensureFocusRing(kit, comp, p.State === "focus", sm);
      prune(comp, ring ? [icon, label, ring] : [icon, label]);
    },

    wire(set: ComponentSetNode, variants: ComponentNode[]) {
      const key = defineProp(set, componentDef(NAME).properties[0].name);
      for (const comp of variants) referenceAt(comp, ["Label"], "characters", key);
    },
  };
}
