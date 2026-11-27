// Data/Details row: Expanded (false / true) × State (default / hover / focus / disabled), 8 variants, from
// definitions/components.ts. Properties: Details text (text), Show details text and Show badge (boolean), and Lot
// details (a slot).
// The line under a Fund row, 1375 wide (a Fund row's width) on surface/raised:
//   • "Header": at least row/details-height tall (a minimum: it grows with a long details text), row/details-padding-x
//     at the sides, both from the Density collection; "Message" on the left (the details text in Small-italic,
//     text/muted, and a Badge, space/4 apart) and "Trigger" on the right ("Lot details" in Label and the chevron glyph
//     in its frame "Chevron", space/4 apart). The trigger is text/muted, text/primary under the pointer and
//     text/disabled when disabled; focus adds Foundry's focus ring inside the trigger (a tightly packed line). Expanded
//     turns the chevron 180°.
//   • "Lot details" (Expanded only): a slot on surface/inset with a 1px border/subtle rule on its left (stroke/1, which
//     takes its width in the layout) and space/32 of indent, its default content a placeholder text; an instance places
//     Lot details tables there (the Components page's expanded previews hold a long-term and a short-term table). The set has one SLOT property, "Lot details", which
//     every expanded variant's slot references. The slots are made by ensureLotDetails once the set exists (the
//     Components page calls it right after the set is built, before its previews): the first expanded variant's
//     createSlot() adds the property to the set and is named after it; each later slot is pointed at that property
//     and the property its own createSlot() added is deleted. A rebuild finds the slots and restyles them in build().
//     Real Figma takes every step: a probe in a duplicate file made these slots in a component set's variants, and a
//     real build of the library did too. If Figma ever refuses one, the run logs a warning and the library checks fail
//     on the set's properties.
// The Badge is a nested instance (Tone warning, Icon clock), exposed, so its Label and Show icon are set from a Details
// row's instance; Show badge shows or hides it whole (a property never references a layer inside a nested instance).
// Every fill, stroke, padding, gap and radius is bound to a variable, as the angular/ CSS does.

import { Kit, color, density, space, setNum, configureFrame } from "@mcasey10/foundry/plugin/core/helpers";
import {
  ComponentSetSpec, Props, combos, ensureFrame, ensureInstance, ensureText, prune, defineProp, variantAxes, variantOf, setProps,
  ensureFocusRing,
} from "@mcasey10/foundry/plugin/core/ensure";
import { warn } from "@mcasey10/foundry/plugin/core/log";
import { defaultText } from "../../../definitions/components";
import { waitAndSaveOf } from "../../../definitions/sample";
import { describe } from "../docs";
import { ensureGlyph } from "../glyph";
import { referenceAt } from "../layers";

const NAME = "Data/Details row";

/** A Fund row's width: the Details row fills it inside one, and has it on its own. */
export const ROW_WIDTH = 1375;

/** The trigger's color by State; focus uses default. The same tokens as angular/src/details-row/details-row.css. */
const TRIGGER_INK: Record<string, string> = {
  default: "text/muted",
  hover: "text/primary",
  focus: "text/muted",
  disabled: "text/disabled",
};

/** The Badge's look inside the row: the warning tone with the clock, for a holding period. */
const BADGE = { Tone: "warning", Icon: "clock" };

export const BADGE_PATH = ["Header", "Message", "Badge"] as const;
export const DETAILS_TEXT_PATH = ["Header", "Message", "Details text"] as const;

const SLOT = "Lot details";

/** A variant's "Lot details" slot, if it has one. */
const slotOf = (comp: ComponentNode) => comp.findChild((n) => n.name === SLOT) as FrameNode | null;

/** A slot's own references: Figma's typings don't list slotContentId yet. */
type SlotRefs = { componentPropertyReferences: { slotContentId?: string } | null };

/** Styles a variant's slot in place and puts it at index 1, under the header. */
async function styleSlot(kit: Kit, comp: ComponentNode, slot: FrameNode): Promise<FrameNode> {
  const zero = space(kit, "space/0");
  configureFrame(slot, {
    gap: zero,
    padding: zero,
    radius: space(kit, "radius/none"),
    fill: color(kit, "surface/inset"),
    stroke: color(kit, "border/subtle"),
    strokeSides: { left: 1 },
    fillWidth: true,
  });
  setNum(slot, "paddingLeft", space(kit, "space/32"));
  // The 1px rule takes its width in the layout, as the CSS border does, so a Lot details table in the slot is 1342 wide
  // in both builds.
  if (!slot.strokesIncludedInLayout) slot.strokesIncludedInLayout = true;
  await ensureText(kit, slot, "Placeholder", "Lot details table", "Small", "text/muted-on-tint");
  if (comp.children.indexOf(slot) !== 1) comp.insertChild(1, slot);
  return slot;
}

