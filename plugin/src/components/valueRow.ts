// Data/Value row: Kind (line / plain / change / open) × State (default / hover / focus), 12 variants, from
// definitions/components.ts. Properties: Label, Sub label, Sub value, Action (text); Show sub label, Show sub value, Show
// value, Show label and Strong label (boolean).
// One label with its value: horizontal, drawn size/320 wide (it fills its container: an instance is set to fill), space/16
// between its parts, centered on its height:
//   • "Texts": horizontal, filling the rest, space/16 between its two parts, which start at its top, so the value is level
//     with the label's first line and each second line follows its own:
//       – "Name": vertical, filling the rest: "Label" (Body, text/muted-on-tint), "Strong label" (the same words in Heading,
//         text/primary), then "Sub label" (Body, text/muted-on-tint), each on as many lines as it needs. A Figma boolean can
//         only show a layer, so a row's name takes two: Strong label on, Show label off.
//       – "Value": vertical, at the right, hugging: "Figure", a nested Data/Figure, exposed, so its value and its direction
//         are set on the row's instance (medium in a line, large in a row), then "Sub value" (Body, text/muted-on-tint).
//         Shown by Show value.
//   • "Action" (change only): the word, Body-strong, text/link.
//   • "Chevron" (open only): the chevron glyph, size/16, text/muted-on-tint, turned to point right.
// line has no padding and no line under it; the other kinds are at least size/48 tall, space/8 above and below and
// space/16 at the sides, with a stroke/1 border/subtle line along the bottom, not counted in the layout. In code the last
// row of a list has none; in Figma a designer hides it there. Hover is surface/hover and focus Foundry's ring inside the
// row, on change and open only: line and plain can't be pressed, so their States look the same.
// A value that doesn't fit beside its label goes under it in code; Figma can't draw that, so there the label wraps.
// Nothing follows the Density mode. Every fill, stroke, padding, gap and radius is bound to a variable, as the angular/
// CSS does.

import { Kit, color, size, space, setNum, configureFrame, untruncate } from "@mcasey10/foundry/plugin/core/helpers";
import {
  ComponentSetSpec, Props, combos, ensureFrame, ensureInstance, ensureText, prune, ensureFocusRing, defineProp, variantAxes, variantOf,
} from "@mcasey10/foundry/plugin/core/ensure";
import { componentDef, defaultText } from "../../../definitions/components";
import { describe } from "../docs";
import { ensureGlyph } from "../glyph";
import { referenceAt } from "../layers";

const NAME = "Data/Value row";

/** The kinds that can be pressed: they alone have a hover and a focus look. */
const PRESSED = ["change", "open"];

/** Where each property is referenced, as layer paths (layers.ts): [path, whether it sets the words or shows the layer]. */
const PATHS: Record<string, [readonly string[], "characters" | "visible"][]> = {
  Label: [[["Texts", "Name", "Label"], "characters"], [["Texts", "Name", "Strong label"], "characters"]],
  "Sub label": [[["Texts", "Name", "Sub label"], "characters"]],
  "Sub value": [[["Texts", "Value", "Sub value"], "characters"]],
  Action: [[["Action"], "characters"]],
  "Show sub label": [[["Texts", "Name", "Sub label"], "visible"]],
  "Show sub value": [[["Texts", "Value", "Sub value"], "visible"]],
  "Show value": [[["Texts", "Value"], "visible"]],
  "Show label": [[["Texts", "Name", "Label"], "visible"]],
  "Strong label": [[["Texts", "Name", "Strong label"], "visible"]],
};

/** The set the row nests. */
export interface ValueRowDeps {
  figure: ComponentSetNode;
}

/** Text that fills the width it's given and wraps, on as many lines as it needs. */
function wrap(text: TextNode): void {
  if (text.layoutSizingHorizontal !== "FILL") text.layoutSizingHorizontal = "FILL";
  if (text.textAutoResize !== "HEIGHT") text.textAutoResize = "HEIGHT";
  if (text.textTruncation !== "DISABLED") text.textTruncation = "DISABLED";
  if (text.maxLines !== null) text.maxLines = null;
}

