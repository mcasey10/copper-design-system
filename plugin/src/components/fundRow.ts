// Data/Fund row: Mode (automated / active / inactive) × Impact status (neutral / toward / away), 9 variants, from
// definitions/components.ts. Properties: Fund name, Symbol, Shares, Balance, Sell amount, Method, Est short term gains,
// Est long term gains, Est tax, Impact (text), Show sell amount input, Show read-only amount and Show details row
// (boolean).
// One fund the user holds, 1375 wide: surface/raised (inactive: surface/muted) with a 1px border/subtle divider at the
// bottom (stroke/1); then:
//   • "Main row": row/height tall with row/padding-x at the sides and row/padding-top above (Density); ten cells, each a
//     vertical stack aligned to the top, so their labels share one line, with row/cell-padding-x at its sides (the sell
//     amount space/4). Widths are fixed sizes on the 8px grid,
//     the same in both densities (COLUMNS); "Action" takes the rest. Figure cells (Position, Sell amount, the gains, Tax,
//     Impact) and Action are right-aligned; the others left-aligned.
//   • "Details row" (automated and active): a Details row, exposed, filling the width; Show details row shows it.
// What each Mode shows, cell by cell:
//   Fund       fund name (Label, text/muted, truncates) over the symbol (Body-strong)        every mode
//   Position   shares (Eyebrow, text/muted) over the balance (Body-strong-numeric)           every mode
//   Sell amount  "Sell amount" (Eyebrow), always, over Sell amount (Body-strong-numeric) in automated rows; in active
//              rows over the read-only amount, shown by Show read-only amount (default off), and an Amount input
//              (dollars, sm, no label or helper), exposed, shown by Show sell amount input (default on): one or the
//              other, as a Figma boolean can only show a layer, never hide one and show another
//   Sell all shares  active: a Checkbox, "Sell all shares", exposed
//   Cost basis "Cost basis method" (Eyebrow) over the method (Body-strong; text/muted in automated), with an "Edit" link
//              button in active                                                                  automated, active
//   Short term gains, Long term gains, Tax  a label (Eyebrow) over the figure (Body-strong-numeric)  automated, active
//   Impact     "Impact" (Eyebrow) over the impact (Label-strong) in finance/toward, finance/away or text/primary by
//              Impact status                                                                     automated, active
//   Action     a secondary sm Button: "Sell" (inactive) or "Cancel" (active)
// In inactive rows muted text is text/muted-on-tint. Figures are never truncated. Text properties reference only the
// component's own layers, and booleans a nested instance whole (layers.ts), never a layer inside a nested instance.
// Every fill, stroke, padding, gap and radius is bound to a variable, as the angular/ CSS does.

import { Kit, Num, color, density, space, setNum, configureFrame, truncate, untruncate } from "@mcasey10/foundry/plugin/core/helpers";
import {
  ComponentSetSpec, Props, combos, ensureFrame, ensureInstance, ensureText, prune, defineProp, variantAxes, variantOf, setProps,
} from "@mcasey10/foundry/plugin/core/ensure";
import { defaultText } from "../../../definitions/components";
import { describe } from "../docs";
import { referenceAt, unreferenceAt } from "../layers";
import { ROW_WIDTH } from "./detailsRow";

const NAME = "Data/Fund row";

/** The cells of the main row, left to right: width (none: fills the rest), alignment, and side padding. */
export const COLUMNS: { name: string; width?: number; align: "MIN" | "MAX"; tight?: boolean }[] = [
  { name: "Fund", width: 248, align: "MIN" },
  { name: "Position", width: 128, align: "MAX" },
  { name: "Sell amount", width: 128, align: "MAX", tight: true },
  { name: "Sell all shares", width: 128, align: "MIN" },
  { name: "Cost basis", width: 144, align: "MIN" },
  { name: "Short term gains", width: 120, align: "MAX" },
  { name: "Long term gains", width: 120, align: "MAX" },
  { name: "Tax", width: 112, align: "MAX" },
  { name: "Impact", width: 112, align: "MAX" },
  { name: "Action", align: "MAX" },
];

/** The eyebrow label of each labeled cell (the Eyebrow style shows it uppercase). */
const LABELS: Record<string, string> = {
  "Sell amount": "Sell amount",
  "Cost basis": "Cost basis method",
  "Short term gains": "Est. ST gains",
  "Long term gains": "Est. LT gains",
  Tax: "Est. tax",
  Impact: "Impact",
};

/** Each figure cell's text property. */
const FIGURES: Record<string, string> = {
  "Short term gains": "Est short term gains",
  "Long term gains": "Est long term gains",
  Tax: "Est tax",
};

