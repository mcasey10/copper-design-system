// Data/Order entry: a single component, from definitions/components.ts. Properties: Date, Order number, Total sold, Net
// taxable gain, Est net tax, Effective rate, Settlement (text) and Funds (a slot). Its words are definitions/words.ts's.
// One order in the transaction history, 800 wide (a number, not a width token: it fills the width it's given, so an
// instance is resized, as Notice's), as tall as its content, no fill or edge of its own (it sits in a Summary card), its
// parts stacked with no gap:
//   • "Header": horizontal, filling the width, centered on its height, space/8 between, space/8 below: "Identity"
//     (vertical, filling): "Date" (Body-strong, text/primary; referenced by Date) over "Number" (horizontal, space/4
//     between: "Label" "Order number" and "Value", both Label, text/muted; Value referenced by Order number); then
//     "Status", a Data/Badge (success, the check, "Executed"), exposed, so a designer sets its tone and words on the entry.
//   • "Funds": the slot, vertical, filling the width, no gap or padding. The component's one SLOT property, "Funds", is
//     made with it (createSlot on a single component, as the Popover's). Its default content is an Order fund row header,
//     then one row per fund of the sample history's entry (definitions/sample.ts), each filling the width, the gain or
//     loss's Figure set by its sign, so the component reads as an entry; an instance places its own rows.
//   • "Totals": horizontal, filling the width, at least row/totals-height tall, its two groups at either end
//     (SPACE_BETWEEN), centered on its height, a stroke/1 border/default rule on its top: "Sale" (space/16 between: "Total
//     sold" and "Net taxable gain") and "Tax" (space/16 between: "Est net tax", then "Rate"); each a pair, space/4
//     between, of "Label" (Body, text/muted) and "Value" (Body-strong-numeric, text/primary; referenced by its property),
//     "Rate" its "Value" (Body, text/muted; referenced by Effective rate) and "Word" "effective". Figures never truncate.
//   • "Settlement": space/8 above, its "Text" (Label, text/muted, filling and wrapping; referenced by Settlement).
// Only the totals line's height follows the Density mode (the rows' follow it too, in their own component). Every fill,
// stroke, padding, gap and radius is bound to a variable, as the angular/ CSS does.

import { Kit, color, density, space, setNum, configureFrame, untruncate } from "@mcasey10/foundry/plugin/core/helpers";
import { ensureComponent, ensureFrame, ensureInstance, ensureText, prune, defineProp, variantOf, setProps } from "@mcasey10/foundry/plugin/core/ensure";
import { warn } from "@mcasey10/foundry/plugin/core/log";
import { componentDef, defaultText } from "../../../definitions/components";
import { EFFECTIVE_WORD, ORDER_NUMBER_LABEL, ORDER_TOTALS_LABELS, STATUS_BADGES, orderEntries } from "../../../definitions/words";
import { describe } from "../docs";
import { referenceAt } from "../layers";

const NAME = "Data/Order entry";
const SLOT = "Funds";

/** The entry's width in Figma: a picture's width, not a token (it fills the width it's given). */
export const ENTRY_WIDTH = 800;

/** Where each text property is referenced, as layer paths (layers.ts). */
export const ENTRY_PATHS = {
  Date: ["Header", "Identity", "Date"],
  "Order number": ["Header", "Identity", "Number", "Value"],
  "Total sold": ["Totals", "Sale", "Total sold", "Value"],
  "Net taxable gain": ["Totals", "Sale", "Net taxable gain", "Value"],
  "Est net tax": ["Totals", "Tax", "Est net tax", "Value"],
  "Effective rate": ["Totals", "Tax", "Rate", "Value"],
  Settlement: ["Settlement", "Text"],
} as const;

/** The sets the entry nests. */
export interface OrderEntryDeps {
  row: ComponentSetNode;
  badge: ComponentSetNode;
}

/** A slot's own references: Figma's typings don't list slotContentId yet. */
type SlotRefs = { componentPropertyReferences: { slotContentId?: string } | null };

/** The entry's "Funds" slot, if it has one. */
export const slotOf = (node: ComponentNode | InstanceNode) => node.findChild((n) => n.name === SLOT && (n.type === "SLOT" || n.type === "FRAME")) as FrameNode | null;