/** Hides a layer whose boolean is off by default, as every such layer is hidden in its main. */
function hide(node: SceneNode): void {
  if (node.visible) node.visible = false;
}

export function valueRowSpec(kit: Kit, deps: ValueRowDeps): ComponentSetSpec {
  return {
    name: NAME,
    description: describe(NAME),
    variants: combos(variantAxes(NAME)),
    columnProp: "State",

    async build(comp: ComponentNode, p: Props) {
      const zero = space(kit, "space/0");
      const none = space(kit, "radius/none");
      const line = p.Kind === "line";
      const pressed = PRESSED.indexOf(p.Kind) >= 0;
      configureFrame(comp, {
        direction: "HORIZONTAL",
        align: "CENTER",
        gap: space(kit, "space/16"),
        padding: line ? zero : { x: space(kit, "space/16"), y: space(kit, "space/8") },
        radius: none,
        width: size(kit, "size/320"),
        fill: pressed && p.State === "hover" ? color(kit, "surface/hover") : undefined,
        ...(line ? {} : { stroke: color(kit, "border/subtle"), strokeSides: { bottom: 1 } }),
      });
      if (!line) {
        setNum(comp, "minHeight", size(kit, "size/48"));
        if (comp.strokesIncludedInLayout) comp.strokesIncludedInLayout = false;
      }

      const texts = ensureFrame(comp, "Texts", {
        direction: "HORIZONTAL", gap: space(kit, "space/16"), padding: zero, radius: none, fillWidth: true,
      }, 0);
      const name = ensureFrame(texts, "Name", { gap: zero, padding: zero, radius: none, fillWidth: true }, 0);
      const label = await ensureText(kit, name, "Label", defaultText(NAME, "Label"), "Body", "text/muted-on-tint", 0);
      const strong = await ensureText(kit, name, "Strong label", defaultText(NAME, "Label"), "Heading", "text/primary", 1);
      const subLabel = await ensureText(kit, name, "Sub label", defaultText(NAME, "Sub label"), "Body", "text/muted-on-tint", 2);
      wrap(label);
      wrap(strong);
      wrap(subLabel);
      hide(strong);
      hide(subLabel);
      prune(name, [label, strong, subLabel]);

      const value = ensureFrame(texts, "Value", { align: "MAX", gap: zero, padding: zero, radius: none }, 1);
      const figure = await ensureInstance(value, "Figure", variantOf(deps.figure, { Direction: "none", Size: line ? "medium" : "large" }), 0);
      if (!figure.isExposedInstance) figure.isExposedInstance = true;
      const subValue = await ensureText(kit, value, "Sub value", defaultText(NAME, "Sub value"), "Body", "text/muted-on-tint", 1);
      untruncate(subValue);
      hide(subValue);
      prune(value, [figure, subValue]);
      prune(texts, [name, value]);

      const parts: SceneNode[] = [texts];
      if (p.Kind === "change") {
        const action = await ensureText(kit, comp, "Action", defaultText(NAME, "Action"), "Body-strong", "text/link", 1);
        untruncate(action);
        parts.push(action);
      }
      if (p.Kind === "open") {
        const chevron = ensureGlyph(kit, comp, "Chevron", "chevron", "text/muted-on-tint", 1);
        if (chevron.rotation !== 90) chevron.rotation = 90;
        parts.push(chevron);
      }
      const ring = ensureFocusRing(kit, comp, pressed && p.State === "focus", none, "inside");
      prune(comp, ring ? [...parts, ring] : parts);
    },

    wire(set: ComponentSetNode, variants: ComponentNode[]) {
      const keys = new Map<string, string>();
      for (const { name } of componentDef(NAME).properties) keys.set(name, defineProp(set, name));
      for (const comp of variants) {
        for (const [name, layers] of Object.entries(PATHS)) {
          if (name === "Action" && comp.variantProperties?.Kind !== "change") continue;
          for (const [path, field] of layers) referenceAt(comp, path, field, keys.get(name)!);
        }
      }
    },
  };
}
