// Navigation/Bottom navigation: Current (first to fifth), 5 variants, from definitions/components.ts. Properties: Show
// item 4, Show item 5 (booleans).
// The product's main places at the bottom of a narrow screen: horizontal, drawn size/320 wide (it fills its container: an
// instance is set to fill), at least size/64 tall, surface/raised, a stroke/1 border/default line along its top that takes
// its width in the layout, as the CSS border does. It holds "Item 1" to "Item 5", each an equal part, as tall as the bar;
// Item 4 and Item 5 are shown by their booleans. An item holds "Bar" (stroke/accent tall, across the item: accent/default
// when current, no fill otherwise), then "Content" (filling the height left, centered, space/4 above and below and
// between): "Icon" (size/24, the place's) over "Words" (Label, Label-strong when current, centered, on
// as many lines as they need). Icon and words are accent/default when current, text/muted-on-tint otherwise, so current is
// never told by color alone. The items are layers: their words are edited in place, and their hover and focus looks are
// code's. Nothing follows the Density mode. Every fill, stroke, padding, gap and radius is bound to a variable.

import { Kit, color, size, space, setNum, configureFrame } from "@mcasey10/foundry/plugin/core/helpers";
import { ComponentSetSpec, Props, combos, ensureFrame, ensureText, prune, defineProp, variantAxes } from "@mcasey10/foundry/plugin/core/ensure";
import { componentDef } from "../../../definitions/components";
import { NAV_PLACES } from "../../../definitions/words";
import { describe } from "../docs";
import { ensureHeaderIcon } from "../glyph";
import { referenceAt } from "../layers";
import { wrap } from "./disclosure";

const NAME = "Navigation/Bottom navigation";
const ORDER = ["first", "second", "third", "fourth", "fifth"];

export function bottomNavigationSpec(kit: Kit): ComponentSetSpec {
  return {
    name: NAME,
    description: describe(NAME),
    variants: combos(variantAxes(NAME)),
    columnProp: "Current",

    async build(comp: ComponentNode, p: Props) {
      const zero = space(kit, "space/0");
      const none = space(kit, "radius/none");
      configureFrame(comp, {
        direction: "HORIZONTAL", gap: zero, padding: zero, radius: none, width: size(kit, "size/320"),
        fill: color(kit, "surface/raised"), stroke: color(kit, "border/default"), strokeSides: { top: 1 },
      });
      if (!comp.strokesIncludedInLayout) comp.strokesIncludedInLayout = true;
      setNum(comp, "minHeight", size(kit, "size/64"));
      const items: FrameNode[] = [];
      for (const [i, place] of NAV_PLACES.entries()) {
        const current = ORDER.indexOf(p.Current) === i;
        const ink = current ? "accent/default" : "text/muted-on-tint";
        const item = ensureFrame(comp, `Item ${i + 1}`, { gap: zero, padding: zero, radius: none, fillWidth: true }, i);
        if (item.layoutSizingVertical !== "FILL") item.layoutSizingVertical = "FILL";
        const bar = ensureFrame(item, "Bar", { gap: zero, padding: zero, radius: none, height: size(kit, "stroke/accent"), fillWidth: true, fill: current ? color(kit, "accent/default") : undefined }, 0);
        const content = ensureFrame(item, "Content", {
          align: "CENTER", justify: "CENTER", gap: space(kit, "space/4"), padding: { x: zero, y: space(kit, "space/4") }, radius: none, fillWidth: true,
        }, 1);
        if (content.layoutGrow !== 1) content.layoutGrow = 1;
        const icon = ensureHeaderIcon(kit, content, "Icon", place.icon, ink, 0);
        const words = await ensureText(kit, content, "Words", place.label, current ? "Label-strong" : "Label", ink, 1);
        wrap(words);
        if (words.textAlignHorizontal !== "CENTER") words.textAlignHorizontal = "CENTER";
        prune(content, [icon, words]);
        prune(item, [bar, content]);
        items.push(item);
      }
      prune(comp, items);
    },

    wire(set: ComponentSetNode, variants: ComponentNode[]) {
      for (const { name } of componentDef(NAME).properties) {
        const key = defineProp(set, name);
        for (const comp of variants) referenceAt(comp, [name.replace("Show item", "Item")], "visible", key);
      }
    },
  };
}