/** The Impact value's color by Impact status. The same tokens as angular/src/fund-row/fund-row.css. */
const IMPACT_INK: Record<string, string> = { neutral: "text/primary", toward: "finance/toward", away: "finance/away" };

/** Where each text property and boolean is referenced, as layer paths (layers.ts). */
export const PATHS = {
  "Fund name": ["Main row", "Fund", "Fund name"],
  Symbol: ["Main row", "Fund", "Symbol"],
  Shares: ["Main row", "Position", "Shares"],
  Balance: ["Main row", "Position", "Balance"],
  "Sell amount": ["Main row", "Sell amount", "Value"],
  Method: ["Main row", "Cost basis", "Method row", "Method"],
  "Est short term gains": ["Main row", "Short term gains", "Value"],
  "Est long term gains": ["Main row", "Long term gains", "Value"],
  "Est tax": ["Main row", "Tax", "Value"],
  Impact: ["Main row", "Impact", "Value"],
  "Show sell amount input": ["Main row", "Sell amount", "Amount input"],
  "Show read-only amount": ["Main row", "Sell amount", "Value"],
  "Show details row": ["Details row"],
} as const;

/** The libraries' sets the Fund row nests. */
export interface FundRowDeps {
  checkbox: ComponentSetNode;
  amountInput: ComponentSetNode;
  button: ComponentSetNode;
  detailsRow: ComponentSetNode;
}

/** A figure: right-aligned, hugging, never truncated. */
function figure(t: TextNode) {
  untruncate(t);
  if (t.textAlignHorizontal !== "RIGHT") t.textAlignHorizontal = "RIGHT";
}

