// Data/Lot detail row: Notice (none / hold-period) × Direction (gain / loss), 4 variants, from definitions/components.ts.
// Properties: Shares to sell, Shares owned, Total cost, Est gain loss, Per share, Est proceeds, Date acquired, Notice title
// and Notice text (text), Show shares input and Show read-only shares (boolean).
// One tax lot, 1342 wide (a Details row's lot details: 1375 less the 32 indent and the 1px rule), with no fill of its own
// (the inset panel shows through) and a 1px border/subtle divider at the bottom (stroke/1); then:
//   • "Main row": row/nested-height tall (48 / 40), row/padding-x at the sides; seven cells (COLUMNS), each with
//     row/cell-padding-x at its sides and a "Content" row as tall as the Amount input (field/height-sm, 28 in both
//     densities) whose value is centered in it. The content rows are centered in the main row, so every value's text,
//     the field's text, the checkbox and the arrow share one line. Widths are fixed sizes on the 8px grid, the same in
//     both densities; Date acquired takes the rest. Figure cells are right-aligned; Shares to sell and Date acquired
//     left.
//   • "Notice" (hold-period only): at least row/details-height tall, row/padding-x at its sides and a "Line" with
//     row/cell-padding-x at its sides, so the clock starts where the cells' content does: the clock (status/warning-icon),
//     the title (Body-strong) and the sentence (Label, wraps), space/8 apart. A hold-period row also takes
//     status/warning-surface and an "Accent" bar down its left edge: an absolutely positioned layer (it never moves the
//     content) whose left stroke is stroke/accent wide in status/warning-accent.
// What each cell holds:
//   Shares to sell  an Amount input (shares, sm, no label or helper) and a Checkbox "All", both exposed and shown by Show
//                   shares input (default on); or "Read-only shares", a frame the field's width (size/120) holding the
//                   shares as text (Body-strong-numeric) right-aligned with field/padding-x, so its digits sit where the
//                   field's do, shown by Show read-only shares (default off): one or the other
//   Shares owned, Total cost, Est proceeds   the figure (Label-numeric, text/primary)
//   Est gain loss   the arrow (arrow-up or arrow-down by Direction) and the figure (Label-strong-numeric), both in
//                   finance/gain or finance/loss; the sign is in the text, so color is never the only sign
//   Per share       the signed figure (Label-numeric, text/muted-on-tint: the row sits on a tint)
//   Date acquired   the date (Label, text/primary)
// Text properties reference only the component's own layers, and booleans a nested instance whole (layers.ts). Every
// fill, stroke, padding, gap and radius is bound to a variable, as the angular/ CSS does.

import {
  Kit, Num, color, density, size, space, setNum, bindStroke, bindRadius, configureFrame, untruncate, pluginKey,
} from "@mcasey10/foundry/plugin/core/helpers";
import {
  ComponentSetSpec, Props, combos, ensureFrame, ensureInstance, ensureText, prune, defineProp, variantAxes, variantOf, setProps,
} from "@mcasey10/foundry/plugin/core/ensure";
import { componentDef, defaultText } from "../../../definitions/components";
import { describe } from "../docs";
import { ensureGlyph } from "../glyph";
import { referenceAt } from "../layers";
import { ROW_WIDTH } from "./detailsRow";

const NAME = "Data/Lot detail row";

/** A lot table's width: a Details row's lot details, 1375 less the slot's 32 indent and its 1px rule. */
export const LOT_WIDTH = ROW_WIDTH - 32 - 1;

/**
 * The lot table's columns, left to right: the layer name, the heading's words, the width (none: takes the rest) and the
 * alignment. Shared by the Lot detail header and the Lot detail row, so the headings sit over their values.
 */
export const LOT_COLUMNS: { name: string; heading: string; width?: number; align: "MIN" | "MAX" }[] = [
  { name: "Shares to sell", heading: "Shares to sell", width: 192, align: "MIN" },
  { name: "Shares owned", heading: "Shares owned", width: 216, align: "MAX" },
  { name: "Total cost", heading: "Total cost", width: 208, align: "MAX" },
  { name: "Est gain loss", heading: "Est. gain/loss", width: 184, align: "MAX" },
  { name: "Per share", heading: "Per share", width: 120, align: "MAX" },
  { name: "Est proceeds", heading: "Est. available proceeds", width: 192, align: "MAX" },
  { name: "Date acquired", heading: "Date acquired", align: "MIN" },
];

/** The color of the gain/loss figure and its arrow, by Direction. The same tokens as angular/src/lot-detail-row/lot-detail-row.css. */
const DIRECTION_INK: Record<string, string> = { gain: "finance/gain", loss: "finance/loss" };

