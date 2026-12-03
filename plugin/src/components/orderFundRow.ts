// Data/Order fund row: Kind (header / row / total), 3 variants, from definitions/components.ts. Properties: Symbol, Fund
// name, Method, Amount, Est tax (text) and Show est tax (boolean, on). Its headings are definitions/words.ts's.
// One row of an order's fund table, the same on Review order, Order submitted and each transaction history entry: 800 wide
// (a number, not a width token: it fills the width it's given, so an instance is resized, as Notice's), its height the
// kind's (row/header-height, row/nested-height, row/totals-height: 36, 48, 40; Compact 32, 40, 36), its cells side by
// side with no gap, centered on its height, each row/cell-padding-x at its sides:
//   • header: surface/subtle between two stroke/1 border/default rules (top and bottom); each cell's "Label" in
//     Label-strong, text/primary: Fund, Method, Amount, Gain/loss, Est. tax (the figures' headings at the right).
//   • row: no fill, a stroke/1 border/subtle rule at its bottom. "Fund": vertical, "Symbol" drawn as Link md (Body-link,
//     text/link; in code a Link that reports a fund press) over "Fund name" (Caption, text/muted, truncating); "Method"
//     › "Value" (Body, text/muted); "Amount" › "Value" (Body-strong-numeric, text/primary); "Gain loss" › "Value", a
//     Data/Figure (medium: Body-strong-numeric), exposed, its direction gain or loss by the figure's sign (none by
//     default); "Est tax" › "Value" (Body-numeric, text/primary). Figures hug their text, never truncated.
//   • total: surface/muted, no rule. "Fund" › "Label" "Total" (Body-strong, text/primary); "Amount" › "Value"
//     (Body-strong-numeric); the other cells empty, so the columns line up.
// Columns: "Fund" fills the rest; "Method" 120, "Amount" 128, "Gain loss" 168 and "Est tax" 112 wide (the coded table's
// widths), named without a slash or a period. Show est tax shows the "Est tax" cell, in every kind. Every fill, stroke,
// padding, gap and radius is bound to a variable, as the angular/ CSS does.

import { Kit, color, density, space, configureFrame, truncate, untruncate } from "@mcasey10/foundry/plugin/core/helpers";
import { ComponentSetSpec, Props, combos, ensureFrame, ensureInstance, ensureText, prune, defineProp, variantAxes, variantOf } from "@mcasey10/foundry/plugin/core/ensure";
import { componentDef, defaultText } from "../../../definitions/components";
import { ORDER_FUND_HEADINGS, ORDER_TOTAL_LABEL } from "../../../definitions/words";
import { describe } from "../docs";
import { referenceAt } from "../layers";

const NAME = "Data/Order fund row";

/** The row's width in Figma: a picture's width, not a token (it fills the width it's given). */
export const ORDER_ROW_WIDTH = 800;

/** The columns, left to right: the cell's name, its heading, its width (none: fills the rest), and its alignment. */
export const ORDER_COLUMNS: { name: string; heading: string; width?: number; align: "MIN" | "MAX" }[] = [
  { name: "Fund", heading: ORDER_FUND_HEADINGS.fund, align: "MIN" },
  { name: "Method", heading: ORDER_FUND_HEADINGS.method, width: 120, align: "MIN" },
  { name: "Amount", heading: ORDER_FUND_HEADINGS.amount, width: 128, align: "MAX" },
  { name: "Gain loss", heading: ORDER_FUND_HEADINGS.gainLoss, width: 168, align: "MAX" },
  { name: "Est tax", heading: ORDER_FUND_HEADINGS.estTax, width: 112, align: "MAX" },
];

/** Each kind's height (a Density variable), fill and rule. The same tokens as angular/src/order-fund-row/order-fund-row.css. */
export const ORDER_ROW_KINDS: Record<string, { height: string; fill?: string; rule?: string; sides?: { top?: number; bottom?: number } }> = {
  header: { height: "row/header-height", fill: "surface/subtle", rule: "border/default", sides: { top: 1, bottom: 1 } },
  row: { height: "row/nested-height", rule: "border/subtle", sides: { bottom: 1 } },
  total: { height: "row/totals-height", fill: "surface/muted" },
};

/** Where each text property and the boolean are referenced, by kind, as layer paths (layers.ts). */
export const ORDER_ROW_PATHS: Record<string, Record<string, readonly string[]>> = {
  header: { "Show est tax": ["Est tax"] },
  row: {
    Symbol: ["Fund", "Symbol"], "Fund name": ["Fund", "Fund name"], Method: ["Method", "Value"], Amount: ["Amount", "Value"],
    "Est tax": ["Est tax", "Value"], "Show est tax": ["Est tax"],
  },
  total: { Amount: ["Amount", "Value"], "Show est tax": ["Est tax"] },
};

