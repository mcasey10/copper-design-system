// Controls/Kebab menu: Expanded (false / true) × State (default / hover / focus), 6 variants, from
// definitions/components.ts. No component properties.
// Each variant is the button's target, size/24 × size/24, no fill, not clipping (its menu lies outside it):
//   • "Button": the 24 target, radius/pill, centering its "Icon" (the kebab glyph, three dots, in text/primary). Hover and
//     expanded fill the target with surface/hover (it stays tinted while its menu is open); focus, closed, keeps the
//     default look and adds Foundry's focus ring outside the target, round.
//   • "Menu" (Expanded only): an Overlay/Popover instance, Show accent off, its width bound to size/160 (the Popover's own
//     is size/320), absolutely positioned below the button (space/8 below its 24, so y 32) with its right edge on the
//     button's (x 24 − 160 = −136), so an open menu keeps the 24 × 24 and never moves the layout; constraints right and
//     top. Exposed. In its slot "Content", the placeholder removed: "Items", a vertical frame filling the width, no gap,
//     holding "Item 1" and "Item 2": each fills the width, size/32 tall, space/8 at its sides, radius/sm, with a "Label"
//     (Body, text/primary, "Item 1" / "Item 2"). Open + hover: Item 2 takes surface/hover (the pointer on it); open +
//     focus: Item 1 takes Foundry's focus ring inside it (a menu opened by the keyboard focuses its first item), and the
//     button no ring. Real Figma, a probe: the width bound on the nested instance in the main reaches every instance and
//     follows the token (resize() would unbind it, so the width is only ever bound); an instance can't resize its menu;
//     items' words edited on an instance are kept, and that instance's items no longer follow the main's.
// The x and y of the menu are positions, which Figma can't bind; everything else is bound to a variable. Nothing follows
// the Density mode.

import { Kit, color, size, space, configureFrame } from "@mcasey10/foundry/plugin/core/helpers";
import {
  ComponentSetSpec, Props, combos, ensureFrame, ensureInstance, ensureText, prune, setProps, variantAxes, ensureFocusRing,
} from "@mcasey10/foundry/plugin/core/ensure";
import { warn } from "@mcasey10/foundry/plugin/core/log";
import { describe } from "../docs";
import { ensureGlyph } from "../glyph";
import { slotOf } from "./popover";

const NAME = "Controls/Kebab menu";

/** The button's target (size/24's value), the menu's width (size/160's) and its place below the button. */
export const KEBAB = 24;
export const MENU_WIDTH = 160;
export const MENU_X = KEBAB - MENU_WIDTH;
export const MENU_Y = KEBAB + 8;

/** The menu's default items. The previews and the stories show a scenario's Duplicate and Delete. */
export const MENU_ITEMS: readonly string[] = ["Item 1", "Item 2"];

/** The sets the kebab menu nests. */
export interface KebabMenuDeps {
  popover: ComponentNode;
}

/** Binds the menu's width to size/160, only where it isn't (a probe: never resize() first, which unbinds it). */
export function bindMenuWidth(kit: Kit, menu: InstanceNode): void {
  const v = size(kit, "size/160");
  if (menu.boundVariables?.width?.id !== v.id) menu.setBoundVariable("width", v);
}

/**
 * Fills the menu's slot: the items, Item 2 tinted when `hovered`, Item 1 with the focus ring when `focused`, each with
 * its words. Returns the items, or null without a slot.
 */
export async function fillMenu(kit: Kit, menu: InstanceNode, words: readonly string[], hovered = false, focused = false): Promise<FrameNode[] | null> {
  const slot = slotOf(menu);
  if (!slot) return null;
  const zero = space(kit, "space/0");
  const items = ensureFrame(slot, "Items", { gap: zero, padding: zero, radius: space(kit, "radius/none"), fillWidth: true }, 0);
  const made: FrameNode[] = [];
  for (const [i, chars] of words.entries()) {
    const item = ensureFrame(
      items,
      `Item ${i + 1}`,
      {
        direction: "HORIZONTAL",
        align: "CENTER",
        gap: zero,
        padding: { x: space(kit, "space/8"), y: zero },
        height: size(kit, "size/32"),
        radius: space(kit, "radius/sm"),
        fillWidth: true,
        fill: hovered && i === 1 ? color(kit, "surface/hover") : undefined,
      },
      i
    );
    const label = await ensureText(kit, item, "Label", chars, "Body", "text/primary", 0);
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

export function kebabMenuSpec(kit: Kit, deps: KebabMenuDeps): ComponentSetSpec {
  return {
    name: NAME,
    description: describe(NAME),
    variants: combos(variantAxes(NAME)),
    // One column: each row as tall as its menu, so no menu covers another variant.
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
      const button = ensureFrame(
        comp,
        "Button",
        {
          direction: "HORIZONTAL",
          align: "CENTER",
          justify: "CENTER",
          gap: zero,
          padding: zero,
          width: size(kit, "size/24"),
          height: size(kit, "size/24"),
          radius: pill,
          fill: p.State === "hover" || expanded ? color(kit, "surface/hover") : undefined,
        },
        0
      );
      const icon = ensureGlyph(kit, button, "Icon", "kebab", "text/primary", 0);
      const ring = ensureFocusRing(kit, button, p.State === "focus" && !expanded, pill);
      prune(button, ring ? [icon, ring] : [icon]);

      const keep: SceneNode[] = [button];
      if (expanded) {
        const menu = await ensureInstance(comp, "Menu", deps.popover, 1);
        setProps(menu, { "Show accent": false });
        bindMenuWidth(kit, menu);
        if (menu.layoutPositioning !== "ABSOLUTE") menu.layoutPositioning = "ABSOLUTE";
        if (menu.x !== MENU_X) menu.x = MENU_X;
        if (menu.y !== MENU_Y) menu.y = MENU_Y;
        if (menu.constraints.horizontal !== "MAX" || menu.constraints.vertical !== "MIN") menu.constraints = { horizontal: "MAX", vertical: "MIN" };
        if (!menu.isExposedInstance) menu.isExposedInstance = true;
        if (!(await fillMenu(kit, menu, MENU_ITEMS, p.State === "hover", p.State === "focus"))) warn(`${NAME} / ${comp.name}: the menu has no Content slot to fill.`);
        keep.push(menu);
      }
      prune(comp, keep);
    },
  };
}
