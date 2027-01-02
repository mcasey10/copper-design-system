// Overlay/Dialog: Placement (center / bottom) × Size (sm / md / lg) × Tone (default / warning), 12 variants, from
// definitions/components.ts. Properties: Title (text), Show close and Show secondary button (boolean, both on), Show
// third button (boolean, off), Content (a slot). The six centered variants were the whole set before Placement: each is
// renamed in place (legacyVariantName), so it keeps its ID and every instance stays linked.
// Centered, a panel that asks for the user's attention or a decision: its width bound to size/520, size/560 or size/800 by Size, as
// tall as its content, surface/raised, radius/md, clipping its content to its corners, no stroke and no effect (in code
// the scrim behind it sets it apart; Figma draws the panel only). space/24 inside on every side and space/16 between its
// parts; the footer adds space/8 above itself, so the buttons stand space/24 below the content. No lines. From the top:
//   • "Header": horizontal, filling the width, space/8 between its items, aligned to the top:
//       – "Icon" (warning only): a frame one line tall (space/6 above and below the 16px glyph: 28, the title's line), so
//         the sign sits on the title's first line: the "warning" glyph in status/warning-icon.
//       – "Title": the Title text style, text/primary, filling the rest and wrapping (never shortened), referenced by Title.
//       – "Close": a frame one line tall (space/2 above and below its 24px button), shown by Show close: "Button", the
//         size/24 target, radius/pill, no fill (at rest; hover and focus show in code), centering its "Icon", the
//         "close" glyph (an ×) in text/primary, as the kebab menu's button draws its dots.
//   • "Content": the slot, vertical, filling the width, space/12 between items, its default content a placeholder text
//     (Body, text/primary, filling the slot's width and wrapping, as the Title). The set has one SLOT property, "Content",
//     which every variant's slot references; ensureContent
//     makes the slots once the set exists, as the Lot details table's, and a rebuild restyles them in build().
//   • "Footer": horizontal, centering its items, space/8 apart and space/8 above (none at the sides or below), on the
//     left: "Primary", a Controls/Button (primary, sm), then "Third" (secondary, sm), shown by Show third button (off by
//     default: in code the slot actions, which the application fills or doesn't), then "Secondary" (secondary, sm), shown
//     by Show secondary button. All three exposed, so their Labels ("Apply", "Discard", "Cancel") are set on the dialog;
//     their heights and side paddings follow the Density mode through the Button. Third comes in between Primary and
//     Secondary, which keep their layers (found by name), so instances keep their overrides on them.
//   • "Accent" (warning only): a bar down the left edge, an absolutely positioned layer (it never moves the content) whose
//     left stroke is stroke/accent (4) wide in status/warning-accent, as Notice's warning bar; the dialog's corners cut it.
//     Decorative: the sign and the words say it's a warning.
// At the bottom, for a narrow screen, the same parts at every Size, drawn size/320 wide (in code, the screen's width), only
// the top corners radius/md, no padding or gap of its own:
//   • "Header": space/16 at the left. "Icon" and its sign stand in size/48 (space/16 above and below). The title sits in
//     "Words", at least size/48 tall, space/8 above and below, so a title of one line is centered in it. "Close"'s "Button"
//     is size/48 each way, in the corner.
//   • "Content": space/16 at the sides and below, space/8 above.
//   • "Footer": vertical, space/8 apart, a stroke/1 border/default line on top that takes its width in the layout, space/12
//     above and space/16 at the sides and below; its Buttons lg, filling the width. In the warning tone Secondary always
//     shows: no property hides it.
// Nothing but the centered dialog's Buttons follows the Density mode. Every fill, stroke, padding, gap, radius and width is
// bound to a variable, as the angular/ CSS does.

import { Kit, color, size, space, setNum, bindStroke, bindRadius, configureFrame, pluginKey } from "@mcasey10/foundry/plugin/core/helpers";
import {
  ComponentSetSpec, Props, combos, ensureFrame, ensureInstance, ensureText, prune, defineProp, variantAxes, variantName, variantOf, setProps,
} from "@mcasey10/foundry/plugin/core/ensure";
import { warn } from "@mcasey10/foundry/plugin/core/log";
import { componentDef, defaultText } from "../../../definitions/components";
import { describe } from "../docs";
import { ensureGlyph } from "../glyph";
import { referenceAt } from "../layers";