/** The sets the row nests. */
export interface OrderFundRowDeps {
  figure: ComponentSetNode;
}

export function orderFundRowSpec(kit: Kit, deps: OrderFundRowDeps): ComponentSetSpec {
  return {
    name: NAME,
    description: describe(NAME),
    variants: combos(variantAxes(NAME)),
    columnProp: "Kind",

    async build(comp: ComponentNode, p: Props) {
      const zero = space(kit, "space/0");
      const none = space(kit, "radius/none");
      const kind = ORDER_ROW_KINDS[p.Kind];
      configureFrame(comp, {
        direction: "HORIZONTAL",
        align: "CENTER",
        gap: zero,
        padding: zero,
        radius: none,
        width: ORDER_ROW_WIDTH,
        height: density(kit, kind.height),
        fill: kind.fill ? color(kit, kind.fill) : undefined,
        ...(kind.rule ? { stroke: color(kit, kind.rule), strokeSides: kind.sides } : {}),
      });

      const cells: FrameNode[] = [];
      for (const [i, col] of ORDER_COLUMNS.entries()) {
        const fundStack = p.Kind === "row" && col.name === "Fund";
        const cell = ensureFrame(
          comp,
          col.name,
          {
            direction: fundStack ? "VERTICAL" : "HORIZONTAL",
            align: fundStack ? "MIN" : "CENTER",
            justify: fundStack ? "CENTER" : col.align,
            gap: zero,
            padding: { x: density(kit, "row/cell-padding-x"), y: zero },
            radius: none,
            ...(col.width ? { width: col.width } : { fillWidth: true }),
          },
          i
        );
        const parts: SceneNode[] = [];
        if (p.Kind === "header") {
          const label = await ensureText(kit, cell, "Label", col.heading, "Label-strong", "text/primary", 0);
          if (col.align === "MAX") untruncate(label);
          else truncate(label, { fill: true });
          parts.push(label);
        } else if (p.Kind === "row") {
          if (col.name === "Fund") {
            const symbol = await ensureText(kit, cell, "Symbol", defaultText(NAME, "Symbol"), "Body-link", "text/link", 0);
            untruncate(symbol);
            const fundName = await ensureText(kit, cell, "Fund name", defaultText(NAME, "Fund name"), "Caption", "text/muted", 1);
            truncate(fundName, { fill: true });
            parts.push(symbol, fundName);
          } else if (col.name === "Gain loss") {
            const value = await ensureInstance(cell, "Value", variantOf(deps.figure, { Direction: "none", Size: "medium" }), 0);
            if (!value.isExposedInstance) value.isExposedInstance = true;
            parts.push(value);
          } else {
            const [style, ink, prop] =
              col.name === "Method" ? ["Body", "text/muted", "Method"] : col.name === "Amount" ? ["Body-strong-numeric", "text/primary", "Amount"] : ["Body-numeric", "text/primary", "Est tax"];
            const value = await ensureText(kit, cell, "Value", defaultText(NAME, prop), style, ink, 0);
            if (col.align === "MAX") untruncate(value);
            else truncate(value, { fill: true });
            parts.push(value);
          }
        } else if (col.name === "Fund") {
          const label = await ensureText(kit, cell, "Label", ORDER_TOTAL_LABEL, "Body-strong", "text/primary", 0);
          untruncate(label);
          parts.push(label);
        } else if (col.name === "Amount") {
          const value = await ensureText(kit, cell, "Value", defaultText(NAME, "Amount"), "Body-strong-numeric", "text/primary", 0);
          untruncate(value);
          parts.push(value);
        }
        prune(cell, parts);
        cells.push(cell);
      }
      prune(comp, cells);
    },

    wire(set: ComponentSetNode, variants: ComponentNode[]) {
      const keys = new Map<string, string>();
      for (const { name } of componentDef(NAME).properties) keys.set(name, defineProp(set, name));
      for (const comp of variants) {
        const kind = String(comp.name).replace("Kind=", "");
        for (const [name, path] of Object.entries(ORDER_ROW_PATHS[kind] ?? {})) {
          referenceAt(comp, path, name.startsWith("Show ") ? "visible" : "characters", keys.get(name)!);
        }
      }
    },
  };
}
