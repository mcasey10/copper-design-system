// Data/Summary banner: Account type (taxable / traditional IRA / Roth IRA), 3 variants, from definitions/components.ts.
// Properties: Sale total, Sale share, Tax bracket, Income tax rate, YTD short term, YTD long term, Est tax, Penalty
// (text), Show change, Show breakdown, Show why (boolean). The gains and the impact lines are Figures, nested and
// exposed: each one's value and direction are set on its instance.
// The sale's totals in one band, 1375 wide (the fund list's): status/info-surface, space/16 above and below and space/24
// at the sides, no radius. Its columns (definitions/banner.ts, by account type) share the width equally, each with
// space/12 at its sides and, from the second on, a 1px border/summary stroke on its left (stroke/1; decorative). Each
// column stacks, space/4 apart:
//   • "Label": the column's label (Eyebrow, text/muted-on-tint);
//   • "Value": a row size/32 tall (two 16 lines, the tallest value), its content at the top: the sale total (Title),
//     the rate (Body-strong; a Roth IRA's fixed "Tax-free (qualified)"), the year's realized gains (two lines, Label),
//     a Figure (large) for each gain or loss, the tax and the penalty (Heading), two Figures (small) for the impact;
//   • "Detail": a line size/16 tall: the sale's share of the portfolio (Label, text/muted-on-tint); "Link" Change (a
//     Controls/Link instance, sm, which hugs its 16 line; not in a Roth IRA) shown by Show change; "Trigger" Breakdown
//     under the tax, shown by Show breakdown, and Why? under the penalty, shown by Show why (each a Data/Expandable detail
//     instance, closed, its Label set, exposed so a designer can open it: the same 16-tall trigger the banner drew
//     itself before, Label and the chevron, space/4 apart, text/muted-on-tint); "Link" Target allocation (a Link
//     instance, sm); or empty. A file built before has each link as a text layer named "Link", and each trigger as a
//     frame named "Trigger": the instance replaces it.
// So 16 + 4 + 32 + 4 + 16 = 72 in every column, and the band 104. Labels share one line, values start on one line under
// them, details share a line. Figures are never truncated. Nothing follows the Density mode. Every fill, stroke,
// padding, gap and radius is bound to a variable, as the angular/ CSS does.

import { Kit, color, size, space, configureFrame, untruncate } from "@mcasey10/foundry/plugin/core/helpers";
import {
  ComponentSetSpec, Props, combos, ensureFrame, ensureInstance, ensureText, prune, defineProp, variantAxes, variantOf, setProps,
} from "@mcasey10/foundry/plugin/core/ensure";
import { componentDef, defaultText } from "../../../definitions/components";
import { BANNER_COLUMNS, ROTH_TAX_STATUS, type BannerAccount } from "../../../definitions/banner";
import { describe } from "../docs";
import { referenceAt } from "../layers";
import { ROW_WIDTH } from "./detailsRow";

const NAME = "Data/Summary banner";

/** Each text property's layer path, by the column that holds it ("Tax rate" by account type, below). */
const TEXTS: Record<string, string[]> = {
  "Sale total": ["Sale total", "Value", "Text"],
  "Sale share": ["Sale total", "Detail", "Text"],
  "YTD short term": ["YTD realized", "Value", "Line 1"],
  "YTD long term": ["YTD realized", "Value", "Line 2"],
  "Est tax": ["Tax", "Value", "Text"],
  Penalty: ["Penalty", "Value", "Text"],
};

/** Each boolean's layer path: the layer it shows. */
const SHOWS: Record<string, string[]> = {
  "Show change": ["Tax rate", "Detail", "Link"],
  "Show breakdown": ["Tax", "Detail", "Trigger"],
  "Show why": ["Penalty", "Detail", "Trigger"],
};

/** The libraries' sets the banner nests. */
export interface SummaryBannerDeps {
  figure: ComponentSetNode;
  link: ComponentSetNode;
  expandableDetail: ComponentSetNode;
}