const NAME = "Overlay/Dialog";
const SLOT = "Content";

/** Each Size's width token, centered. The same widths as angular/src/dialog/dialog.css. */
export const DIALOG_WIDTHS: Record<string, string> = { sm: "size/520", md: "size/560", lg: "size/800" };
/** At the bottom every Size is as wide as a narrow screen. */
const BOTTOM_WIDTH = "size/320";

/** The Buttons' default words, set on the exposed instances. The same defaults as angular/src/dialog/dialog.ts. */
export const DIALOG_LABELS = { primary: "Apply", third: "Discard", secondary: "Cancel" } as const;

/** Where each text property and boolean is referenced in a variant, as layer paths (layers.ts). */
const dialogPaths = (p: Props): Record<string, readonly string[]> => ({
  Title: p.Placement === "bottom" ? ["Header", "Words", "Title"] : ["Header", "Title"],
  "Show close": ["Header", "Close"],
  ...(p.Placement === "bottom" && p.Tone === "warning" ? {} : { "Show secondary button": ["Footer", "Secondary"] }),
  "Show third button": ["Footer", "Third"],
});

/** The sets the dialog nests. */
export interface DialogDeps {
  button: ComponentSetNode;
}

/** A slot's own references: Figma's typings don't list slotContentId yet. */
type SlotRefs = { componentPropertyReferences: { slotContentId?: string } | null };

/** A variant's "Content" slot, if it has one. */
const slotOf = (comp: ComponentNode) => comp.findChild((n) => n.name === SLOT) as FrameNode | null;

/** The warning bar: absolutely positioned on the dialog's left edge, full height, its left stroke stroke/accent wide. */
function ensureAccent(kit: Kit, comp: ComponentNode): FrameNode {
  let bar = comp.findChild((n) => n.name === "Accent" && n.type === "FRAME") as FrameNode | null;
  if (!bar) {
    bar = figma.createFrame();
    bar.name = "Accent";
    comp.appendChild(bar);
  }
  if (bar.getPluginData(pluginKey()) !== "generated") bar.setPluginData(pluginKey(), "generated");
  if (bar.layoutPositioning !== "ABSOLUTE") bar.layoutPositioning = "ABSOLUTE";
  if (!Array.isArray(bar.fills) || bar.fills.length) bar.fills = [];
  // The stroke scale binds the 4px left side to stroke/accent (by value).
  bindStroke(bar, color(kit, "status/warning-accent"), { left: 4 });
  bindRadius(bar, space(kit, "radius/none"));
  fitAccent(comp, bar);
  if (bar.constraints.horizontal !== "MIN" || bar.constraints.vertical !== "STRETCH") bar.constraints = { horizontal: "MIN", vertical: "STRETCH" };
  if (comp.children.indexOf(bar) !== comp.children.length - 1) comp.appendChild(bar);
  return bar;
}

/** The bar at the dialog's left edge, as tall as the dialog. */
function fitAccent(comp: ComponentNode, bar: FrameNode): void {
  if (bar.width !== 4 || bar.height !== comp.height) bar.resize(4, comp.height);
  if (bar.x !== 0) bar.x = 0;
  if (bar.y !== 0) bar.y = 0;
}

/**
 * Styles a variant's slot in place, puts it at index 1 (under the header) and gives it its placeholder. The placeholder
 * fills the slot's width and grows in height, as the Title does, so longer words wrap inside the panel instead of running
 * past it; a rebuild sets that on a placeholder made before.
 */
async function styleSlot(kit: Kit, comp: ComponentNode, slot: FrameNode): Promise<FrameNode> {
  const bottom = comp.name.includes("Placement=bottom");
  configureFrame(slot, {
    gap: space(kit, "space/12"),
    padding: bottom ? { x: space(kit, "space/16"), y: space(kit, "space/8") } : space(kit, "space/0"),
    radius: space(kit, "radius/none"),
    fillWidth: true,
  });
  if (bottom) setNum(slot, "paddingBottom", space(kit, "space/16"));
  if (slot.children.length === 0) await ensureText(kit, slot, "Text", "Dialog content", "Body", "text/primary", 0);
  const text = slot.findChild((n) => n.type === "TEXT" && n.name === "Text") as TextNode | null;
  if (text && text.layoutSizingHorizontal !== "FILL") text.layoutSizingHorizontal = "FILL";
  if (text && text.textAutoResize !== "HEIGHT") text.textAutoResize = "HEIGHT";
  if (comp.children.indexOf(slot) !== 1) comp.insertChild(1, slot);
  return slot;
}

