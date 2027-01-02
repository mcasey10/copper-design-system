// Data/Fund row: Mode (automated / active / inactive), 3 variants, from definitions/components.ts. Properties: Fund
// name, Symbol, Shares, Balance, Sell amount, Method, Est tax (text), Show sell amount input, Show read-only amount and
// Show details row (boolean). The estimated gains and the Impact are Figures, nested and exposed: each one's value and
// direction are set on its instance.
// One fund the user holds, 1375 wide: surface/raised (inactive: surface/muted) with a 1px border/subtle divider at the
// bottom (stroke/1); then:
//   • "Main row": row/height tall with row/padding-x at the sides, row/padding-top above and row/padding-bottom below
//     (Density); ten cells, each filling the row's height, with row/cell-padding-x at its sides (the sell amount
//     space/4). In every cell but Action the label is pinned to the top and the value sits in a "Content" row as tall
//     as the Amount input (field/height-sm, 28 in both densities), centered in it, so every value's text, the input's
//     text and the checkbox share one line (12 + 16 + 28 + 8 = 64; 2 + 16 + 28 + 2 = 48). Sell all shares has no
//     label: its content row sits at the bottom, on the same line. Action's button is centered in the cell. Widths are
//     fixed sizes on the 8px grid, the same in both densities (COLUMNS); "Action" takes the rest. Figure cells
//     (Position, Sell amount, the gains, Tax, Impact) and Action are right-aligned; the others left-aligned.
//   • "Details row" (automated and active): a Details row, exposed, filling the width; Show details row shows it.
// What each Mode shows, cell by cell:
//   Fund       fund name (Label, text/muted, truncates) over the symbol, drawn as Link md (Body-link, text/link), as
//              in the Scenario card: in code a Link that reports a fund press                    every mode
//   Position   shares (Eyebrow, text/muted) over the balance (Body-strong-numeric)           every mode
//   Sell amount  "Sell amount" (Eyebrow), always, over Sell amount (Body-strong-numeric) in automated rows; in active
//              rows over the read-only amount, shown by Show read-only amount (default off), and an Amount input
//              (dollars, sm, no label or helper), exposed, shown by Show sell amount input (default on): one or the
//              other, as a Figma boolean can only show a layer, never hide one and show another
//   Sell all shares  active: a Checkbox, "Sell all shares", exposed
//   Cost basis "Cost basis method" (Eyebrow) over the method (Body-strong; text/muted in automated), with an "Edit" link
//              button in active                                                                  automated, active
//   Short term gains, Long term gains  a label (Eyebrow) over a Figure (medium: Body-strong-numeric), exposed, its
//              direction gain or loss by the figure's sign (none by default)                     automated, active
//   Tax        a label (Eyebrow) over the tax (Body-strong-numeric)                              automated, active
//   Impact     "Impact" (Eyebrow) over a Figure (small: Label-strong), exposed, its direction toward or away from the
//              target allocation (none by default)                                               automated, active
//   Action     a secondary sm Button: "Sell" (inactive) or "Cancel" (active)
// The set had an Impact status axis (neutral / toward / away) before the Figures: its neutral variants are renamed in
// place ("Mode=automated, Impact status=neutral" → "Mode=automated"), its toward and away variants and the three text
// properties the Figures replaced (Est short term gains, Est long term gains, Impact) are removed, each logged.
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
import { updated } from "@mcasey10/foundry/plugin/core/log";
import { logPrefix } from "@mcasey10/foundry/plugin/core/setup";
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
  "Cost basis": "Cost basis method", // the full label, as the cell has room; narrower places say "Method" (words.ts)
  "Short term gains": "Est. ST gains",
  "Long term gains": "Est. LT gains",
  Tax: "Est. tax",
  Impact: "Impact",
};

/** The cells that hold a Figure, and its Size. */
export const FIGURE_CELLS: Record<string, string> = { "Short term gains": "medium", "Long term gains": "medium", Impact: "small" };

/** The text properties the Figures replaced, removed from a set built before them. */
const REMOVED_PROPERTIES = ["Est short term gains", "Est long term gains", "Impact"];

/**
 * Removes the variants of the Impact status axis that has no place in the spec any more (toward and away; the neutral
 * ones are renamed in place by legacyVariantName). Called before the set is updated. Each removal is counted as an
 * update and printed on the console (the run report lists only what it created).
 */
