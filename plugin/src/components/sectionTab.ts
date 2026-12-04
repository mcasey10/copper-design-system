// Navigation/Section tab: Selected (false / true) × State (default / hover / focus), 6 variants, from
// definitions/components.ts. Property: Label (text).
// One tab of the Section tabs: a vertical frame size/48 tall, space/12 at its sides, no gap, no fill, holding "Content"
// (horizontal, centered, filling the height left over: its "Label", Body, or Body-strong when selected, text/primary;
// referenced by Label) over "Line" (filling the width, stroke/2 tall: accent/default when selected, text/primary under
// the pointer, no fill otherwise), so the line sits under the words, inside the sides. Selected is never told by color
// alone: its words are bold too. Focus adds Foundry's focus ring inside the tab (tightly packed, so nothing clips it).
// Nothing follows the Density mode. Every fill, stroke, padding, gap and radius is bound to a variable.

import { Kit, color, size, space, configureFrame } from "@mcasey10/foundry/plugin/core/helpers";
import { ComponentSetSpec, Props, combos, ensureFrame, ensureText, prune, ensureFocusRing, defineProp, variantAxes } from "@mcasey10/foundry/plugin/core/ensure";
import { componentDef, defaultText } from "../../../definitions/components";
import { describe } from "../docs";
import { referenceAt } from "../layers";

const NAME = "Navigation/Section tab";

/** A tab's line: accent/default when selected, text/primary under the pointer, none otherwise. */
export const tabLine = (selected: boolean, hovered: boolean): string | undefined => (selected ? "accent/default" : hovered ? "text/primary" : undefined);

export function sectionTabSpec(kit: Kit): ComponentSetSpec {
  return {
    name: NAME,
    description: describe(NAME),
    variants: combos(variantAxes(NAME)),
    columnProp: "State",

    async build(comp: ComponentNode, p: Props) {
      const zero = space(kit, "space/0");
      const none = space(kit, "radius/none");
      const selected = p.Selected === "true";
      configureFrame(comp, { gap: zero, padding: { x: space(kit, "space/12"), y: zero }, radius: none, height: size(kit, "size/48") });
      const content = ensureFrame(comp, "Content", { direction: "HORIZONTAL", align: "CENTER", gap: zero, padding: zero, radius: none, fillWidth: true }, 0);
      if (content.layoutGrow !== 1) content.layoutGrow = 1;
      const label = await ensureText(kit, content, "Label", defaultText(NAME, "Label"), selected ? "Body-strong" : "Body", "text/primary", 0);
      prune(content, [label]);
      const ink = tabLine(selected, p.State === "hover");
      const line = ensureFrame(comp, "Line", { gap: zero, padding: zero, radius: none, height: size(kit, "stroke/2"), fillWidth: true, fill: ink ? color(kit, ink) : undefined }, 1);
      const ring = ensureFocusRing(kit, comp, p.State === "focus", none, "inside");
      prune(comp, ring ? [content, line, ring] : [content, line]);
    },

    wire(set: ComponentSetNode, variants: ComponentNode[]) {
      const key = defineProp(set, componentDef(NAME).properties[0].name);
      for (const comp of variants) referenceAt(comp, ["Content", "Label"], "characters", key);
    },
  };
}