/**
 * Makes the slot of every variant that has none, keeping the set's one "Content" property, styles it, refits the
 * warning bars to their grown dialogs; returns how many slots it made, so the caller lays the variants out again.
 * Run once the set exists (its variants are then in the set, so createSlot() adds its property to the set).
 */
export async function ensureContent(kit: Kit, set: ComponentSetNode): Promise<number> {
  const slotKey = () =>
    Object.entries(set.componentPropertyDefinitions).find(([k, d]) => d.type === "SLOT" && k.split("#")[0] === SLOT)?.[0];
  let made = 0;
  for (const comp of set.children as ComponentNode[]) {
    if (slotOf(comp)) continue;
    try {
      const key = slotKey();
      const slot = comp.createSlot();
      if (slot.parent !== comp) comp.appendChild(slot);
      const own = (slot as unknown as SlotRefs).componentPropertyReferences?.slotContentId;
      if (key && own && own !== key) {
        (slot as unknown as SlotRefs).componentPropertyReferences = { slotContentId: key };
        set.deleteComponentProperty(own);
      }
      slot.name = SLOT;
      await styleSlot(kit, comp, slot as unknown as FrameNode);
      made++;
    } catch (e) {
      warn(`${NAME} / ${comp.name}: the Content slot couldn't be made (${(e as Error).message}).`);
    }
  }
  for (const comp of set.children as ComponentNode[]) {
    const bar = comp.findChild((n) => n.name === "Accent" && n.type === "FRAME") as FrameNode | null;
    if (bar) fitAccent(comp, bar);
  }
  // The set was laid out before its slots existed: the caller lays its variants out again when this made any.
  return made;
}