export function dropImpactStatusVariants(page: PageNode) {
  const set = page.findOne((n) => n.type === "COMPONENT_SET" && n.name === NAME) as ComponentSetNode | null;
  for (const variant of set ? [...set.children] : []) {
    if (/Impact status=(toward|away)/.test(variant.name)) {
      const what = `Removed variant ${NAME} / ${variant.name} (the Impact status axis is now the Impact Figure's direction)`;
      updated(what);
      console.log(`${logPrefix()} ${what}`);
      variant.remove();
    }
  }
}

/** Where each text property and boolean is referenced, as layer paths (layers.ts). */
export const PATHS = {
  "Fund name": ["Main row", "Fund", "Fund name"],
  Symbol: ["Main row", "Fund", "Content", "Symbol"],
  Shares: ["Main row", "Position", "Shares"],
  Balance: ["Main row", "Position", "Content", "Balance"],
  "Sell amount": ["Main row", "Sell amount", "Content", "Value"],
  Method: ["Main row", "Cost basis", "Content", "Method"],
  "Est tax": ["Main row", "Tax", "Content", "Value"],
  "Show sell amount input": ["Main row", "Sell amount", "Content", "Amount input"],
  "Show read-only amount": ["Main row", "Sell amount", "Content", "Value"],
  "Show details row": ["Details row"],
} as const;

/** The libraries' sets the Fund row nests. */
export interface FundRowDeps {
  checkbox: ComponentSetNode;
  amountInput: ComponentSetNode;
  button: ComponentSetNode;
  detailsRow: ComponentSetNode;
  figure: ComponentSetNode;
}

/**
 * Moves the cell's own layers with these names into its content row. A layer keeps its ID when it moves, so its
 * property reference and every instance's override go with it (a file built before the content rows has them in the
 * cell).
 */