export function fundRowSpec(kit: Kit, deps: FundRowDeps): ComponentSetSpec {
  return {
    name: NAME,
    description: describe(NAME),
    variants: combos(variantAxes(NAME)),
    columnProp: "Impact status",

    async build(comp: ComponentNode, p: Props) {
      const zero = space(kit, "space/0");
      const none = space(kit, "radius/none");
      const inactive = p.Mode === "inactive";
      const active = p.Mode === "active";
      const muted = inactive ? "text/muted-on-tint" : "text/muted";
      configureFrame(comp, {
        gap: zero,
        padding: zero,
        radius: none,
        width: ROW_WIDTH,
        fill: color(kit, inactive ? "surface/muted" : "surface/raised"),
        stroke: color(kit, "border/subtle"),
        strokeSides: { bottom: 1 },
      });

      const main = ensureFrame(
        comp,
        "Main row",
        {
          direction: "HORIZONTAL",
          align: "MIN",
          gap: zero,
          padding: { x: density(kit, "row/padding-x"), y: zero },
          height: density(kit, "row/height"),
          radius: none,
          fillWidth: true,
        },
        0
      );
      // Every cell starts row/padding-top below the row's top, so the labels share one line.
      setNum(main, "paddingTop", density(kit, "row/padding-top"));
      const cells: Record<string, FrameNode> = {};
      for (const [i, col] of COLUMNS.entries()) {
        const padding: Num = col.tight ? space(kit, "space/4") : density(kit, "row/cell-padding-x");
        cells[col.name] = ensureFrame(
          main,
          col.name,
          { align: col.align, gap: zero, padding: { x: padding, y: zero }, radius: none, ...(col.width ? { width: col.width } : { fillWidth: true }) },
          i
        );
      }

      // Fund and Position: every mode.
      const fundName = await ensureText(kit, cells.Fund, "Fund name", defaultText(NAME, "Fund name"), "Label", muted, 0);
      truncate(fundName, { fill: true });
      const symbol = await ensureText(kit, cells.Fund, "Symbol", defaultText(NAME, "Symbol"), "Body-strong", "text/primary", 1);
      prune(cells.Fund, [fundName, symbol]);
      const shares = await ensureText(kit, cells.Position, "Shares", defaultText(NAME, "Shares"), "Eyebrow", muted, 0);
      const balance = await ensureText(kit, cells.Position, "Balance", defaultText(NAME, "Balance"), "Body-strong-numeric", "text/primary", 1);
      figure(shares);
      figure(balance);
      prune(cells.Position, [shares, balance]);

      // A labeled cell: its eyebrow label over a value, or nothing in inactive rows.
      const labeled = async (cell: string, value: string, style: string, ink: string, chars: string): Promise<SceneNode[] | null> => {
        if (inactive) {
          prune(cells[cell], []);
          return null;
        }
        const label = await ensureText(kit, cells[cell], "Label", LABELS[cell], "Eyebrow", muted, 0);
        const text = await ensureText(kit, cells[cell], value, chars, style, ink, 1);
        figure(label);
        figure(text);
        return [label, text];
      };

      // Sell amount: the label always shows. In active rows the read-only amount is hidden by default and the Amount
      // input shown, each by its boolean (wire). The label used to be shown by Show read-only amount: in a file built
      // then, that reference is dropped here, before the label is shown.
      const sell = await labeled("Sell amount", "Value", "Body-strong-numeric", "text/primary", defaultText(NAME, "Sell amount"));
      if (sell && active) {
        const [label, value] = sell;
        unreferenceAt(comp, ["Main row", "Sell amount", "Label"], "visible");
        if (!label.visible) label.visible = true;
        if (value.visible) value.visible = false;
        const input = await ensureInstance(cells["Sell amount"], "Amount input", variantOf(deps.amountInput, { Unit: "dollars", Size: "sm", State: "default" }), 2);
        setProps(input, { Label: "Sell amount", "Show label": false, "Show helper": false });
        if (!input.isExposedInstance) input.isExposedInstance = true;
        prune(cells["Sell amount"], [...sell, input]);
      } else if (sell) {
        for (const layer of sell) if (!layer.visible) layer.visible = true;
        prune(cells["Sell amount"], sell);
      }

      // Sell all shares: active only.
      if (active) {
        const box = await ensureInstance(cells["Sell all shares"], "Checkbox", variantOf(deps.checkbox, { Checked: "false", State: "default" }), 0);
        setProps(box, { Label: "Sell all shares" });
        if (!box.isExposedInstance) box.isExposedInstance = true;
        prune(cells["Sell all shares"], [box]);
      } else prune(cells["Sell all shares"], []);

      // Cost basis: the label, then the method with an Edit link in active rows.
      if (inactive) prune(cells["Cost basis"], []);
      else {
        const label = await ensureText(kit, cells["Cost basis"], "Label", LABELS["Cost basis"], "Eyebrow", muted, 0);
        const row = ensureFrame(cells["Cost basis"], "Method row", { direction: "HORIZONTAL", align: "CENTER", gap: space(kit, "space/8"), padding: zero, radius: none }, 1);
        const method = await ensureText(kit, row, "Method", defaultText(NAME, "Method"), "Body-strong", active ? "text/primary" : "text/muted", 0);
        const keep: SceneNode[] = [method];
        if (active) {
          const edit = await ensureInstance(row, "Edit", variantOf(deps.button, { Kind: "link", Size: "sm", State: "default" }), 1);
          setProps(edit, { Label: "Edit" });
          keep.push(edit);
        }
        prune(row, keep);
        prune(cells["Cost basis"], [label, row]);
      }

      // The gains, the tax and the impact.
      for (const [cell, property] of Object.entries(FIGURES)) {
        const layers = await labeled(cell, "Value", "Body-strong-numeric", "text/primary", defaultText(NAME, property));
        if (layers) prune(cells[cell], layers);
      }
      const impact = await labeled("Impact", "Value", "Label-strong", IMPACT_INK[p["Impact status"]], defaultText(NAME, "Impact"));
      if (impact) prune(cells.Impact, impact);

      // Action: Sell (inactive) or Cancel (active).
      if (p.Mode === "automated") prune(cells.Action, []);
      else {
        const button = await ensureInstance(cells.Action, "Button", variantOf(deps.button, { Kind: "secondary", Size: "sm", State: "default" }), 0);
        setProps(button, { Label: inactive ? "Sell" : "Cancel" });
        prune(cells.Action, [button]);
      }
      prune(main, COLUMNS.map((c) => cells[c.name]));

      // The Details row: automated and active.
      if (inactive) return prune(comp, [main]);
      const details = await ensureInstance(comp, "Details row", variantOf(deps.detailsRow, { Expanded: "false", State: "default" }), 1);
      if (!details.isExposedInstance) details.isExposedInstance = true;
      if (details.layoutSizingHorizontal !== "FILL") details.layoutSizingHorizontal = "FILL";
      prune(comp, [main, details]);
    },

    wire(set: ComponentSetNode, variants: ComponentNode[]) {
      const keys = new Map<string, string>();
      for (const name of Object.keys(PATHS)) keys.set(name, defineProp(set, name));
      for (const comp of variants) {
        const active = comp.variantProperties?.Mode === "active";
        for (const [name, path] of Object.entries(PATHS)) {
          // Show read-only amount belongs to active rows; automated rows always show their amount.
          if (name === "Show read-only amount" && !active) continue;
          const field = name.startsWith("Show ") ? "visible" : "characters";
          referenceAt(comp, path, field, keys.get(name)!);
        }
      }
    },
  };
}