/**
 * Makes the slot of every expanded variant that has none, keeping the set's one "Lot details" property, styles it, and
 * grows the set's frame to its variants. Run once the set exists (its variants are then in the set, so createSlot()
 * adds its property to the set).
 */
export async function ensureLotDetails(kit: Kit, set: ComponentSetNode): Promise<void> {
  const slotKey = () =>
    Object.entries(set.componentPropertyDefinitions).find(([k, d]) => d.type === "SLOT" && k.split("#")[0] === SLOT)?.[0];
  let made = 0;
  for (const comp of set.children as ComponentNode[]) {
    if (comp.variantProperties?.Expanded !== "true" || slotOf(comp)) continue;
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
      warn(`${NAME} / ${comp.name}: the Lot details slot couldn't be made (${(e as Error).message}).`);
    }
  }
  if (!made) return;
  // The set was laid out before its slots existed: grow its frame to its variants (16 below them, as Foundry pads it).
  const bottom = Math.max(...set.children.map((c) => c.y + c.height)) + 16;
  if (set.height < bottom) set.resizeWithoutConstraints(set.width, bottom);
}

export function detailsRowSpec(kit: Kit, deps: { badge: ComponentSetNode }): ComponentSetSpec {
  return {
    name: NAME,
    description: describe(NAME),
    variants: combos(variantAxes(NAME)),
    columnProp: "State",

    async build(comp: ComponentNode, p: Props) {
      const zero = space(kit, "space/0");
      const none = space(kit, "radius/none");
      const expanded = p.Expanded === "true";
      configureFrame(comp, { gap: zero, padding: zero, radius: none, fill: color(kit, "surface/raised"), width: ROW_WIDTH });

      const header = ensureFrame(
        comp,
        "Header",
        {
          direction: "HORIZONTAL",
          align: "CENTER",
          justify: "SPACE_BETWEEN",
          gap: space(kit, "space/16"),
          padding: { x: density(kit, "row/details-padding-x"), y: zero },
          radius: none,
          fillWidth: true,
        },
        0
      );
      setNum(header, "minHeight", density(kit, "row/details-height"));

      const message = ensureFrame(header, "Message", { direction: "HORIZONTAL", align: "CENTER", gap: space(kit, "space/4"), padding: zero, radius: none }, 0);
      const text = await ensureText(kit, message, "Details text", defaultText(NAME, "Details text"), "Small-italic", "text/muted", 0);
      const badge = await ensureInstance(message, "Badge", variantOf(deps.badge, BADGE), 1);
      setProps(badge, { Label: waitAndSaveOf("holdPeriod") });
      if (!badge.isExposedInstance) badge.isExposedInstance = true;
      prune(message, [text, badge]);

      const ink = TRIGGER_INK[p.State];
      const trigger = ensureFrame(header, "Trigger", { direction: "HORIZONTAL", align: "CENTER", gap: space(kit, "space/4"), padding: zero, radius: none }, 1);
      const label = await ensureText(kit, trigger, "Label", "Lot details", "Label", ink, 0);
      // The frame was named "Glyph", as the shape inside every glyph frame is: a frame still named so is renamed in
      // place.
      const glyph = ensureGlyph(kit, trigger, "Chevron", "chevron", ink, 1, ["Glyph"]);
      const turn = expanded ? 180 : 0;
      if (glyph.rotation !== turn) glyph.rotation = turn;
      const ring = ensureFocusRing(kit, trigger, p.State === "focus", none, "inside");
      prune(trigger, ring ? [label, glyph, ring] : [label, glyph]);
      prune(header, [message, trigger]);

      // The slot is made by ensureLotDetails; a rebuild restyles it here.
      const slot = expanded ? slotOf(comp) : null;
      prune(comp, slot ? [header, await styleSlot(kit, comp, slot)] : [header]);
    },

    wire(set: ComponentSetNode, variants: ComponentNode[]) {
      const textKey = defineProp(set, "Details text");
      const showTextKey = defineProp(set, "Show details text");
      const showBadgeKey = defineProp(set, "Show badge");
      for (const comp of variants) {
        referenceAt(comp, DETAILS_TEXT_PATH, "characters", textKey);
        referenceAt(comp, DETAILS_TEXT_PATH, "visible", showTextKey);
        referenceAt(comp, BADGE_PATH, "visible", showBadgeKey);
      }
    },
  };
}
