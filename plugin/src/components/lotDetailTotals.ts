// Data/Lot detail totals: Direction (none / gain / loss), 3 variants, from definitions/components.ts. Properties: Shares to
// sell, Total cost, Est gain loss, Est proceeds, Price as of and Price per share (text).
// The totals of the shares chosen to sell from a fund's lots, under its lot tables, 1342 wide (as the tables), with no
// fill of its own (the inset panel shows through):
//   • "Heading": row/nested-header-height tall, "Total impact of selected shares to sell" in Small-strong, text/primary,
//     flush with the left edge, as the lot tables' headings;
//   • "Totals": row/totals-height tall (40 / 36), row/padding-x at its sides; seven cells at the lot columns' widths
//     (lotDetailRow.ts's LOT_COLUMNS), each with row/cell-padding-x at its sides and filling the row's height. A cell with
//     a total stacks its "Label" (Caption, text/muted-on-tint) over its "Value", centered vertically, so the labels share
//     one line and the values another. Figures are right-aligned, as their columns, except the total shares: left, under
//     its left-aligned label, since it sits under both the field and the All checkbox of the rows above. Shares owned and
//     Per share have no total: their cells are empty.
// What each cell holds:
//   Shares to sell  "Total shares to sell" over the shares (Label-strong-numeric, text/primary), left-aligned
//   Total cost      "Total cost" over the cost (Label-strong-numeric, text/primary)
//   Est gain loss   "Total est. gain/loss" over the arrow (arrow-up or arrow-down) and the figure ("Text",
//                   Label-strong-numeric), both in finance/gain or finance/loss; Direction none hides the arrow (the
//                   layer is kept) and uses text/primary, for a dash before any shares are chosen
//   Est proceeds    "Total est. proceeds" over the proceeds (Label-strong-numeric, text/primary)
//   Date acquired   "Price as of [date]" (the label is the Price as of property) over the price (Label-numeric)
// Text properties reference only the component's own layers (layers.ts). Every fill, padding, gap and radius is bound to
// a variable, as the angular/ CSS does.

import { Kit, color, density, space, configureFrame, untruncate } from "@mcasey10/foundry/plugin/core/helpers";
import { ComponentSetSpec, Props, combos, ensureFrame, ensureText, prune, defineProp, variantAxes } from "@mcasey10/foundry/plugin/core/ensure";
import { componentDef, defaultText } from "../../../definitions/components";
import { describe } from "../docs";
import { ensureGlyph } from "../glyph";
import { referenceAt } from "../layers";
import { LOT_COLUMNS, LOT_WIDTH } from "./lotDetailRow";

const NAME = "Data/Lot detail totals";

/** The heading. The same words as angular/src/lot-detail-totals/lot-detail-totals.html. */
export const TOTALS_HEADING = "Total impact of selected shares to sell";

/** Each total's label, by column (Date acquired's is the Price as of property). The same words as the Angular template. */
export const TOTALS_LABELS: Record<string, string> = {
  "Shares to sell": "Total shares to sell",
  "Total cost": "Total cost",
  "Est gain loss": "Total est. gain/loss",
  "Est proceeds": "Total est. proceeds",
};

/** The columns with a total; Shares owned and Per share have none. */
const WITH_TOTAL = ["Shares to sell", "Total cost", "Est gain loss", "Est proceeds", "Date acquired"];

/** The gain or loss total's color by Direction. The same tokens as angular/src/lot-detail-totals/lot-detail-totals.css. */
const DIRECTION_INK: Record<string, string> = { none: "text/primary", gain: "finance/gain", loss: "finance/loss" };

/** Where each text property is referenced, as layer paths (layers.ts). */
export const TOTALS_PATHS = {
  "Shares to sell": ["Totals", "Shares to sell", "Value"],
  "Total cost": ["Totals", "Total cost", "Value"],
  "Est gain loss": ["Totals", "Est gain loss", "Value", "Text"],
  "Est proceeds": ["Totals", "Est proceeds", "Value"],
  "Price as of": ["Totals", "Date acquired", "Label"],
  "Price per share": ["Totals", "Date acquired", "Value"],
} as const;