export function dialogSpec(kit: Kit, deps: DialogDeps): ComponentSetSpec {
  return {
    name: NAME,
    description: describe(NAME),
    variants: combos(variantAxes(NAME)),
    legacyVariantName: ({ Placement, ...rest }: Props) => (Placement === "center" ? variantName(rest) : undefined),
    columnProp: "Tone",

    async build(comp: ComponentNode, p: Props) {
      const zero = space(kit, "space/0");
      const none = space(kit, "radius/none");
      const warning = p.Tone === "warning";
      const bottom = p.Placement === "bottom";
      const buttonSize = bottom ? "lg" : "sm";
      configureFrame(comp, {
        gap: bottom ? zero : space(kit, "space/16"),
        padding: bottom ? zero : space(kit, "space/24"),
        radius: space(kit, "radius/md"),
        width: size(kit, bottom ? BOTTOM_WIDTH : DIALOG_WIDTHS[p.Size]),
        fill: color(kit, "surface/raised"),
        clip: true,
      });
      if (bottom) for (const corner of ["bottomLeftRadius", "bottomRightRadius"] as const) setNum(comp, corner, none);
      if (comp.effects.length) comp.effects = [];

      // The header: the warning sign (warning only), the title, the close button.
      const header = ensureFrame(comp, "Header", { direction: "HORIZONTAL", align: "MIN", gap: space(kit, "space/8"), padding: zero, radius: none, fillWidth: true }, 0);
      if (bottom) setNum(header, "paddingLeft", space(kit, "space/16"));
      const parts: SceneNode[] = [];
      if (warning) {
        const icon = ensureFrame(header, "Icon", { direction: "HORIZONTAL", align: "CENTER", gap: zero, padding: { x: zero, y: space(kit, bottom ? "space/16" : "space/6") }, radius: none }, 0);
        const glyph = ensureGlyph(kit, icon, "Glyph", "warning", "status/warning-icon", 0);
        prune(icon, [glyph]);
        parts.push(icon);
      }
      const words = bottom ? ensureFrame(header, "Words", { justify: "CENTER", gap: zero, padding: { x: zero, y: space(kit, "space/8") }, radius: none, fillWidth: true }, parts.length) : null;
      if (words) setNum(words, "minHeight", size(kit, "size/48"));
      const title = await ensureText(kit, words ?? header, "Title", defaultText(NAME, "Title"), "Title", "text/primary", words ? 0 : parts.length);
      if (title.layoutSizingHorizontal !== "FILL") title.layoutSizingHorizontal = "FILL";
      if (title.textAutoResize !== "HEIGHT") title.textAutoResize = "HEIGHT";
      if (words) prune(words, [title]);
      parts.push(words ?? title);
      const close = ensureFrame(header, "Close", { direction: "HORIZONTAL", align: "CENTER", gap: zero, padding: { x: zero, y: bottom ? zero : space(kit, "space/2") }, radius: none }, parts.length);
      const button = ensureFrame(
        close,
        "Button",
        {
          direction: "HORIZONTAL",
          align: "CENTER",
          justify: "CENTER",
          gap: zero,
          padding: zero,
          width: size(kit, bottom ? "size/48" : "size/24"),
          height: size(kit, bottom ? "size/48" : "size/24"),
          radius: space(kit, "radius/pill"),
        },
        0
      );
      const mark = ensureGlyph(kit, button, "Icon", "close", "text/primary", 0);
      prune(button, [mark]);
      prune(close, [button]);
      parts.push(close);
      prune(header, parts);

      // The footer: the main action, then the third (shown by Show third button), then the secondary one: centered, on the
      // left, space/8 below the content's space/16; at the bottom, one above the other under a line.
      const footer = ensureFrame(
        comp,
        "Footer",
        bottom
          ? { gap: space(kit, "space/8"), padding: space(kit, "space/16"), radius: none, fillWidth: true, stroke: color(kit, "border/default"), strokeSides: { top: 1 } }
          : { direction: "HORIZONTAL", align: "CENTER", gap: space(kit, "space/8"), padding: zero, radius: none, fillWidth: true },
        2
      );
      setNum(footer, "paddingTop", space(kit, bottom ? "space/12" : "space/8"));
      if (bottom && !footer.strokesIncludedInLayout) footer.strokesIncludedInLayout = true;
      const primary = await ensureInstance(footer, "Primary", variantOf(deps.button, { Kind: "primary", Size: buttonSize, State: "default" }), 0);
      setProps(primary, { Label: DIALOG_LABELS.primary });
      if (!primary.isExposedInstance) primary.isExposedInstance = true;
      const third = await ensureInstance(footer, "Third", variantOf(deps.button, { Kind: "secondary", Size: buttonSize, State: "default" }), 1);
      setProps(third, { Label: DIALOG_LABELS.third });
      if (!third.isExposedInstance) third.isExposedInstance = true;
      // Hidden in the main: Show third button is off by default, as every layer shown by a boolean that's off.
      if (third.visible) third.visible = false;
      const secondary = await ensureInstance(footer, "Secondary", variantOf(deps.button, { Kind: "secondary", Size: buttonSize, State: "default" }), 2);
      setProps(secondary, { Label: DIALOG_LABELS.secondary });
      if (!secondary.isExposedInstance) secondary.isExposedInstance = true;
      if (bottom) for (const each of [primary, third, secondary]) if (each.layoutSizingHorizontal !== "FILL") each.layoutSizingHorizontal = "FILL";
      prune(footer, [primary, third, secondary]);

      // The slot is made by ensureContent; a rebuild restyles it here.
      const slot = slotOf(comp);
      const keep: SceneNode[] = slot ? [header, await styleSlot(kit, comp, slot), footer] : [header, footer];
      if (warning) keep.push(ensureAccent(kit, comp));
      prune(comp, keep);
    },

    wire(set: ComponentSetNode, variants: ComponentNode[]) {
      // Title, Show close, Show secondary button and Show third button, in the definition's order: Content is the slot,
      // which ensureContent makes (a slot's property comes with it).
      const keys = new Map<string, string>();
      for (const { name, type } of componentDef(NAME).properties) if (type !== "SLOT") keys.set(name, defineProp(set, name));
      for (const comp of variants) {
        for (const [name, path] of Object.entries(dialogPaths((comp.variantProperties ?? {}) as Props))) {
          referenceAt(comp, path, name.startsWith("Show ") ? "visible" : "characters", keys.get(name)!);
        }
      }
    },
  };
}
