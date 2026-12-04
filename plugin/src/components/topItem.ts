// Navigation/Top item: Current (false / true) × Expanded (false / true) × State (default / hover / focus), 12 variants,
// from definitions/components.ts. Properties: Label (text) and Show chevron (boolean).
// One item of the App header's top row: a vertical frame size/40 tall, space/16 at its sides, no gap, no fill, not
// clipping (its menu lies outside it), holding "Content" (horizontal, centered, space/4 between, filling the height left
// over: its "Label", Body, or Body-strong when current, text/primary, referenced by Label; then its "Chevron", the chevron
// glyph in text/primary, shown by Show chevron, turned 180° when expanded) over "Line" (filling the width, stroke/2 tall,
// text/primary when current, expanded or hovered, no fill otherwise), so the line sits under the words and the chevron.
// Focus adds Foundry's focus ring inside the item (a packed row). Expanded adds the "Menu", an Overlay/Popover instance,
// Show accent off, its width bound to size/200, absolutely positioned below the item with left edges aligned (x 0, y 48:
// space/8 below its 40), constraints left and top, exposed; in its slot, the placeholder removed, "Items", a vertical
// frame filling the width, no gap, holding "Item 1" to "Item 4": each fills the width, size/32 tall, space/8 at its
// sides, radius/sm, with a "Label" (Body, text/primary; words from definitions/words.ts's MENU_LINKS). Open + hover: Item
// 2's label is underlined (Body-link: the pointer on it, marked as every navigation item is); open + focus: Item 1 takes
// the focus ring inside it, and the item none. Nothing follows the Density mode. Every fill, stroke, padding, gap and
// radius is bound to a variable; the menu's x and y are positions, which Figma can't bind.

import { Kit, color, size, space, configureFrame } from "@mcasey10/foundry/plugin/core/helpers";
import {
  ComponentSetSpec, Props, combos, ensureFrame, ensureInstance, ensureText, prune, setProps, variantAxes, ensureFocusRing, defineProp,
} from "@mcasey10/foundry/plugin/core/ensure";
import { warn } from "@mcasey10/foundry/plugin/core/log";
import { componentDef, defaultText } from "../../../definitions/components";
import { MENU_LINKS } from "../../../definitions/words";
import { describe } from "../docs";
import { ensureGlyph } from "../glyph";
import { referenceAt } from "../layers";
import { slotOf } from "./popover";

const NAME = "Navigation/Top item";

/** The item's height (size/40's value), the menu's width (size/200's) and its place below the item. */
export const TOP_ITEM_HEIGHT = 40;
export const NAV_MENU_WIDTH = 200;
export const NAV_MENU_X = 0;
export const NAV_MENU_Y = TOP_ITEM_HEIGHT + 8;

/** Where each property is referenced, as layer paths (layers.ts). */
export const TOP_ITEM_PATHS = {
  Label: [["Content", "Label"]],
  "Show chevron": [["Content", "Chevron"]],
} as const;

/** The sets the top item nests. */
export interface TopItemDeps {
  popover: ComponentNode;
}

/** Whether the item's line shows: current, open, or under the pointer. */
export const topItemLine = (p: Props) => p.Current === "true" || p.Expanded === "true" || p.State === "hover";

/** Binds the menu's width to size/200, only where it isn't (never resize() first, which unbinds it). */
export function bindNavMenuWidth(kit: Kit, menu: InstanceNode): void {
  const v = size(kit, "size/200");
  if (menu.boundVariables?.width?.id !== v.id) menu.setBoundVariable("width", v);
}

/**
 * Fills the menu's slot: the links, Item 2's label underlined when `hovered`, Item 1 with the focus ring when `focused`,
 * each with its words. Returns the items, or null without a slot.
 */
