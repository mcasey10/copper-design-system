// Data/Expandable detail: Expanded (false / true) × State (default / hover / focus), 6 variants, from
// definitions/components.ts. Property: Label (text).
// Each variant is the trigger, exactly the Summary banner's as it was: a line size/16 tall, hugging its width, no fill,
// not clipping (its detail lies outside it): the "Label" (Label, "Details") and the "Chevron" (the chevron glyph),
// space/4 apart, both text/muted-on-tint, text/primary in the hover variants. Focus adds Foundry's focus ring inside the
// trigger (a tightly packed line, as the Details row's and the banner's). Expanded turns the chevron 180° and adds:
//   • "Panel": an Overlay/Popover instance, Show accent off, absolutely positioned space/8 below the line (y 24) with its
//     left edge on the trigger's (x 0), so an open detail keeps the 16-tall line and never moves the layout; constraints
//     left and top. Exposed. In its slot "Content", "Detail text" (Body, text/primary, filling the width, wrapping), the
//     Popover's placeholder renamed in place on a first build, edited in place on an instance (Figma can't point a
//     property at slot content, as the coach mark's probe showed).
// The x and y of the panel are positions, which Figma can't bind; everything else is bound to a variable. Nothing follows
// the Density mode.

import { Kit, size, space, configureFrame } from "@mcasey10/foundry/plugin/core/helpers";
import {
  ComponentSetSpec, Props, combos, ensureInstance, ensureText, prune, setProps, variantAxes, ensureFocusRing, defineProp,
} from "@mcasey10/foundry/plugin/core/ensure";
import { referenceAt } from "../layers";
import { warn } from "@mcasey10/foundry/plugin/core/log";
import { defaultText } from "../../../definitions/components";
import { describe } from "../docs";
import { ensureGlyph } from "../glyph";
import { slotOf } from "./popover";

const NAME = "Data/Expandable detail";

/** The trigger's line (size/16's value) and the panel's place below it (space/8 below). */
export const LINE = 16;
export const PANEL_X = 0;
export const PANEL_Y = LINE + 8;

/** The detail's default words. The previews show the automated sale's breakdown. */
export const DETAIL_TEXT = "Detail text";

/** The sets the expandable detail nests. */
export interface ExpandableDetailDeps {
  popover: ComponentNode;
}

/** The trigger's color by State; focus uses default. The same tokens as angular/src/expandable-detail/expandable-detail.css. */
export const TRIGGER_INK: Record<string, string> = { default: "text/muted-on-tint", hover: "text/primary", focus: "text/muted-on-tint" };

/** Fills the panel's slot with one text layer, `words`. Returns it, or null without a slot. */
export async function fillPanel(kit: Kit, panel: InstanceNode, words: string): Promise<TextNode | null> {
  const slot = slotOf(panel);
  if (!slot) return null;
  // The Popover's placeholder text is renamed in place on a first build, so the panel keeps the slot's own layer.
  const placeholder = slot.findChild((n) => n.type === "TEXT" && n.name === "Text") as TextNode | null;
  if (placeholder && !slot.findChild((n) => n.name === "Detail text")) placeholder.name = "Detail text";
  const text = await ensureText(kit, slot, "Detail text", words, "Body", "text/primary", 0);
  if (text.characters !== words) text.characters = words;
  if (text.layoutSizingHorizontal !== "FILL") text.layoutSizingHorizontal = "FILL";
  if (text.textAutoResize !== "HEIGHT") text.textAutoResize = "HEIGHT";
  prune(slot, [text]);
  return text;
}

export function expandableDetailSpec(kit: Kit, deps: ExpandableDetailDeps): ComponentSetSpec {
  return {
    name: NAME,
    description: describe(NAME),
    variants: combos(variantAxes(NAME)),
    // One column: each row as tall as its panel, so no panel covers another variant.
    columnProp: "",

    async build(comp: ComponentNode, p: Props) {
      const none = space(kit, "radius/none");
      const expanded = p.Expanded === "true";
      const ink = TRIGGER_INK[p.State];
      configureFrame(comp, {
        direction: "HORIZONTAL",
        align: "CENTER",
        gap: space(kit, "space/4"),
        padding: space(kit, "space/0"),
        radius: none,
        height: size(kit, "size/16"),
      });
      const label = await ensureText(kit, comp, "Label", defaultText(NAME, "Label"), "Label", ink, 0);
      const chevron = ensureGlyph(kit, comp, "Chevron", "chevron", ink, 1);
      const turn = expanded ? 180 : 0;
      if (chevron.rotation !== turn) chevron.rotation = turn;
      const keep: SceneNode[] = [label, chevron];
      if (expanded) {
        const panel = await ensureInstance(comp, "Panel", deps.popover, 2);
        setProps(panel, { "Show accent": false });
        if (panel.layoutPositioning !== "ABSOLUTE") panel.layoutPositioning = "ABSOLUTE";
        if (panel.x !== PANEL_X) panel.x = PANEL_X;
        if (panel.y !== PANEL_Y) panel.y = PANEL_Y;
        if (panel.constraints.horizontal !== "MIN" || panel.constraints.vertical !== "MIN") panel.constraints = { horizontal: "MIN", vertical: "MIN" };
        if (!panel.isExposedInstance) panel.isExposedInstance = true;
        if (!(await fillPanel(kit, panel, DETAIL_TEXT))) warn(`${NAME} / ${comp.name}: the panel has no Content slot to fill.`);
        keep.push(panel);
      }
      const ring = ensureFocusRing(kit, comp, p.State === "focus", none, "inside");
      if (ring) keep.push(ring);
      prune(comp, keep);
    },

    wire(set: ComponentSetNode, variants: ComponentNode[]) {
      const labelKey = defineProp(set, "Label");
      for (const comp of variants) referenceAt(comp, ["Label"], "characters", labelKey);
    },
  };
}