export function summaryBannerSpec(kit: Kit, deps: SummaryBannerDeps): ComponentSetSpec {
  return {
    name: NAME,
    description: describe(NAME),
    variants: combos(variantAxes(NAME)),
    columnProp: "Account type",

    async build(comp: ComponentNode, p: Props) {
      const zero = space(kit, "space/0");
      const none = space(kit, "radius/none");
      const account = p["Account type"] as BannerAccount;
      configureFrame(comp, {
        direction: "HORIZONTAL",
        align: "MIN",
        gap: zero,
        padding: { x: space(kit, "space/24"), y: space(kit, "space/16") },
        radius: none,
        width: ROW_WIDTH,
        fill: color(kit, "status/info-surface"),
      });

      const columns: FrameNode[] = [];
      for (const [i, col] of BANNER_COLUMNS[account].entries()) {
        const column = ensureFrame(
          comp,
          col.key,
          {
            gap: space(kit, "space/4"),
            padding: { x: space(kit, "space/12"), y: zero },
            radius: none,
            fillWidth: true,
            ...(i ? { stroke: color(kit, "border/summary"), strokeSides: { left: 1 } } : {}),
          },
          i
        );
        if (!i && column.strokes.length) column.strokes = [];
        const label = await ensureText(kit, column, "Label", col.label, "Eyebrow", "text/muted-on-tint", 0);
        untruncate(label);
        const value = ensureFrame(column, "Value", { gap: zero, padding: zero, radius: none, height: size(kit, "size/32"), fillWidth: true }, 1);
        const detail = ensureFrame(column, "Detail", { direction: "HORIZONTAL", align: "MIN", gap: zero, padding: zero, radius: none, height: size(kit, "size/16"), fillWidth: true }, 2);

        const text = async (parent: FrameNode, name: string, chars: string, style: string, ink: string, index: number) => {
          const t = await ensureText(kit, parent, name, chars, style, ink, index);
          untruncate(t);
          return t;
        };
        const figure = async (name: string, figureSize: string, index: number) => {
          const f = await ensureInstance(value, name, variantOf(deps.figure, { Direction: "none", Size: figureSize }), index);
          if (!f.isExposedInstance) f.isExposedInstance = true;
          return f;
        };
        const link = async (words: string) => {
          const l = await ensureInstance(detail, "Link", variantOf(deps.link, { Size: "sm", State: "default" }), 0);
          setProps(l, { Label: words });
          return l;
        };
        const trigger = async (words: string) => {
          const t = await ensureInstance(detail, "Trigger", variantOf(deps.expandableDetail, { Expanded: "false", State: "default" }), 0);
          setProps(t, { Label: words });
          if (!t.isExposedInstance) t.isExposedInstance = true;
          return t;
        };

        let values: SceneNode[] = [];
        let details: SceneNode[] = [];
        switch (col.key) {
          case "Sale total":
            values = [await text(value, "Text", defaultText(NAME, "Sale total"), "Title", "text/primary", 0)];
            details = [await text(detail, "Text", defaultText(NAME, "Sale share"), "Label", "text/muted-on-tint", 0)];
            break;
          case "Tax rate": {
            const words = account === "Roth IRA" ? ROTH_TAX_STATUS : defaultText(NAME, account === "traditional IRA" ? "Income tax rate" : "Tax bracket");
            values = [await text(value, "Text", words, "Body-strong", "text/primary", 0)];
            if (account !== "Roth IRA") details = [await link("Change")];
            break;
          }
          case "YTD realized":
            values = [
              await text(value, "Line 1", defaultText(NAME, "YTD short term"), "Label", "text/primary", 0),
              await text(value, "Line 2", defaultText(NAME, "YTD long term"), "Label", "text/primary", 1),
            ];
            break;
          case "Short term gains":
          case "Long term gains":
          case "Gain loss":
            values = [await figure("Figure", "large", 0)];
            break;
          case "Tax":
            values = [await text(value, "Text", defaultText(NAME, "Est tax"), "Heading", "text/primary", 0)];
            details = [await trigger("Breakdown")];
            break;
          case "Penalty":
            values = [await text(value, "Text", defaultText(NAME, "Penalty"), "Heading", "text/primary", 0)];
            details = [await trigger("Why?")];
            break;
          case "Impact":
            values = [await figure("Line 1", "small", 0), await figure("Line 2", "small", 1)];
            details = [await link("Target allocation")];
            break;
        }
        prune(value, values);
        prune(detail, details);
        prune(column, [label, value, detail]);
        columns.push(column);
      }
      prune(comp, columns);
    },

    wire(set: ComponentSetNode, variants: ComponentNode[]) {
      const keys = new Map<string, string>();
      // In the definition's order, as Figma lists them.
      for (const prop of componentDef(NAME).properties) keys.set(prop.name, defineProp(set, prop.name));
      for (const comp of variants) {
        const account = comp.variantProperties?.["Account type"];
        for (const [name, path] of Object.entries(TEXTS)) referenceAt(comp, path, "characters", keys.get(name)!);
        if (account === "taxable") referenceAt(comp, ["Tax rate", "Value", "Text"], "characters", keys.get("Tax bracket")!);
        if (account === "traditional IRA") referenceAt(comp, ["Tax rate", "Value", "Text"], "characters", keys.get("Income tax rate")!);
        for (const [name, path] of Object.entries(SHOWS)) referenceAt(comp, path, "visible", keys.get(name)!);
      }
    },
  };
}
