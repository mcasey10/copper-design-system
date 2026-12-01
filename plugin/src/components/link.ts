// Controls/Link: Size (md / sm) × State (default / hover / focus), 6 variants, from definitions/components.ts.
// Property: Label (text).
// Underlined text that hugs its line: the Label in Label-link (sm, 12/16) or Body-link (md, 14/20), so the link is
// never told by color alone, in text/link (text/link-hover on hover). No fill, no stroke and no padding, as in code
// (a native link or button with no border), so it adds no height to the line it sits in; no disabled state. Focus keeps
// the default look and adds Foundry's focus ring outside it (3px away). Nothing follows the Density mode. Every padding,
// gap and radius is bound to a variable (zeros to space/0 and radius/none), as the angular/ CSS does.

import { Kit, space, configureFrame } from "@mcasey10/foundry/plugin/core/helpers";
import {
  ComponentSetSpec, Props, combos, ensureText, prune, reference, ensureFocusRing, defineProp, variantAxes,
} from "@mcasey10/foundry/plugin/core/ensure";
import { defaultText } from "../../../definitions/components";
import { describe } from "../docs";

const NAME = "Controls/Link";

/** The Label's text style by Size; check row 12 (checks.ts) holds the same rule. */
const STYLES: Record<string, string> = { md: "Body-link", sm: "Label-link" };

export function linkSpec(kit: Kit): ComponentSetSpec {
  return {
    name: NAME,
    description: describe(NAME),
    variants: combos(variantAxes(NAME)),
    columnProp: "State",

    async build(comp: ComponentNode, p: Props) {
      const zero = space(kit, "space/0");
      configureFrame(comp, { direction: "HORIZONTAL", align: "CENTER", gap: zero, padding: zero, radius: space(kit, "radius/none") });
      const ink = p.State === "hover" ? "text/link-hover" : "text/link";
      const label = await ensureText(kit, comp, "Label", defaultText(NAME, "Label"), STYLES[p.Size], ink, 0);
      const ring = ensureFocusRing(kit, comp, p.State === "focus", space(kit, "radius/sm"));
      prune(comp, ring ? [label, ring] : [label]);
    },

    wire(set: ComponentSetNode, variants: ComponentNode[]) {
      const labelKey = defineProp(set, "Label");
      for (const comp of variants) reference(comp, "Label", "characters", labelKey);
    },
  };
}