/** Where each text property and boolean is referenced, as layer paths (layers.ts). */
export const LOT_PATHS = {
  "Shares to sell": ["Main row", "Shares to sell", "Content", "Read-only shares", "Value"],
  "Shares owned": ["Main row", "Shares owned", "Content", "Value"],
  "Total cost": ["Main row", "Total cost", "Content", "Value"],
  "Est gain loss": ["Main row", "Est gain loss", "Content", "Value"],
  "Per share": ["Main row", "Per share", "Content", "Value"],
  "Est proceeds": ["Main row", "Est proceeds", "Content", "Value"],
  "Date acquired": ["Main row", "Date acquired", "Content", "Value"],
  "Notice title": ["Notice", "Line", "Title"],
  "Notice text": ["Notice", "Line", "Text"],
  "Show read-only shares": ["Main row", "Shares to sell", "Content", "Read-only shares"],
} as const;

/** Show shares input shows two nested instances whole: the field and All. */
export const SHARES_INPUT_PATHS = [
  ["Main row", "Shares to sell", "Content", "Amount input"],
  ["Main row", "Shares to sell", "Content", "Checkbox"],
] as const;

/** The libraries' sets the row nests. */
export interface LotDetailRowDeps {
  amountInput: ComponentSetNode;
  checkbox: ComponentSetNode;
}

/** A figure: right-aligned, hugging, never truncated. */
function figure(t: TextNode) {
  untruncate(t);
  if (t.textAlignHorizontal !== "RIGHT") t.textAlignHorizontal = "RIGHT";
}

/** The hold-period bar: absolutely positioned on the row's left edge, full height, its left stroke stroke/accent wide. */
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
  if (bar.width !== 4 || bar.height !== comp.height) bar.resize(4, comp.height);
  if (bar.x !== 0) bar.x = 0;
  if (bar.y !== 0) bar.y = 0;
  if (bar.constraints.horizontal !== "MIN" || bar.constraints.vertical !== "STRETCH") bar.constraints = { horizontal: "MIN", vertical: "STRETCH" };
  if (comp.children.indexOf(bar) !== comp.children.length - 1) comp.appendChild(bar);
  return bar;
}