export function lotDetailTotalsSpec(kit: Kit): ComponentSetSpec {
  return {
    name: NAME,
    description: describe(NAME),
    variants: combos(variantAxes(NAME)),
    columnProp: "Direction",

    async build(comp: ComponentNode, p: Props) {
      const zero = space(kit, "space/0");
      const none = space(kit, "radius/none");
      const ink = DIRECTION_INK[p.Direction];
      configureFrame(comp, { gap: zero, padding: zero, radius: none, width: LOT_WIDTH });

      const heading = ensureFrame(
        comp,
        "Heading",
        { direction: "HORIZONTAL", align: "CENTER", gap: zero, padding: zero, radius: none, height: density(kit, "row/nested-header-height"), fillWidth: true },
        0
      );
      const title = await ensureText(kit, heading, "Label", TOTALS_HEADING, "Small-strong", "text/primary", 0);
      untruncate(title);
      prune(heading, [title]);

      const totals = ensureFrame(
        comp,
        "Totals",
        {
          direction: "HORIZONTAL",
          align: "CENTER",
          gap: zero,
          padding: { x: density(kit, "row/padding-x"), y: zero },
          height: density(kit, "row/totals-height"),
          radius: none,
          fillWidth: true,
        },
        1
      );
      const cells: FrameNode[] = [];
      for (const [i, col] of LOT_COLUMNS.entries()) {
        // The total shares are left-aligned under their label; the other figures as their columns.
        const align = col.name === "Shares to sell" ? "MIN" : col.align;
        const cell = ensureFrame(
          totals,
          col.name,
          { align, justify: "CENTER", gap: zero, padding: { x: density(kit, "row/cell-padding-x"), y: zero }, radius: none, ...(col.width ? { width: col.width } : { fillWidth: true }) },
          i
        );
        if (cell.layoutSizingVertical !== "FILL") cell.layoutSizingVertical = "FILL";
        cells.push(cell);
        if (WITH_TOTAL.indexOf(col.name) < 0) {
          prune(cell, []);
          continue;
        }
        const words = col.name === "Date acquired" ? defaultText(NAME, "Price as of") : TOTALS_LABELS[col.name];
        const label = await ensureText(kit, cell, "Label", words, "Caption", "text/muted-on-tint", 0);
        untruncate(label);
        const right = align === "MAX";
        if (right && label.textAlignHorizontal !== "RIGHT") label.textAlignHorizontal = "RIGHT";
        if (col.name === "Est gain loss") {
          const value = ensureFrame(cell, "Value", { direction: "HORIZONTAL", align: "CENTER", gap: space(kit, "space/4"), padding: zero, radius: none }, 1);
          const arrow = ensureGlyph(kit, value, "Arrow", p.Direction === "loss" ? "arrow-down" : "arrow-up", ink, 0);
          if (arrow.visible !== (p.Direction !== "none")) arrow.visible = p.Direction !== "none";
          const text = await ensureText(kit, value, "Text", defaultText(NAME, "Est gain loss"), "Label-strong-numeric", ink, 1);
          untruncate(text);
          if (text.textAlignHorizontal !== "RIGHT") text.textAlignHorizontal = "RIGHT";
          prune(value, [arrow, text]);
          prune(cell, [label, value]);
          continue;
        }
        const property = col.name === "Date acquired" ? "Price per share" : col.name;
        const style = col.name === "Date acquired" ? "Label-numeric" : "Label-strong-numeric";
        const value = await ensureText(kit, cell, "Value", defaultText(NAME, property), style, "text/primary", 1);
        untruncate(value);
        if (right && value.textAlignHorizontal !== "RIGHT") value.textAlignHorizontal = "RIGHT";
        prune(cell, [label, value]);
      }
      prune(totals, cells);
      prune(comp, [heading, totals]);
    },

    wire(set: ComponentSetNode, variants: ComponentNode[]) {
      // In the definitions' order, so Figma's properties panel lists them as the definitions do.
      const keys = new Map<string, string>();
      for (const { name } of componentDef(NAME).properties) keys.set(name, defineProp(set, name));
      for (const comp of variants) {
        for (const [name, path] of Object.entries(TOTALS_PATHS)) referenceAt(comp, path, "characters", keys.get(name)!);
      }
    },
  };
}
