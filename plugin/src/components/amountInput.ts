// Input/Amount input: Unit (dollars / shares / percent) × Size (md / sm / lg) × State (default / focus / error / error-focus /
// disabled), 45 variants, from definitions/components.ts. Properties: Label, Value, Helper (text), Show label and Show
// helper (boolean).
// One field for dollars, shares and percent: the units look the same and differ only in how code formats the value
// (dollars with 2 decimals, shares with 3, percent a whole number with % after it). Figma keeps one default per text
// property, so every variant shows Value's default, $1,250.00, shares and percent too; the Components page's shares
// previews set it to 12.500 and its percent preview to 55%. The label above (Label, text/primary),
// the field, and the helper text below (Label, text/muted-on-tint), as Text field: the field's
// height and side padding and the gaps between the three come from the Density collection (control/height or
// field/height-sm, field/padding-x, field/gap); the width doesn't change with density (size/200, size/120: the in-row
// 120 × 28). lg, the touch size, is the same in both densities: drawn size/320 wide (it fills its container: an instance is
// set to fill), its field size/48 tall at least with space/12 at the sides, its label in Body-strong and its value in
// Title; a label or a helper text too long for one line wraps. The value is right-aligned, in Body-numeric (tabular
// figures) at md and sm, fills the field and is never truncated: a number is never cut short. Focus keeps the 1px ink
// border and adds Foundry's focus ring outside the field. An error is a 2px status/critical border, inside, and the
// helper text becomes the message (Label-strong, status/critical), so it never relies on color alone. Every fill,
// stroke, padding, gap and radius is bound to a variable, as the angular/ CSS does.

import { Kit, color, density, space, size, configureFrame, setNum } from "@mcasey10/foundry/plugin/core/helpers";
import {
  ComponentSetSpec, Props, combos, ensureFrame, ensureText, prune, reference, ensureFocusRing, defineProp, variantAxes,
} from "@mcasey10/foundry/plugin/core/ensure";
import { defaultText } from "../../../definitions/components";
import { describe } from "../docs";

const NAME = "Input/Amount input";

interface FieldLook {
  stroke: string;
  /** The border's width: 1 (stroke/1), or 2 (stroke/2) for an error. */
  weight: number;
  label: string;
  value: string;
  helper: string;
  helperStyle: string;
  ring?: boolean;
}

const DEFAULT: FieldLook = {
  stroke: "border/strong", weight: 1, label: "text/primary", value: "text/primary", helper: "text/muted-on-tint", helperStyle: "Label",
};
const ERROR: FieldLook = { ...DEFAULT, stroke: "status/critical", weight: 2, helper: "status/critical", helperStyle: "Label-strong" };

/** Each State's look: Text field's. The same tokens as angular/src/amount-input/amount-input.css. */
const LOOKS: Record<string, FieldLook> = {
  default: DEFAULT,
  focus: { ...DEFAULT, ring: true },
  error: ERROR,
  "error-focus": { ...ERROR, ring: true },
  disabled: { ...DEFAULT, stroke: "border/disabled", label: "text/disabled", value: "text/disabled", helper: "text/disabled" },
};

export function amountInputSpec(kit: Kit): ComponentSetSpec {
  return {
    name: NAME,
    description: describe(NAME),
    variants: combos(variantAxes(NAME)),
    columnProp: "State",

    async build(comp: ComponentNode, p: Props) {
      const md = p.Size === "md";
      const lg = p.Size === "lg";
      const look = LOOKS[p.State];
      const zero = space(kit, "space/0");
      configureFrame(comp, {
        gap: density(kit, "field/gap"),
        padding: zero,
        radius: space(kit, "radius/none"),
        width: size(kit, lg ? "size/320" : md ? "size/200" : "size/120"),
      });

      const label = await ensureText(kit, comp, "Label", defaultText(NAME, "Label"), lg ? "Body-strong" : "Label", look.label, 0);

      const field = ensureFrame(
        comp,
        "Field",
        {
          direction: "HORIZONTAL",
          align: "CENTER",
          gap: zero,
          padding: lg ? { x: space(kit, "space/12"), y: space(kit, "space/4") } : { x: density(kit, "field/padding-x"), y: zero },
          height: lg ? undefined : density(kit, md ? "control/height" : "field/height-sm"),
          fill: color(kit, "surface/raised"),
          stroke: color(kit, look.stroke),
          strokeSides: { top: look.weight, right: look.weight, bottom: look.weight, left: look.weight },
          radius: space(kit, "radius/sm"),
          fillWidth: true,
        },
        1
      );
      if (lg) setNum(field, "minHeight", size(kit, "size/48"));
      const value = await ensureText(kit, field, "Value", defaultText(NAME, "Value"), lg ? "Title" : "Body-numeric", look.value, 0);
      // Right-aligned across the field's width, and never truncated.
      if (value.layoutSizingHorizontal !== "FILL") value.layoutSizingHorizontal = "FILL";
      if (value.textAlignHorizontal !== "RIGHT") value.textAlignHorizontal = "RIGHT";
      if (value.textTruncation !== "DISABLED") value.textTruncation = "DISABLED";
      if (value.maxLines !== null) value.maxLines = null;
      const ring = ensureFocusRing(kit, field, !!look.ring, space(kit, "radius/sm"));
      prune(field, ring ? [value, ring] : [value]);

      const helper = await ensureText(kit, comp, "Helper", defaultText(NAME, "Helper"), look.helperStyle, look.helper, 2);
      // At lg the label and the helper text are as wide as the field, so a long one wraps.
      if (lg) for (const text of [label, helper]) if (text.layoutSizingHorizontal !== "FILL") text.layoutSizingHorizontal = "FILL";
      prune(comp, [label, field, helper]);
    },

    wire(set: ComponentSetNode, variants: ComponentNode[]) {
      const labelKey = defineProp(set, "Label");
      const valueKey = defineProp(set, "Value");
      const helperKey = defineProp(set, "Helper");
      const showLabelKey = defineProp(set, "Show label");
      const showHelperKey = defineProp(set, "Show helper");
      for (const comp of variants) {
        reference(comp, "Label", "characters", labelKey);
        reference(comp, "Label", "visible", showLabelKey);
        reference(comp, "Value", "characters", valueKey);
        reference(comp, "Helper", "characters", helperKey);
        reference(comp, "Helper", "visible", showHelperKey);
      }
    },
  };
}
