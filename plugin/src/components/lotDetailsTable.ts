// Data/Lot details table: Term (long-term / short-term), 2 variants, from definitions/components.ts. Property: Lots (a
// slot). One holding period's lots, 1342 wide (a Details row's lot details), no fill of its own (it sits on the slot's
// surface/inset):
//   • "Heading": row/nested-header-height tall, the heading in Small-strong, text/primary, flush with the table's left
//     edge: "Long-term holdings" or "Short-term holdings", by Term;
//   • "Header": a Lot detail header instance, filling the width (not exposed: its headings are fixed);
//   • "Lots": a slot, vertical, filling the width, no gap. The set has one SLOT property, "Lots", which both variants'
//     slots reference; the slots are made by ensureLots once the set exists (the Components page calls it right after
//     the set is built, before its previews), as the Details row's are: the first variant's createSlot() adds the
//     property to the set and is named after it, the second slot is pointed at that property and the property its own
//     createSlot() added is deleted. A rebuild finds the slots and restyles them in build(). Each slot's default content
//     is three Lot detail rows (a gain, a loss and a hold-period gain), so the set reads as a table; an instance places
//     its own rows.
// No sort controls and no definitions link: the columns can't be sorted. Every fill, padding, gap and radius is bound to a
// variable, as the angular/ CSS does.

import { Kit, space, density, configureFrame } from "@mcasey10/foundry/plugin/core/helpers";
import { ComponentSetSpec, Props, combos, ensureFrame, ensureInstance, ensureText, prune, variantAxes, variantOf, setProps } from "@mcasey10/foundry/plugin/core/ensure";
import { warn } from "@mcasey10/foundry/plugin/core/log";
import { describe } from "../docs";
import { LOT_WIDTH } from "./lotDetailRow";

const NAME = "Data/Lot details table";
const SLOT = "Lots";

/** The heading's words by Term. The same words as angular/src/lot-details-table/lot-details-table.ts. */
export const HEADINGS: Record<string, string> = { "long-term": "Long-term holdings", "short-term": "Short-term holdings" };

/** The sets the table nests. */
export interface LotDetailsTableDeps {
  header: ComponentNode;
  row: ComponentSetNode;
}

/** A slot's own references: Figma's typings don't list slotContentId yet. */
type SlotRefs = { componentPropertyReferences: { slotContentId?: string } | null };

/** A variant's "Lots" slot, if it has one. */
const slotOf = (comp: ComponentNode) => comp.findChild((n) => n.name === SLOT) as FrameNode | null;

/**
 * A lot for the slot's default content or a preview: the row variant and its text values. Fictional figures, in the
 * formats code writes (3 decimals for shares, signed gains).
 */
export interface Lot {
  props: Props;
  values: Record<string, string>;
}

/** The default content of the set's slots: a gain, a loss and a hold-period gain. */
export const DEFAULT_LOTS: Lot[] = [
  { props: { Notice: "none", Direction: "gain" }, values: { "Shares owned": "200.000", "Total cost": "$6,820.00", "Est gain loss": "+$18,460.00", "Per share": "+$92.30", "Est proceeds": "$25,280.00", "Date acquired": "04/12/2011" } },
  { props: { Notice: "none", Direction: "loss" }, values: { "Shares owned": "85.000", "Total cost": "$12,410.00", "Est gain loss": "−$1,662.60", "Per share": "−$19.56", "Est proceeds": "$10,747.40", "Date acquired": "02/03/2022" } },
  {
    props: { Notice: "hold-period", Direction: "gain" },
    values: {
      "Shares owned": "172.000", "Total cost": "$20,915.20", "Est gain loss": "+$964.92", "Per share": "+$5.61", "Est proceeds": "$21,880.12", "Date acquired": "11/20/2025",
      "Notice text": "Your estimated tax goes down by $37.03 if you wait until this lot becomes long-term, in 223 days.",
    },
  },
];

/**
 * Places `lots` in `slot`, matched by name ("Lot 1", "Lot 2", …), and removes anything else (an instance's default
 * content). Each lot is a Lot detail row instance filling the slot's width, with its values set.
 */
export async function placeLots(row: ComponentSetNode, slot: FrameNode, lots: Lot[]): Promise<InstanceNode[]> {
  const placed: InstanceNode[] = [];
  for (const [i, lot] of lots.entries()) {
    const instance = await ensureInstance(slot, `Lot ${i + 1}`, variantOf(row, lot.props), i);
    if (instance.layoutSizingHorizontal !== "FILL") instance.layoutSizingHorizontal = "FILL";
    setProps(instance, lot.values);
    placed.push(instance);
  }
  prune(slot, placed);
  return placed;
}

/** Styles a variant's slot in place, puts it at index 2 (under the header) and fills its default content. */
async function styleSlot(kit: Kit, comp: ComponentNode, slot: FrameNode, row: ComponentSetNode): Promise<FrameNode> {
  const zero = space(kit, "space/0");
  configureFrame(slot, { gap: zero, padding: zero, radius: space(kit, "radius/none"), fillWidth: true });
  await placeLots(row, slot, DEFAULT_LOTS);
  if (comp.children.indexOf(slot) !== 2) comp.insertChild(2, slot);
  return slot;
}

/**
 * Makes the slot of every variant that has none, keeping the set's one "Lots" property, styles it, and grows the set's
 * frame to its variants. Run once the set exists (its variants are then in the set, so createSlot() adds its property
 * to the set).
 */
export async function ensureLots(kit: Kit, set: ComponentSetNode, deps: LotDetailsTableDeps): Promise<void> {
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
      await styleSlot(kit, comp, slot as unknown as FrameNode, deps.row);
      made++;
    } catch (e) {
      warn(`${NAME} / ${comp.name}: the Lots slot couldn't be made (${(e as Error).message}).`);
    }
  }
  if (!made) return;
  // The set was laid out before its slots existed: grow its frame to its variants (16 below them, as Foundry pads it).
  const bottom = Math.max(...set.children.map((c) => c.y + c.height)) + 16;
  if (set.height < bottom) set.resizeWithoutConstraints(set.width, bottom);
}

export function lotDetailsTableSpec(kit: Kit, deps: LotDetailsTableDeps): ComponentSetSpec {
  return {
    name: NAME,
    description: describe(NAME),
    variants: combos(variantAxes(NAME)),
    columnProp: "Term",

    async build(comp: ComponentNode, p: Props) {
      const zero = space(kit, "space/0");
      const none = space(kit, "radius/none");
      configureFrame(comp, { gap: zero, padding: zero, radius: none, width: LOT_WIDTH });

      const heading = ensureFrame(
        comp,
        "Heading",
        { direction: "HORIZONTAL", align: "CENTER", gap: zero, padding: zero, radius: none, height: density(kit, "row/nested-header-height"), fillWidth: true },
        0
      );
      const label = await ensureText(kit, heading, "Label", HEADINGS[p.Term], "Small-strong", "text/primary", 0);
      prune(heading, [label]);

      const header = await ensureInstance(comp, "Header", deps.header, 1);
      if (header.layoutSizingHorizontal !== "FILL") header.layoutSizingHorizontal = "FILL";

      // The slot is made by ensureLots; a rebuild restyles it here.
      const slot = slotOf(comp);
      prune(comp, slot ? [heading, header, await styleSlot(kit, comp, slot, deps.row)] : [heading, header]);
    },
  };
}