export function lotDetailRowSpec(kit: Kit, deps: LotDetailRowDeps): ComponentSetSpec {
  return {
    name: NAME,
    description: describe(NAME),
    variants: combos(variantAxes(NAME)),
    columnProp: "Direction",

    async build(comp: ComponentNode, p: Props) {
      const zero = space(kit, "space/0");
      const none = space(kit, "radius/none");
      const hold = p.Notice === "hold-period";
      const ink = DIRECTION_INK[p.Direction];
      configureFrame(comp, {
        gap: zero,
        padding: zero,
        radius: none,
        width: LOT_WIDTH,
        ...(hold ? { fill: color(kit, "status/warning-surface") } : {}),
        stroke: color(kit, "border/subtle"),
        strokeSides: { bottom: 1 },
      });

      const main = ensureFrame(
        comp,
        "Main row",
        {
          direction: "HORIZONTAL",
          align: "CENTER",
          gap: zero,
          padding: { x: density(kit, "row/padding-x"), y: zero },
          height: density(kit, "row/nested-height"),
          radius: none,
          fillWidth: true,
        },
        0
      );

      /** A cell and its content row (field/height-sm tall, its value centered), aligned as its column. */
      const cells: Record<string, FrameNode> = {};
      const contents: Record<string, FrameNode> = {};
      for (const [i, col] of LOT_COLUMNS.entries()) {
        const cell = ensureFrame(
          main,
          col.name,
          { align: col.align, gap: zero, padding: { x: density(kit, "row/cell-padding-x"), y: zero }, radius: none, ...(col.width ? { width: col.width } : { fillWidth: true }) },
          i
        );
        const gap: Num = col.name === "Shares to sell" ? space(kit, "space/8") : col.name === "Est gain loss" ? space(kit, "space/4") : zero;
        const content = ensureFrame(
          cell,
          "Content",
          { direction: "HORIZONTAL", align: "CENTER", justify: col.align, gap, padding: zero, radius: none, height: density(kit, "field/height-sm"), fillWidth: true },
          0
        );
        prune(cell, [content]);
        cells[col.name] = cell;
        contents[col.name] = content;
      }

      // Shares to sell: the field and All, or the read-only shares (hidden by default).
      const shares = contents["Shares to sell"];
      const input = await ensureInstance(shares, "Amount input", variantOf(deps.amountInput, { Unit: "shares", Size: "sm", State: "default" }), 0);
      setProps(input, { Label: "Shares to sell", Value: "0.000", "Show label": false, "Show helper": false });
      if (!input.isExposedInstance) input.isExposedInstance = true;
      const box = await ensureInstance(shares, "Checkbox", variantOf(deps.checkbox, { Size: "md", Checked: "false", State: "default" }), 1);
      setProps(box, { Label: "All" });
      if (!box.isExposedInstance) box.isExposedInstance = true;
      const readOnly = ensureFrame(
        shares,
        "Read-only shares",
        { direction: "HORIZONTAL", align: "CENTER", justify: "MAX", gap: zero, padding: { x: density(kit, "field/padding-x"), y: zero }, radius: none, width: size(kit, "size/120") },
        2
      );
      const readOnlyValue = await ensureText(kit, readOnly, "Value", defaultText(NAME, "Shares to sell"), "Body-strong-numeric", "text/primary", 0);
      figure(readOnlyValue);
      prune(readOnly, [readOnlyValue]);
      if (readOnly.visible) readOnly.visible = false;
      prune(shares, [input, box, readOnly]);

      // The figures and the date.
      const plain = async (cell: string, style: string, ink: string) => {
        const value = await ensureText(kit, contents[cell], "Value", defaultText(NAME, cell), style, ink, 0);
        if (cell !== "Date acquired") figure(value);
        else untruncate(value);
        prune(contents[cell], [value]);
      };
      await plain("Shares owned", "Label-numeric", "text/primary");
      await plain("Total cost", "Label-numeric", "text/primary");
      await plain("Per share", "Label-numeric", "text/muted-on-tint");
      await plain("Est proceeds", "Label-numeric", "text/primary");
      await plain("Date acquired", "Label", "text/primary");

      // Est gain loss: the arrow and the figure, in the direction's color.
      const gain = contents["Est gain loss"];
      const arrow = ensureGlyph(kit, gain, "Arrow", p.Direction === "gain" ? "arrow-up" : "arrow-down", ink, 0);
      const gainValue = await ensureText(kit, gain, "Value", defaultText(NAME, "Est gain loss"), "Label-strong-numeric", ink, 1);
      figure(gainValue);
      prune(gain, [arrow, gainValue]);
      prune(main, LOT_COLUMNS.map((c) => cells[c.name]));

      // The notice line and the bar: hold-period only.
      if (!hold) return prune(comp, [main]);
      const notice = ensureFrame(
        comp,
        "Notice",
        { direction: "HORIZONTAL", align: "CENTER", gap: zero, padding: { x: density(kit, "row/padding-x"), y: zero }, radius: none, fillWidth: true },
        1
      );
      setNum(notice, "minHeight", density(kit, "row/details-height"));
      const line = ensureFrame(
        notice,
        "Line",
        { direction: "HORIZONTAL", align: "CENTER", gap: space(kit, "space/8"), padding: { x: density(kit, "row/cell-padding-x"), y: zero }, radius: none, fillWidth: true },
        0
      );
      const icon = ensureGlyph(kit, line, "Icon", "clock", "status/warning-icon", 0);
      const title = await ensureText(kit, line, "Title", defaultText(NAME, "Notice title"), "Body-strong", "text/primary", 1);
      untruncate(title);
      const sentence = await ensureText(kit, line, "Text", defaultText(NAME, "Notice text"), "Label", "text/primary", 2);
      // The sentence fills the rest of the line and wraps; the line grows.
      if (sentence.layoutSizingHorizontal !== "FILL") sentence.layoutSizingHorizontal = "FILL";
      if (sentence.textAutoResize !== "HEIGHT") sentence.textAutoResize = "HEIGHT";
      prune(line, [icon, title, sentence]);
      prune(notice, [line]);
      const bar = ensureAccent(kit, comp);
      prune(comp, [main, notice, bar]);
    },

    wire(set: ComponentSetNode, variants: ComponentNode[]) {
      // In the definitions' order, so Figma's properties panel lists them as the definitions do.
      const keys = new Map<string, string>();
      for (const { name } of componentDef(NAME).properties) keys.set(name, defineProp(set, name));
      for (const comp of variants) {
        const hold = comp.variantProperties?.Notice === "hold-period";
        for (const [name, path] of Object.entries(LOT_PATHS)) {
          // The notice's words belong to hold-period rows; the others have no notice line.
          if (name.startsWith("Notice ") && !hold) continue;
          referenceAt(comp, path, name.startsWith("Show ") ? "visible" : "characters", keys.get(name)!);
        }
        for (const path of SHARES_INPUT_PATHS) referenceAt(comp, path, "visible", keys.get("Show shares input")!);
      }
    },
  };
}
