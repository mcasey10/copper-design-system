// Data/Figure: Direction (none / gain / loss / toward / away) × Size (large / medium / small), 15 variants, from
// definitions/components.ts. Property: Value (text).
// One figure, nested and exposed in the Summary banner and the Fund row, so a designer sets each figure's value and
// direction on its instance (the Badge pattern): a frame that hugs its text, no padding, no fill, holding "Value" in the
// size's text style and the direction's color. none is text/primary (a dash, zero, or no direction); gain and loss are
// finance/gain and finance/loss, by the figure's sign; toward and away are finance/toward and finance/away, an impact
// against the target allocation. The value always carries its sign, so the color is never the only sign. Never
// truncated. Nothing follows the Density mode. The same tokens and styles as angular/src/figure/.

import { Kit, space, configureFrame, untruncate } from "@mcasey10/foundry/plugin/core/helpers";
import { ComponentSetSpec, Props, combos, ensureText, prune, reference, defineProp, variantAxes } from "@mcasey10/foundry/plugin/core/ensure";
import { defaultText } from "../../../definitions/components";
import { describe } from "../docs";

const NAME = "Data/Figure";

/** Each Direction's color. The same tokens as angular/src/figure/figure.css. */
export const FIGURE_INK: Record<string, string> = {
  none: "text/primary",
  gain: "finance/gain",
  loss: "finance/loss",
  toward: "finance/toward",
  away: "finance/away",
};

/** Each Size's text style. The same styles as angular/src/figure/figure.ts. */
export const FIGURE_STYLE: Record<string, string> = { large: "Heading", medium: "Body-strong-numeric", small: "Label-strong" };

export function figureSpec(kit: Kit): ComponentSetSpec {
  return {
    name: NAME,
    description: describe(NAME),
    variants: combos(variantAxes(NAME)),
    columnProp: "Direction",

    async build(comp: ComponentNode, p: Props) {
      const zero = space(kit, "space/0");
      configureFrame(comp, { direction: "HORIZONTAL", align: "CENTER", gap: zero, padding: zero, radius: space(kit, "radius/none") });
      const value = await ensureText(kit, comp, "Value", defaultText(NAME, "Value"), FIGURE_STYLE[p.Size], FIGURE_INK[p.Direction], 0);
      untruncate(value);
      prune(comp, [value]);
    },

    wire(set: ComponentSetNode, variants: ComponentNode[]) {
      const valueKey = defineProp(set, "Value");
      for (const comp of variants) reference(comp, "Value", "characters", valueKey);
    },
  };
}
