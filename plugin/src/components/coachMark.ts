// Feedback/Coach mark: Expanded (false / true) × State (default / hover / focus), 6 variants, from
// definitions/components.ts. No component properties.
// Each variant is the beacon's target, size/24 × size/24, no fill, not clipping (its tip lies outside it):
//   • "Beacon": the 24 target, radius/pill, centering the "Dot": size/12 × size/12, radius/pill, in accent/beacon. Hover
//     fills the target with surface/hover; focus keeps the default look and adds Foundry's focus ring outside the target,
//     round; expanded keeps the default look.
//   • "Tip" (Expanded only): an Overlay/Popover instance with Show accent on, absolutely positioned below the beacon
//     (space/8 below its 24, so y 32) with its right edge on the beacon's (x 24 − 320 = −296), so an open coach mark keeps
//     the beacon's 24 × 24 and never moves the layout; constraints right and top. Exposed. In its slot "Content": "Tip
//     text" (Body, text/primary, filling the width, wrapping) and "Got it" (a Controls/Button, primary, sm, filling the
//     width). Real Figma, a probe: content placed in the nested Popover's slot inside the variant reaches every
//     instance; a component property can't point at it ("Cannot set component property references on instance
//     sublayer"), so the words are edited in place on each instance (code has its tip input), and an instance whose slot
//     content is edited keeps it: later changes to the main's words or button don't reach it, the Popover's surface still
//     does. The rebuild finds the tip and its slot's two layers by name and updates them in place.
// The x and y of the tip are positions, which Figma can't bind; everything else is bound to a variable. Nothing follows
// the Density mode (the Got it Button's height does, as every sm Button's).

import { Kit, color, size, space, configureFrame } from "@mcasey10/foundry/plugin/core/helpers";
import {
  ComponentSetSpec, Props, combos, ensureFrame, ensureInstance, ensureText, prune, setProps, variantAxes, variantOf, ensureFocusRing,
} from "@mcasey10/foundry/plugin/core/ensure";
import { warn } from "@mcasey10/foundry/plugin/core/log";
import { describe } from "../docs";
import { POPOVER_WIDTH, slotOf } from "./popover";

const NAME = "Feedback/Coach mark";

/** The beacon's target (size/24's value) and the tip's place below it (space/8 below). */
export const BEACON = 24;
export const TIP_X = BEACON - POPOVER_WIDTH;
export const TIP_Y = BEACON + 8;

/** The tip's default words. The previews and the stories show a real tip. */
export const TIP_TEXT = "Tip text";

/** The sets the coach mark nests. */
export interface CoachMarkDeps {
  popover: ComponentNode;
  button: ComponentSetNode;
}

/** Fills the tip's slot: the words, then Got it filling the width. Returns the two layers, or null without a slot. */
export async function fillTip(kit: Kit, tip: InstanceNode, button: ComponentSetNode, words: string): Promise<[TextNode, InstanceNode] | null> {
  const slot = slotOf(tip);
  if (!slot) return null;
  // The Popover's placeholder text is renamed in place on a first build, so the tip keeps the slot's own layer.
  const placeholder = slot.findChild((n) => n.type === "TEXT" && n.name === "Text") as TextNode | null;
  if (placeholder && !slot.findChild((n) => n.name === "Tip text")) placeholder.name = "Tip text";
  const text = await ensureText(kit, slot, "Tip text", words, "Body", "text/primary", 0);
  if (text.characters !== words) text.characters = words;
  if (text.layoutSizingHorizontal !== "FILL") text.layoutSizingHorizontal = "FILL";
  if (text.textAutoResize !== "HEIGHT") text.textAutoResize = "HEIGHT";
  const got = await ensureInstance(slot, "Got it", variantOf(button, { Kind: "primary", Size: "sm", State: "default" }), 1);
  setProps(got, { Label: "Got it" });
  if (got.layoutSizingHorizontal !== "FILL") got.layoutSizingHorizontal = "FILL";
  prune(slot, [text, got]);
  return [text, got];
}

export function coachMarkSpec(kit: Kit, deps: CoachMarkDeps): ComponentSetSpec {
  return {
    name: NAME,
    description: describe(NAME),
    variants: combos(variantAxes(NAME)),
    // One column: each row as tall as its tip, so no tip covers another variant (Foundry counts an absolutely
    // positioned layer below a variant in its row's height).
    columnProp: "",

    async build(comp: ComponentNode, p: Props) {
      const zero = space(kit, "space/0");
      const pill = space(kit, "radius/pill");
      const expanded = p.Expanded === "true";
      configureFrame(comp, {
        direction: "HORIZONTAL",
        align: "CENTER",
        justify: "CENTER",
        gap: zero,
        padding: zero,
        radius: space(kit, "radius/none"),
        width: size(kit, "size/24"),
        height: size(kit, "size/24"),
      });
      const beacon = ensureFrame(
        comp,
        "Beacon",
        {
          direction: "HORIZONTAL",
          align: "CENTER",
          justify: "CENTER",
          gap: zero,
          padding: zero,
          width: size(kit, "size/24"),
          height: size(kit, "size/24"),
          radius: pill,
          fill: p.State === "hover" ? color(kit, "surface/hover") : undefined,
        },
        0
      );
      const dot = ensureFrame(beacon, "Dot", { gap: zero, padding: zero, width: size(kit, "size/12"), height: size(kit, "size/12"), radius: pill, fill: color(kit, "accent/beacon") }, 0);
      const ring = ensureFocusRing(kit, beacon, p.State === "focus", pill);
      prune(beacon, ring ? [dot, ring] : [dot]);

      const keep: SceneNode[] = [beacon];
      if (expanded) {
        const tip = await ensureInstance(comp, "Tip", deps.popover, 1);
        if (tip.layoutPositioning !== "ABSOLUTE") tip.layoutPositioning = "ABSOLUTE";
        if (tip.x !== TIP_X) tip.x = TIP_X;
        if (tip.y !== TIP_Y) tip.y = TIP_Y;
        if (tip.constraints.horizontal !== "MAX" || tip.constraints.vertical !== "MIN") tip.constraints = { horizontal: "MAX", vertical: "MIN" };
        setProps(tip, { "Show accent": true });
        if (!tip.isExposedInstance) tip.isExposedInstance = true;
        if (!(await fillTip(kit, tip, deps.button, TIP_TEXT))) warn(`${NAME} / ${comp.name}: the tip has no Content slot to fill.`);
        keep.push(tip);
      }
      prune(comp, keep);
    },
  };
}