/** A gain or loss's direction by its sign: "+" gain, "−" (or "-") loss, anything else none. */
const directionOf = (value: string) => (value.startsWith("+") ? "gain" : /^[−-]/.test(value) ? "loss" : "none");

/**
 * Places the sample entry's fund table in `slot`: an Order fund row header, then a row per fund, matched by name
 * ("Header", "Fund 1", …), each filling the slot's width, its values and its Figure set; removes anything else.
 */
export async function placeOrderRows(row: ComponentSetNode, slot: FrameNode): Promise<InstanceNode[]> {
  const entry = orderEntries()[0];
  const placed: InstanceNode[] = [await ensureInstance(slot, "Header", variantOf(row, { Kind: "header" }), 0)];
  for (const [i, r] of entry.rows.entries()) {
    const inst = await ensureInstance(slot, `Fund ${i + 1}`, variantOf(row, { Kind: "row" }), i + 1);
    setProps(inst, { Symbol: r.symbol, "Fund name": r.fundName, Method: r.method, Amount: r.amount, "Est tax": r.estTax });
    const figure = inst.findOne((n) => n.type === "INSTANCE" && n.name === "Value" && n.parent?.name === "Gain loss") as InstanceNode | null;
    if (figure) setProps(figure, { Value: r.gainLoss, Direction: directionOf(r.gainLoss) });
    placed.push(inst);
  }
  for (const inst of placed) if (inst.layoutSizingHorizontal !== "FILL") inst.layoutSizingHorizontal = "FILL";
  prune(slot, placed);
  return placed;
}

/** Styles the slot in place, puts it at index 1 (under the header) and fills its default content. */
async function styleSlot(kit: Kit, comp: ComponentNode, slot: FrameNode, row: ComponentSetNode): Promise<FrameNode> {
  const zero = space(kit, "space/0");
  configureFrame(slot, { gap: zero, padding: zero, radius: space(kit, "radius/none"), fillWidth: true });
  await placeOrderRows(row, slot);
  if (comp.children.indexOf(slot) !== 1) comp.insertChild(1, slot);
  return slot;
}

/** A totals pair: "Label" (Body, text/muted) then "Value" (`style`, `ink`), space/4 between, at `index` in `parent`. */
async function ensurePair(kit: Kit, parent: FrameNode, name: string, index: number, label: string, value: string, style: string, ink: string): Promise<FrameNode> {
  const zero = space(kit, "space/0");
  const pair = ensureFrame(parent, name, { direction: "HORIZONTAL", align: "CENTER", gap: space(kit, "space/4"), padding: zero, radius: space(kit, "radius/none") }, index);
  const l = await ensureText(kit, pair, name === "Rate" ? "Word" : "Label", label, "Body", "text/muted", name === "Rate" ? 1 : 0);
  const v = await ensureText(kit, pair, "Value", value, style, ink, name === "Rate" ? 0 : 1);
  untruncate(l);
  untruncate(v);
  prune(pair, name === "Rate" ? [v, l] : [l, v]);
  return pair;
}