export async function fillNavMenu(kit: Kit, menu: InstanceNode, words: readonly string[], hovered = false, focused = false): Promise<FrameNode[] | null> {
  const slot = slotOf(menu);
  if (!slot) return null;
  const zero = space(kit, "space/0");
  const items = ensureFrame(slot, "Items", { gap: zero, padding: zero, radius: space(kit, "radius/none"), fillWidth: true }, 0);
  const made: FrameNode[] = [];
  for (const [i, chars] of words.entries()) {
    const item = ensureFrame(
      items,
      `Item ${i + 1}`,
      { direction: "HORIZONTAL", align: "CENTER", gap: zero, padding: { x: space(kit, "space/8"), y: zero }, height: size(kit, "size/32"), radius: space(kit, "radius/sm"), fillWidth: true },
      i
    );
    const label = await ensureText(kit, item, "Label", chars, hovered && i === 1 ? "Body-link" : "Body", "text/primary", 0);
    if (label.characters !== chars) label.characters = chars;
    const ring = ensureFocusRing(kit, item, focused && i === 0, space(kit, "radius/sm"), "inside");
    prune(item, ring ? [label, ring] : [label]);
    made.push(item);
  }
  prune(items, made);
  // The Popover's placeholder text goes: the slot holds the items alone.
  prune(slot, [items]);
  return made;
}

export function topItemSpec(kit: Kit, deps: TopItemDeps): ComponentSetSpec {
  return {
    name: NAME,
    description: describe(NAME),
    variants: combos(variantAxes(NAME)),
    // One column: each row as tall as its menu, so no menu covers another variant.
    columnProp: "",

    async build(comp: ComponentNode, p: Props) {
      const zero = space(kit, "space/0");
      const none = space(kit, "radius/none");
      const expanded = p.Expanded === "true";
      configureFrame(comp, { gap: zero, padding: { x: space(kit, "space/16"), y: zero }, radius: none, height: size(kit, "size/40") });
      const content = ensureFrame(comp, "Content", { direction: "HORIZONTAL", align: "CENTER", gap: space(kit, "space/4"), padding: zero, radius: none }, 0);
      if (content.layoutGrow !== 1) content.layoutGrow = 1;
      const label = await ensureText(kit, content, "Label", defaultText(NAME, "Label"), p.Current === "true" ? "Body-strong" : "Body", "text/primary", 0);
      const chevron = ensureGlyph(kit, content, "Chevron", "chevron", "text/primary", 1);
      const turn = expanded ? 180 : 0;
      if (chevron.rotation !== turn) chevron.rotation = turn;
      prune(content, [label, chevron]);
      const line = ensureFrame(
        comp,
        "Line",
        { gap: zero, padding: zero, radius: none, height: size(kit, "stroke/2"), fillWidth: true, fill: topItemLine(p) ? color(kit, "text/primary") : undefined },
        1
      );
      const ring = ensureFocusRing(kit, comp, p.State === "focus" && !expanded, none, "inside");
      const keep: SceneNode[] = ring ? [content, line, ring] : [content, line];
      if (expanded) {
        const menu = await ensureInstance(comp, "Menu", deps.popover, keep.length);
        setProps(menu, { "Show accent": false });
        bindNavMenuWidth(kit, menu);
        if (menu.layoutPositioning !== "ABSOLUTE") menu.layoutPositioning = "ABSOLUTE";
        if (menu.x !== NAV_MENU_X) menu.x = NAV_MENU_X;
        if (menu.y !== NAV_MENU_Y) menu.y = NAV_MENU_Y;
        if (menu.constraints.horizontal !== "MIN" || menu.constraints.vertical !== "MIN") menu.constraints = { horizontal: "MIN", vertical: "MIN" };
        if (!menu.isExposedInstance) menu.isExposedInstance = true;
        if (!(await fillNavMenu(kit, menu, MENU_LINKS, p.State === "hover", p.State === "focus"))) warn(`${NAME} / ${comp.name}: the menu has no Content slot to fill.`);
        keep.push(menu);
      }
      if (comp.clipsContent) comp.clipsContent = false;
      prune(comp, keep);
    },

    wire(set: ComponentSetNode, variants: ComponentNode[]) {
      // In the definitions' order, so Figma's properties panel lists them as the definitions do.
      const keys = new Map<string, string>();
      for (const { name } of componentDef(NAME).properties) keys.set(name, defineProp(set, name));
      for (const comp of variants) {
        for (const [name, paths] of Object.entries(TOP_ITEM_PATHS)) {
          for (const path of paths) referenceAt(comp, path, name.startsWith("Show ") ? "visible" : "characters", keys.get(name)!);
        }
      }
    },
  };
}
