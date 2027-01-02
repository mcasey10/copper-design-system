// Data/Disclosure: Expanded (false / true) × State (default / hover / focus), 6 variants, from definitions/components.ts.
// Properties: Title and Summary (text), Show summary (boolean), Content (a slot).
// A titled part of a page that opens in place: vertical, drawn size/320 wide (it fills its container: an instance is set
// to fill), surface/raised, a stroke/1 border/default edge that takes its width in the layout, as the CSS border does,
// radius/md, clipping what it holds to its corners:
//   • "Row": horizontal, filling the width, its items centered on its height, at least size/48 tall, space/8 above and
//     below, space/16 at the sides and between its parts; surface/hover under the pointer, and Foundry's focus ring inside
//     it when focused.
//       – "Words": vertical, filling the rest: "Title" (Heading, text/primary, referenced by Title), then "Summary" (Body,
//         text/muted-on-tint, referenced by Summary and shown by Show summary). Both wrap.
//       – "Chevron": the chevron glyph, size/16, text/primary, turned over when open.
//   • "Content" (Expanded only): the slot, filling the width, with no padding of its own, after a stroke/1 border/subtle
//     line that takes its width in the layout. Its default content is "Paragraph", a frame with the space a paragraph
//     brings (space/16 at the sides, space/12 above and below) around its "Text" (Body, text/primary). The set has one
//     SLOT property, "Content", which every open variant's slot references; ensureDisclosureContent makes the slots once
//     the set exists, as the Details row's, and a rebuild restyles them in build().
// Nothing follows the Density mode. Every fill, stroke, padding, gap and radius is bound to a variable, as the angular/
// CSS does.

import { Kit, color, size, space, setNum, configureFrame } from "@mcasey10/foundry/plugin/core/helpers";
import { ComponentSetSpec, Props, combos, ensureFrame, ensureText, prune, ensureFocusRing, defineProp, variantAxes } from "@mcasey10/foundry/plugin/core/ensure";
import { warn } from "@mcasey10/foundry/plugin/core/log";
import { defaultText } from "../../../definitions/components";
import { describe } from "../docs";
import { ensureGlyph } from "../glyph";
import { referenceAt } from "../layers";

const NAME = "Data/Disclosure";
const SLOT = "Content";

/** A slot's own references: Figma's typings don't list slotContentId yet. */
type SlotRefs = { componentPropertyReferences: { slotContentId?: string } | null };

/** A variant's "Content" slot, if it has one. */
const slotOf = (comp: ComponentNode) => comp.findChild((n) => n.name === SLOT) as FrameNode | null;

/** Text that fills the width it's given and wraps. */
export function wrap(text: TextNode): void {
  if (text.layoutSizingHorizontal !== "FILL") text.layoutSizingHorizontal = "FILL";
  if (text.textAutoResize !== "HEIGHT") text.textAutoResize = "HEIGHT";
}

/** Styles a variant's slot in place, puts it at index 1 (under the row) and gives it its placeholder. */
async function styleSlot(kit: Kit, comp: ComponentNode, slot: FrameNode): Promise<FrameNode> {
  const zero = space(kit, "space/0");
  const none = space(kit, "radius/none");
  configureFrame(slot, { gap: zero, padding: zero, radius: none, stroke: color(kit, "border/subtle"), strokeSides: { top: 1 }, fillWidth: true });
  if (!slot.strokesIncludedInLayout) slot.strokesIncludedInLayout = true;
  const own = slot.children.some((c) => c.name !== "Paragraph");
  if (!own) {
    const paragraph = ensureFrame(slot, "Paragraph", { gap: zero, padding: { x: space(kit, "space/16"), y: space(kit, "space/12") }, radius: none, fillWidth: true }, 0);
    const text = await ensureText(kit, paragraph, "Text", "The part's content", "Body", "text/primary", 0);
    wrap(text);
    prune(paragraph, [text]);
  }
  if (comp.children.indexOf(slot) !== 1) comp.insertChild(1, slot);
  return slot;
}

/**
 * Makes the slot of every open variant that has none, keeping the set's one "Content" property, and styles it; returns
 * how many it made, so the caller lays the variants out again. Run once the set exists (its variants are then in
 * the set, so createSlot() adds its property to the set).
 */
export async function ensureDisclosureContent(kit: Kit, set: ComponentSetNode): Promise<number> {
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
      warn(`${NAME} / ${comp.name}: the Content slot couldn't be made (${(e as Error).message}).`);
    }
  }
  // The set was laid out before its slots existed: the caller lays its variants out again when this made any.
  return made;
}

export function disclosureSpec(kit: Kit): ComponentSetSpec {
  return {
    name: NAME,
    description: describe(NAME),
    variants: combos(variantAxes(NAME)),
    columnProp: "State",

    async build(comp: ComponentNode, p: Props) {
      const zero = space(kit, "space/0");
      const open = p.Expanded === "true";
      configureFrame(comp, {
        gap: zero,
        padding: zero,
        radius: space(kit, "radius/md"),
        width: size(kit, "size/320"),
        fill: color(kit, "surface/raised"),
        stroke: color(kit, "border/default"),
        clip: true,
      });
      if (!comp.strokesIncludedInLayout) comp.strokesIncludedInLayout = true;

      const row = ensureFrame(
        comp,
        "Row",
        {
          direction: "HORIZONTAL",
          align: "CENTER",
          gap: space(kit, "space/16"),
          padding: { x: space(kit, "space/16"), y: space(kit, "space/8") },
          radius: space(kit, "radius/none"),
          fillWidth: true,
          fill: p.State === "hover" ? color(kit, "surface/hover") : undefined,
        },
        0
      );
      setNum(row, "minHeight", size(kit, "size/48"));

      const words = ensureFrame(row, "Words", { gap: zero, padding: zero, radius: space(kit, "radius/none"), fillWidth: true }, 0);
      const title = await ensureText(kit, words, "Title", defaultText(NAME, "Title"), "Heading", "text/primary", 0);
      const summary = await ensureText(kit, words, "Summary", defaultText(NAME, "Summary"), "Body", "text/muted-on-tint", 1);
      wrap(title);
      wrap(summary);
      prune(words, [title, summary]);

      const chevron = ensureGlyph(kit, row, "Chevron", "chevron", "text/primary", 1);
      const turn = open ? 180 : 0;
      if (chevron.rotation !== turn) chevron.rotation = turn;
      const ring = ensureFocusRing(kit, row, p.State === "focus", space(kit, "radius/md"), "inside");
      prune(row, ring ? [words, chevron, ring] : [words, chevron]);

      // The slot is made by ensureDisclosureContent; a rebuild restyles it here.
      const slot = open ? slotOf(comp) : null;
      prune(comp, slot ? [row, await styleSlot(kit, comp, slot)] : [row]);
    },

    wire(set: ComponentSetNode, variants: ComponentNode[]) {
      // Content is the slot, which ensureDisclosureContent makes (its property comes with it).
      const title = defineProp(set, "Title");
      const summary = defineProp(set, "Summary");
      const showSummary = defineProp(set, "Show summary");
      for (const comp of variants) {
        referenceAt(comp, ["Row", "Words", "Title"], "characters", title);
        referenceAt(comp, ["Row", "Words", "Summary"], "characters", summary);
        referenceAt(comp, ["Row", "Words", "Summary"], "visible", showSummary);
      }
    },
  };
}