/** Builds the entry in place at `index` in `parent` and returns it. */
export async function ensureOrderEntry(kit: Kit, page: PageNode, parent: FrameNode, index: number, deps: OrderEntryDeps): Promise<ComponentNode> {
  const comp = ensureComponent(page, parent, index, NAME, describe(NAME));
  const zero = space(kit, "space/0");
  const none = space(kit, "radius/none");
  configureFrame(comp, { gap: zero, padding: zero, radius: none, width: ENTRY_WIDTH });

  // The text properties first, then the slot's, in the definitions' order (Figma lists properties as they're made).
  const keys = new Map<string, string>();
  for (const { name, type } of componentDef(NAME).properties) if (type !== "SLOT") keys.set(name, defineProp(comp, name));

  // The header: the date over the order number, the status at the right.
  const header = ensureFrame(comp, "Header", { direction: "HORIZONTAL", align: "CENTER", gap: space(kit, "space/8"), padding: zero, radius: none, fillWidth: true }, 0);
  setNum(header, "paddingBottom", space(kit, "space/8"));
  const identity = ensureFrame(header, "Identity", { gap: zero, padding: zero, radius: none, fillWidth: true }, 0);
  const date = await ensureText(kit, identity, "Date", defaultText(NAME, "Date"), "Body-strong", "text/primary", 0);
  untruncate(date);
  const number = ensureFrame(identity, "Number", { direction: "HORIZONTAL", align: "CENTER", gap: space(kit, "space/4"), padding: zero, radius: none }, 1);
  const numberLabel = await ensureText(kit, number, "Label", ORDER_NUMBER_LABEL, "Label", "text/muted", 0);
  const numberValue = await ensureText(kit, number, "Value", defaultText(NAME, "Order number"), "Label", "text/muted", 1);
  untruncate(numberLabel);
  untruncate(numberValue);
  prune(number, [numberLabel, numberValue]);
  prune(identity, [date, number]);
  const status = await ensureInstance(header, "Status", variantOf(deps.badge, { Tone: STATUS_BADGES.Executed.tone, Icon: STATUS_BADGES.Executed.icon }), 1);
  if (!status.isExposedInstance) status.isExposedInstance = true;
  setProps(status, { Label: STATUS_BADGES.Executed.label, "Show icon": true });
  prune(header, [identity, status]);

  // The slot (made once, with its property); a rebuild restyles it.
  let slot = slotOf(comp);
  if (!slot) {
    try {
      const made = comp.createSlot();
      if (made.parent !== comp) comp.appendChild(made);
      made.name = SLOT;
      slot = made as unknown as FrameNode;
    } catch (e) {
      warn(`${NAME}: the Funds slot couldn't be made (${(e as Error).message}).`);
    }
  }
  if (slot) await styleSlot(kit, comp, slot, deps.row);
  if (slot && !(slot as unknown as SlotRefs).componentPropertyReferences?.slotContentId) warn(`${NAME}: the Funds slot has no SLOT property.`);

  // The totals line: the sale's at the left, the tax's at the right.
  const totals = ensureFrame(
    comp,
    "Totals",
    {
      direction: "HORIZONTAL",
      align: "CENTER",
      justify: "SPACE_BETWEEN",
      gap: space(kit, "space/16"),
      padding: zero,
      radius: none,
      fillWidth: true,
      stroke: color(kit, "border/default"),
      strokeSides: { top: 1 },
    },
    slot ? 2 : 1
  );
  setNum(totals, "minHeight", density(kit, "row/totals-height"));
  const sale = ensureFrame(totals, "Sale", { direction: "HORIZONTAL", align: "CENTER", gap: space(kit, "space/16"), padding: zero, radius: none }, 0);
  const sold = await ensurePair(kit, sale, "Total sold", 0, ORDER_TOTALS_LABELS.totalSold, defaultText(NAME, "Total sold"), "Body-strong-numeric", "text/primary");
  const gain = await ensurePair(kit, sale, "Net taxable gain", 1, ORDER_TOTALS_LABELS.netTaxableGain, defaultText(NAME, "Net taxable gain"), "Body-strong-numeric", "text/primary");
  prune(sale, [sold, gain]);
  const tax = ensureFrame(totals, "Tax", { direction: "HORIZONTAL", align: "CENTER", gap: space(kit, "space/16"), padding: zero, radius: none }, 1);
  const netTax = await ensurePair(kit, tax, "Est net tax", 0, ORDER_TOTALS_LABELS.estNetTax, defaultText(NAME, "Est net tax"), "Body-strong-numeric", "text/primary");
  const rate = await ensurePair(kit, tax, "Rate", 1, EFFECTIVE_WORD, defaultText(NAME, "Effective rate"), "Body", "text/muted");
  prune(tax, [netTax, rate]);
  prune(totals, [sale, tax]);

  // Where the proceeds settle.
  const settlement = ensureFrame(comp, "Settlement", { gap: zero, padding: zero, radius: none, fillWidth: true }, slot ? 3 : 2);
  setNum(settlement, "paddingTop", space(kit, "space/8"));
  const text = await ensureText(kit, settlement, "Text", defaultText(NAME, "Settlement"), "Label", "text/muted", 0);
  if (text.layoutSizingHorizontal !== "FILL") text.layoutSizingHorizontal = "FILL";
  if (text.textAutoResize !== "HEIGHT") text.textAutoResize = "HEIGHT";
  prune(settlement, [text]);

  prune(comp, slot ? [header, slot, totals, settlement] : [header, totals, settlement]);
  for (const [name, path] of Object.entries(ENTRY_PATHS)) referenceAt(comp, path, "characters", keys.get(name)!);
  return comp;
}