function adopt(cell: FrameNode, content: FrameNode, names: string[]) {
  for (const layer of [...cell.children]) if (layer !== content && names.indexOf(layer.name) >= 0) content.appendChild(layer);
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
    // Before the Figures: Mode × Impact status; the neutral variants become the three.
    legacyVariantName: (p: Props) => `Mode=${p.Mode}, Impact status=neutral`,
    columnProp: "Mode",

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
      // The cells fill the height between row/padding-top and row/padding-bottom: a label (16) over a content row (28).
      setNum(main, "paddingTop", density(kit, "row/padding-top"));
      setNum(main, "paddingBottom", density(kit, "row/padding-bottom"));
      const cells: Record<string, FrameNode> = {};
      for (const [i, col] of COLUMNS.entries()) {
        const padding: Num = col.tight ? space(kit, "space/4") : density(kit, "row/cell-padding-x");
        // The label at the top and the content row at the bottom (Auto spacing); Sell all shares, with no label, puts
        // its content row at the bottom too; Action centers its button.
        const justify = col.name === "Action" ? "CENTER" : col.name === "Sell all shares" ? "MAX" : "SPACE_BETWEEN";
        const cell = ensureFrame(
          main,
          col.name,
          { align: col.align, justify, gap: zero, padding: { x: padding, y: zero }, radius: none, ...(col.width ? { width: col.width } : { fillWidth: true }) },
          i
        );
        if (cell.layoutSizingVertical !== "FILL") cell.layoutSizingVertical = "FILL";
        cells[col.name] = cell;
      }

      /** A cell's content row: field/height-sm tall, filling the cell's width, its value centered vertically. */
      const contentRow = (cell: string, index: number, gap: Num = zero): FrameNode => {
        const col = COLUMNS.find((c) => c.name === cell)!;
        const height = density(kit, "field/height-sm");
        return ensureFrame(cells[cell], "Content", { direction: "HORIZONTAL", align: "CENTER", justify: col.align, gap, padding: zero, radius: none, height, fillWidth: true }, index);
      };

      // Fund and Position: every mode.
      const fundName = await ensureText(kit, cells.Fund, "Fund name", defaultText(NAME, "Fund name"), "Label", muted, 0);
      truncate(fundName, { fill: true });
      const fundContent = contentRow("Fund", 1);
      adopt(cells.Fund, fundContent, ["Symbol"]);
      // The symbol drawn as Link md (Body-link, text/link): its own layer, so the Symbol property still references it.
      const symbol = await ensureText(kit, fundContent, "Symbol", defaultText(NAME, "Symbol"), "Body-link", "text/link", 0);
      prune(fundContent, [symbol]);
      prune(cells.Fund, [fundName, fundContent]);
      const shares = await ensureText(kit, cells.Position, "Shares", defaultText(NAME, "Shares"), "Eyebrow", muted, 0);
      const positionContent = contentRow("Position", 1);
      adopt(cells.Position, positionContent, ["Balance"]);
      const balance = await ensureText(kit, positionContent, "Balance", defaultText(NAME, "Balance"), "Body-strong-numeric", "text/primary", 0);
      figure(shares);
      figure(balance);
      prune(positionContent, [balance]);
      prune(cells.Position, [shares, positionContent]);

      // A labeled cell: its eyebrow label over its content row, which holds the value; nothing in inactive rows.
      const labeled = async (cell: string, value: string, style: string, ink: string, chars: string, also: string[] = []) => {
        if (inactive) {
          prune(cells[cell], []);
          return null;
        }
        const label = await ensureText(kit, cells[cell], "Label", LABELS[cell], "Eyebrow", muted, 0);
        const content = contentRow(cell, 1);
        adopt(cells[cell], content, [value, ...also]);
        const text = await ensureText(kit, content, value, chars, style, ink, 0);
        figure(label);
        figure(text);
        prune(cells[cell], [label, content]);
        return { label, content, text };
      };

      // Sell amount: the label always shows. In active rows the read-only amount is hidden by default and the Amount
      // input shown, each by its boolean (wire). The label used to be shown by Show read-only amount: in a file built
      // then, that reference is dropped here, before the label is shown.
      const sell = await labeled("Sell amount", "Value", "Body-strong-numeric", "text/primary", defaultText(NAME, "Sell amount"), ["Amount input"]);
      if (sell && active) {
        const { label, content, text: value } = sell;
        unreferenceAt(comp, ["Main row", "Sell amount", "Label"], "visible");
        if (!label.visible) label.visible = true;
        if (value.visible) value.visible = false;
        const input = await ensureInstance(content, "Amount input", variantOf(deps.amountInput, { Unit: "dollars", Size: "sm", State: "default" }), 1);
        setProps(input, { Label: "Sell amount", "Show label": false, "Show helper": false });
        if (!input.isExposedInstance) input.isExposedInstance = true;
        prune(content, [value, input]);
      } else if (sell) {
        for (const layer of [sell.label, sell.text]) if (!layer.visible) layer.visible = true;
        prune(sell.content, [sell.text]);
      }

      // Sell all shares: active only, its content row on the same line as the others.
      if (active) {
        const content = contentRow("Sell all shares", 0);
        adopt(cells["Sell all shares"], content, ["Checkbox"]);
        const box = await ensureInstance(content, "Checkbox", variantOf(deps.checkbox, { Size: "md", Checked: "false", State: "default" }), 0);
        setProps(box, { Label: "Sell all shares" });
        if (!box.isExposedInstance) box.isExposedInstance = true;
        prune(content, [box]);
        prune(cells["Sell all shares"], [content]);
      } else prune(cells["Sell all shares"], []);

      // Cost basis: the label, then the method with an Edit link in active rows, in its content row (built as "Method
      // row" before: renamed in place, so it keeps its ID).
      if (inactive) prune(cells["Cost basis"], []);
      else {
        const label = await ensureText(kit, cells["Cost basis"], "Label", LABELS["Cost basis"], "Eyebrow", muted, 0);
        const old = cells["Cost basis"].children.find((c) => c.type === "FRAME" && c.name === "Method row");
        if (old && !cells["Cost basis"].children.some((c) => c.name === "Content")) old.name = "Content";
        const row = contentRow("Cost basis", 1, space(kit, "space/8"));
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

      // The tax, a text property; the gains and the impact, Figures, exposed (direction none by default).
      const tax = await labeled("Tax", "Value", "Body-strong-numeric", "text/primary", defaultText(NAME, "Est tax"));
      if (tax) prune(tax.content, [tax.text]);
      for (const [cell, size] of Object.entries(FIGURE_CELLS)) {
        if (inactive) {
          prune(cells[cell], []);
          continue;
        }
        const label = await ensureText(kit, cells[cell], "Label", LABELS[cell], "Eyebrow", muted, 0);
        figure(label);
        const content = contentRow(cell, 1);
        const value = await ensureInstance(content, "Value", variantOf(deps.figure, { Direction: "none", Size: size }), 0);
        if (!value.isExposedInstance) value.isExposedInstance = true;
        prune(content, [value]);
        prune(cells[cell], [label, content]);
      }

      // Action: Sell (inactive) or Cancel (active), right-aligned and centered in the cell.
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
      for (const key of Object.keys(set.componentPropertyDefinitions)) {
        if (REMOVED_PROPERTIES.indexOf(key.split("#")[0]) >= 0) {
          set.deleteComponentProperty(key);
          const what = `Removed property ${NAME} / ${key.split("#")[0]} (now the Figure's Value)`;
          updated(what);
          console.log(`${logPrefix()} ${what}`);
        }
      }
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
