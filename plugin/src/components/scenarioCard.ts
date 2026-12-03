// Data/Scenario card: Mode (automated / manual), 2 variants, from definitions/components.ts. Properties: Name, Account
// name and Account number (text) and Funds (a slot). Its words and lines are definitions/scenario.ts's; its figures
// definitions/sample.ts's.
// One scenario of a sale as a card, size/448 wide (bound; code fills the width it's given, with 448 its minimum),
// surface/raised, radius/md, clipping its content to its corners, a stroke/1 border/default edge on every side (inside,
// not counted in the layout, as code's border-box isn't), its parts stacked with no gap:
//   • "Header": horizontal, row/nested-height tall, its items centered on its height, space/8 between them, space/16 at
//     its sides, on surface/subtle over a stroke/1 border/subtle rule (bottom): "Name and account" (vertical, no gap,
//     filling the rest: "Name" (Body-strong, text/primary, truncating; Name references it) over "Account" (horizontal,
//     filling the width, space/4 between its texts, a space's width as in code: "Account name" (Label,
//     text/muted-on-tint, which passes on surface/subtle in both themes, filling the rest and truncating; Account name
//     references it) then "Account number" (the same style, hugging its words, never truncating; Account number
//     references it), so with too little room only the name shortens, as in code; with room the number sits at the
//     account's right end, where code puts it right after the name: Figma has no text that hugs its words and shrinks):
//     20 + 16, so 36, within Compact's 40), then "Badge" (a Data/Badge instance, exposed: automated info "System recommendation ·
//     Tax-first", manual neutral "Custom", Show icon off) and "Kebab menu" (a Controls/Kebab menu instance, closed,
//     exposed, so a designer can open it), both centered on the two lines.
//   • "Fund columns": row/details-height tall, space/16 at its sides, space/8 between its cells, centered: one cell per
//     column, each a frame holding its heading "Label" (Eyebrow, text/muted), named without a slash or a period: "Fund"
//     fills the rest; "Amount" 72, "Basis" (headed Method; the layer keeps its name) 48, "Short term" (ST G/L) 56, "Long
//     term" (LT G/L) 56 and "Est tax" (Est. tax) 48 wide, the figures' headings right-aligned (the coded card's widths,
//     its 8px gaps taken out; "METHOD" is 47.8 wide in Eyebrow and "Spec ID" 43.8 in Label, so 48).
//   • "Funds": the slot, vertical, no gap, space/16 at its sides. The set has one SLOT property, "Funds", which both
//     variants' slots reference; ensureFunds makes them once the set exists, as the Lot details table's. Its default
//     content is one row per fund of the picture: "Fund 1", "Fund 2", each row/nested-height tall, centered, space/8
//     between its cells (the columns' widths), a stroke/1 border/subtle rule on its top: "Fund" (vertical, filling:
//     "Symbol" drawn as Link md, Body-link text/link, as the Fund row's (in code a Link that reports a fund press), over
//     "Fund name" Caption text/muted, truncating), "Amount" and "Est tax"
//     (Label-strong-numeric, text/primary), "Basis" (Label, text/muted), "Short term" and "Long term" (Label-numeric, colored by
//     sign: finance/gain, finance/loss, or text/primary for zero). An instance places its own rows there.
//   • "Tax summary": space/12 above and below, space/16 at its sides, no gap, a stroke/1 border/subtle rule on its top:
//     "Title" (row/details-height, "Label" Body-strong "Tax summary"), then one line per definitions/scenario.ts line,
//     named by its label, row/details-height tall, its "Label" and "Value" at either end (SPACE_BETWEEN): Body and
//     Body-numeric, Body-strong and Body-strong-numeric for the strong lines, text/muted for the muted ones, the signed
//     values colored by sign; the rule lines with a stroke/1 border/subtle rule on their top. Under "Est. total tax",
//     last, "Breakdown": a size/16 line filling the width, its content at the right: "Trigger", a Data/Expandable detail
//     instance (closed, Label "Breakdown", exposed so a designer can open it), as the Summary banner's Breakdown. The
//     effective rate has no line: it ends what Breakdown opens.
//   • "Asset mix": the same paddings and rule, space/8 between its parts: "Title" ("Asset mix impact"), "Bars" (vertical,
//     space/8 apart: "Current", "Target", "After sale", Data/Allocation stacked bar instances of those kinds at md, the
//     first with Show legend on; not exposed: their pictures are fixed), and "Table" (vertical, no gap): "Columns"
//     (row/details-height: an empty "Label" cell filling the rest, then "Stocks", "Bonds", "Reserves", 64, 64 and 68 wide
//     (the coded columns' widths: Reserves' heading needs 67), space/8 apart, each its heading at the right: "Dot" (the
//     legend's dot: size/8, radius/pill, the class's chart color, definitions/scenario.ts's MIX_DOTS), space/4, then
//     "Label" (Eyebrow, text/primary: the normal text color)) and the rows "Current", "Target", "After sale",
//     "Gap to target", each row/details-height, a stroke/1 border/subtle rule on its top, its label (Label,
//     text/muted-on-tint) then its three values (Label-numeric, text/primary; the gap Label-strong-numeric, finance/away
//     unless it is 0.0%), the gap row on surface/muted.
//   • "Narrative": space/12 above and below, space/16 at its sides: "Notice", a Feedback/Notice instance (neutral, Show
//     title and Show action off), exposed, filling the width, its Body the picture's narrative.
//   • "Actions": space/16 around, space/8 apart, right-aligned, a stroke/1 border/subtle rule on its top: "Edit scenario"
//     (Controls/Button secondary md) and "Review order" (primary md), their Labels set.
// Every variant shows the same picture, the system recommendation's figures (definitions/sample.ts, scenarioCard): the
// Allocation stacked bars' fixed pictures are its mixes, and a card's figures agree with its bars. The rows' heights
// follow the Density mode, so the card is shorter in Compact; its width and paddings don't. Every fill, stroke, padding,
// gap and radius is bound to a variable, as the angular/ CSS does.

import { Kit, color, density, size, space, configureFrame, truncate, untruncate } from "@mcasey10/foundry/plugin/core/helpers";
import {
  ComponentSetSpec, Props, combos, ensureFrame, ensureInstance, ensureText, prune, defineProp, variantAxes, variantOf, setProps,
} from "@mcasey10/foundry/plugin/core/ensure";
import { warn } from "@mcasey10/foundry/plugin/core/log";
import { componentDef, defaultText } from "../../../definitions/components";
import {
  ACTIONS, BREAKDOWN_LABEL, BREAKDOWN_UNDER, FUND_COLUMNS, MIX_COLUMNS, MIX_DOTS, MIX_ROWS, SECTION_TITLES, SIGNED_COLUMNS, STRONG_COLUMNS, SUMMARY_LINES,
  badgeOf, gapDirection, mixGap, mixShare, signOf, type FundColumn, type ScenarioFund,
} from "../../../definitions/scenario";
import type { MixClass } from "../../../definitions/sample";
import { scenarioCard } from "../../../definitions/sample";
import { describe } from "../docs";
import { referenceAt } from "../layers";

const NAME = "Data/Scenario card";
const SLOT = "Funds";

/** The picture every variant shows: the system recommendation (the Allocation stacked bar's pictures are its mixes). */
export const CARD_PICTURE = scenarioCard("recommended");

/**
 * Each fund column's layer name (its heading's words without a slash or a period, since layer paths are written with "/"
 * in some tools), its width (none: it fills the rest), and whether its figures are right-aligned.
 */
const CELL_NAMES: Record<FundColumn, string> = { fund: "Fund", amount: "Amount", method: "Basis", shortTerm: "Short term", longTerm: "Long term", estTax: "Est tax" };
export const FUND_CELLS: { key: FundColumn; name: string; label: string; width?: number; right: boolean }[] = FUND_COLUMNS.map((c) => ({
  key: c.key,
  name: CELL_NAMES[c.key],
  label: c.label,
  width: ({ fund: undefined, amount: 72, method: 48, shortTerm: 56, longTerm: 56, estTax: 48 } as Record<FundColumn, number | undefined>)[c.key],
  right: c.key !== "fund" && c.key !== "method",
}));

/** The mix table's value columns' widths: the coded columns' (at least size/64; Reserves' heading, after its dot, 67). */
export const MIX_CELLS: Record<MixClass, number> = { Stocks: 64, Bonds: 64, Reserves: 68 };

/** A color by a figure's sign (or a gap's direction). */
const INK: Record<string, string> = { none: "text/primary", gain: "finance/gain", loss: "finance/loss", away: "finance/away" };

/** The Name's, the account name's and the account number's layer paths. */
const NAME_PATH = ["Header", "Name and account", "Name"];
const ACCOUNT_NAME_PATH = ["Header", "Name and account", "Account", "Account name"];
const ACCOUNT_NUMBER_PATH = ["Header", "Name and account", "Account", "Account number"];

/** The sets the card nests. */
export interface ScenarioCardDeps {
  badge: ComponentSetNode;
  kebabMenu: ComponentSetNode;
  allocationBar: ComponentSetNode;
  notice: ComponentSetNode;
  button: ComponentSetNode;
  expandableDetail: ComponentSetNode;
}

/** A slot's own references: Figma's typings don't list slotContentId yet. */
type SlotRefs = { componentPropertyReferences: { slotContentId?: string } | null };

/** A variant's "Funds" slot, if it has one. */
const slotOf = (comp: ComponentNode) => comp.findChild((n) => n.name === SLOT) as FrameNode | null;

/** A cell frame of a row: its width (or filling the rest), its content at the right for figures, `gap` between its items. */
function ensureCell(kit: Kit, row: FrameNode, name: string, index: number, width: number | undefined, right: boolean, vertical = false, gap = "space/0"): FrameNode {
  const zero = space(kit, "space/0");
  return ensureFrame(
    row,
    name,
    {
      direction: vertical ? "VERTICAL" : "HORIZONTAL",
      align: vertical ? "MIN" : "CENTER",
      justify: !vertical && right ? "MAX" : vertical ? "CENTER" : "MIN",
      gap: space(kit, gap),
      padding: zero,
      radius: space(kit, "radius/none"),
      ...(width === undefined ? { fillWidth: true } : { width }),
    },
    index
  );
}

/** One fund's row, `name` at `index` in `parent` (the slot): the fund cell, then the figures, as the columns are. */
export async function ensureFundRow(kit: Kit, parent: FrameNode, name: string, index: number, fund: ScenarioFund): Promise<FrameNode> {
  const row = ensureFrame(
    parent,
    name,
    {
      direction: "HORIZONTAL",
      align: "CENTER",
      gap: space(kit, "space/8"),
      padding: space(kit, "space/0"),
      radius: space(kit, "radius/none"),
      height: density(kit, "row/nested-height"),
      fillWidth: true,
      stroke: color(kit, "border/subtle"),
      strokeSides: { top: 1 },
    },
    index
  );
  const cells: SceneNode[] = [];
  for (const [i, c] of FUND_CELLS.entries()) {
    if (c.key === "fund") {
      const cell = ensureCell(kit, row, c.name, i, undefined, false, true);
      // The symbol drawn as Link md (Body-link, text/link), as the Fund row's: a plain layer, as the rest of the row.
      const symbol = await ensureText(kit, cell, "Symbol", fund.symbol, "Body-link", "text/link", 0);
      const fundName = await ensureText(kit, cell, "Fund name", fund.fundName, "Caption", "text/muted", 1);
      truncate(symbol, { fill: true });
      truncate(fundName, { fill: true });
      prune(cell, [symbol, fundName]);
      cells.push(cell);
      continue;
    }
    const cell = ensureCell(kit, row, c.name, i, c.width, c.right);
    const value = fund[c.key as Exclude<FundColumn, "fund">];
    const style = STRONG_COLUMNS.includes(c.key) ? "Label-strong-numeric" : c.key === "method" ? "Label" : "Label-numeric";
    const ink = SIGNED_COLUMNS.includes(c.key) ? INK[signOf(value)] : c.key === "method" ? "text/muted" : "text/primary";
    const text = await ensureText(kit, cell, "Value", value, style, ink, 0);
    untruncate(text);
    prune(cell, [text]);
    cells.push(cell);
  }
  prune(row, cells);
  return row;
}

/** Styles a variant's slot in place, puts it at index 2 (under the column headings) and fills its default rows. */
async function styleSlot(kit: Kit, comp: ComponentNode, slot: FrameNode): Promise<FrameNode> {
  configureFrame(slot, { gap: space(kit, "space/0"), padding: { x: space(kit, "space/16"), y: space(kit, "space/0") }, radius: space(kit, "radius/none"), fillWidth: true });
  const rows: SceneNode[] = [];
  for (const [i, fund] of CARD_PICTURE.funds.entries()) rows.push(await ensureFundRow(kit, slot, `Fund ${i + 1}`, i, fund));
  prune(slot, rows);
  if (comp.children.indexOf(slot) !== 2) comp.insertChild(2, slot);
  return slot;
}

/**
 * Makes the slot of every variant that has none, keeping the set's one "Funds" property, styles it, and grows the set's
 * frame to its variants. Run once the set exists (its variants are then in the set, so createSlot() adds its property
 * to the set).
 */
export async function ensureFunds(kit: Kit, set: ComponentSetNode): Promise<void> {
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
      await styleSlot(kit, comp, slot as unknown as FrameNode);
      made++;
    } catch (e) {
      warn(`${NAME} / ${comp.name}: the Funds slot couldn't be made (${(e as Error).message}).`);
    }
  }
  if (!made) return;
  // The set was laid out before its slots existed: grow its frame to its variants (16 below them, as Foundry pads it).
  const bottom = Math.max(...set.children.map((c) => c.y + c.height)) + 16;
  if (set.height < bottom) set.resizeWithoutConstraints(set.width, bottom);
}

export function scenarioCardSpec(kit: Kit, deps: ScenarioCardDeps): ComponentSetSpec {
  return {
    name: NAME,
    description: describe(NAME),
    variants: combos(variantAxes(NAME)),
    columnProp: "Mode",

    async build(comp: ComponentNode, p: Props) {
      const zero = space(kit, "space/0");
      const none = space(kit, "radius/none");
      const rule = color(kit, "border/subtle");
      const card = CARD_PICTURE;
      configureFrame(comp, {
        gap: zero,
        padding: zero,
        radius: space(kit, "radius/md"),
        width: size(kit, "size/448"),
        fill: color(kit, "surface/raised"),
        stroke: color(kit, "border/default"),
        strokeSides: { top: 1, right: 1, bottom: 1, left: 1 },
        clip: true,
      });
      if (comp.strokesIncludedInLayout) comp.strokesIncludedInLayout = false;
      const section = (name: string, index: number, gap = zero) =>
        ensureFrame(comp, name, { gap, padding: { x: space(kit, "space/16"), y: space(kit, "space/12") }, radius: none, fillWidth: true, stroke: rule, strokeSides: { top: 1 } }, index);
      const title = async (parent: FrameNode, words: string) => {
        const frame = ensureFrame(parent, "Title", { direction: "HORIZONTAL", align: "CENTER", gap: zero, padding: zero, radius: none, height: density(kit, "row/details-height"), fillWidth: true }, 0);
        const label = await ensureText(kit, frame, "Label", words, "Body-strong", "text/primary", 0);
        prune(frame, [label]);
        return frame;
      };

      // The heading: the name over the account, then the badge and the kebab menu, centered on the two lines.
      const header = ensureFrame(
        comp,
        "Header",
        {
          direction: "HORIZONTAL", align: "CENTER", gap: space(kit, "space/8"), padding: { x: space(kit, "space/16"), y: zero }, radius: none,
          height: density(kit, "row/nested-height"), fillWidth: true, fill: color(kit, "surface/subtle"), stroke: rule, strokeSides: { bottom: 1 },
        },
        0
      );
      const titles = ensureFrame(header, "Name and account", { justify: "CENTER", gap: zero, padding: zero, radius: none, fillWidth: true }, 0);
      const name = await ensureText(kit, titles, "Name", defaultText(NAME, "Name"), "Body-strong", "text/primary", 0);
      truncate(name, { fill: true });
      // The account: its name, which truncates, then its masked number, which never does.
      const account = ensureFrame(titles, "Account", { direction: "HORIZONTAL", align: "CENTER", gap: space(kit, "space/4"), padding: zero, radius: none, fillWidth: true }, 1);
      const accountName = await ensureText(kit, account, "Account name", defaultText(NAME, "Account name"), "Label", "text/muted-on-tint", 0);
      truncate(accountName, { fill: true });
      const accountNumber = await ensureText(kit, account, "Account number", defaultText(NAME, "Account number"), "Label", "text/muted-on-tint", 1);
      untruncate(accountNumber);
      prune(account, [accountName, accountNumber]);
      prune(titles, [name, account]);
      const look = badgeOf(p.Mode as "automated" | "manual", card.priority ?? "Tax-first");
      const badge = await ensureInstance(header, "Badge", variantOf(deps.badge, { Tone: look.tone, Icon: "info" }), 1);
      setProps(badge, { Label: look.label, "Show icon": false });
      if (!badge.isExposedInstance) badge.isExposedInstance = true;
      const kebab = await ensureInstance(header, "Kebab menu", variantOf(deps.kebabMenu, { Expanded: "false", State: "default" }), 2);
      if (!kebab.isExposedInstance) kebab.isExposedInstance = true;
      prune(header, [titles, badge, kebab]);

      // The fund list's column headings.
      const columns = ensureFrame(
        comp,
        "Fund columns",
        { direction: "HORIZONTAL", align: "CENTER", gap: space(kit, "space/8"), padding: { x: space(kit, "space/16"), y: zero }, radius: none, height: density(kit, "row/details-height"), fillWidth: true },
        1
      );
      const heads: SceneNode[] = [];
      for (const [i, c] of FUND_CELLS.entries()) {
        const cell = ensureCell(kit, columns, c.name, i, c.width, c.right);
        const label = await ensureText(kit, cell, "Label", c.label, "Eyebrow", "text/muted", 0);
        untruncate(label);
        prune(cell, [label]);
        heads.push(cell);
      }
      prune(columns, heads);

      // The tax summary.
      const summary = section("Tax summary", 3);
      const lines: SceneNode[] = [await title(summary, SECTION_TITLES.summary)];
      for (const l of SUMMARY_LINES) {
        const value = card.summary[l.key];
        const line = ensureFrame(
          summary,
          l.label,
          {
            direction: "HORIZONTAL", align: "CENTER", justify: "SPACE_BETWEEN", gap: space(kit, "space/8"), padding: zero, radius: none,
            height: density(kit, "row/details-height"), fillWidth: true, ...(l.rule ? { stroke: rule, strokeSides: { top: 1 } } : {}),
          },
          lines.length
        );
        const muted = l.muted ? "text/muted" : null;
        const label = await ensureText(kit, line, "Label", l.label, l.strong ? "Body-strong" : "Body", muted ?? "text/primary", 0);
        const figure = await ensureText(kit, line, "Value", value, l.strong ? "Body-strong-numeric" : "Body-numeric", muted ?? (l.signed ? INK[signOf(value)] : "text/primary"), 1);
        untruncate(label);
        untruncate(figure);
        prune(line, [label, figure]);
        lines.push(line);
        if (l.key !== BREAKDOWN_UNDER) continue;
        // Breakdown under the total's figure, as on the Summary banner: a closed, exposed Expandable detail.
        const detail = ensureFrame(
          summary,
          "Breakdown",
          { direction: "HORIZONTAL", align: "CENTER", justify: "MAX", gap: zero, padding: zero, radius: none, height: size(kit, "size/16"), fillWidth: true },
          lines.length
        );
        const trigger = await ensureInstance(detail, "Trigger", variantOf(deps.expandableDetail, { Expanded: "false", State: "default" }), 0);
        setProps(trigger, { Label: BREAKDOWN_LABEL });
        if (!trigger.isExposedInstance) trigger.isExposedInstance = true;
        prune(detail, [trigger]);
        lines.push(detail);
      }
      prune(summary, lines);

      // The asset mix impact: the bars, then the table.
      const mix = section("Asset mix", 4, space(kit, "space/8"));
      const mixTitle = await title(mix, SECTION_TITLES.mix);
      const bars = ensureFrame(mix, "Bars", { gap: space(kit, "space/8"), padding: zero, radius: none, fillWidth: true }, 1);
      const barNodes: SceneNode[] = [];
      for (const [i, row] of MIX_ROWS.slice(0, 3).entries()) {
        const bar = await ensureInstance(bars, row.label, variantOf(deps.allocationBar, { Kind: row.key, Size: "md" }), i);
        setProps(bar, { "Show legend": i === 0 });
        barNodes.push(bar);
      }
      prune(bars, barNodes);
      const table = ensureFrame(mix, "Table", { gap: zero, padding: zero, radius: none, fillWidth: true }, 2);
      const tableRows: SceneNode[] = [];
      const mixHeads = ensureFrame(table, "Columns", { direction: "HORIZONTAL", align: "CENTER", gap: space(kit, "space/8"), padding: zero, radius: none, height: density(kit, "row/details-height"), fillWidth: true }, 0);
      const headCells: SceneNode[] = [ensureCell(kit, mixHeads, "Label", 0, undefined, false)];
      prune(headCells[0] as FrameNode, []);
      for (const [i, c] of MIX_COLUMNS.entries()) {
        const cell = ensureCell(kit, mixHeads, c, i + 1, MIX_CELLS[c], true, false, "space/4");
        const dot = ensureFrame(cell, "Dot", { gap: zero, padding: zero, width: size(kit, "size/8"), height: size(kit, "size/8"), radius: space(kit, "radius/pill"), fill: color(kit, MIX_DOTS[c]) }, 0);
        const label = await ensureText(kit, cell, "Label", c, "Eyebrow", "text/primary", 1);
        untruncate(label);
        prune(cell, [dot, label]);
        headCells.push(cell);
      }
      prune(mixHeads, headCells);
      tableRows.push(mixHeads);
      const m = card.mix;
      for (const [i, row] of MIX_ROWS.entries()) {
        const gap = row.key === "gap";
        const r = ensureFrame(
          table,
          row.label,
          {
            direction: "HORIZONTAL", align: "CENTER", gap: space(kit, "space/8"), padding: zero, radius: none, height: density(kit, "row/details-height"),
            fillWidth: true, stroke: rule, strokeSides: { top: 1 }, ...(gap ? { fill: color(kit, "surface/muted") } : {}),
          },
          i + 1
        );
        const labelCell = ensureCell(kit, r, "Label", 0, undefined, false);
        const label = await ensureText(kit, labelCell, "Label", row.label, "Label", "text/muted-on-tint", 0);
        prune(labelCell, [label]);
        const cells: SceneNode[] = [labelCell];
        for (const [j, c] of MIX_COLUMNS.entries()) {
          const cell = ensureCell(kit, r, c, j + 1, MIX_CELLS[c], true);
          const words = gap ? mixGap(m.target[c], m.after[c]) : mixShare(m[row.key][c]);
          const ink = gap ? INK[gapDirection(m.target[c], m.after[c])] : "text/primary";
          const value = await ensureText(kit, cell, "Value", words, gap ? "Label-strong-numeric" : "Label-numeric", ink, 0);
          untruncate(value);
          prune(cell, [value]);
          cells.push(cell);
        }
        prune(r, cells);
        tableRows.push(r);
      }
      prune(table, tableRows);
      prune(mix, [mixTitle, bars, table]);

      // The narrative.
      const narrative = ensureFrame(comp, "Narrative", { gap: zero, padding: { x: space(kit, "space/16"), y: space(kit, "space/12") }, radius: none, fillWidth: true }, 5);
      const notice = await ensureInstance(narrative, "Notice", variantOf(deps.notice, { Tone: "neutral" }), 0);
      setProps(notice, { Body: card.narrative, "Show title": false, "Show action": false });
      if (notice.layoutSizingHorizontal !== "FILL") notice.layoutSizingHorizontal = "FILL";
      if (!notice.isExposedInstance) notice.isExposedInstance = true;
      prune(narrative, [notice]);

      // The actions.
      const actions = ensureFrame(
        comp,
        "Actions",
        { direction: "HORIZONTAL", align: "CENTER", justify: "MAX", gap: space(kit, "space/8"), padding: space(kit, "space/16"), radius: none, fillWidth: true, stroke: rule, strokeSides: { top: 1 } },
        6
      );
      const edit = await ensureInstance(actions, "Edit scenario", variantOf(deps.button, { Kind: "secondary", Size: "md", State: "default" }), 0);
      setProps(edit, { Label: ACTIONS.edit });
      const review = await ensureInstance(actions, "Review order", variantOf(deps.button, { Kind: "primary", Size: "md", State: "default" }), 1);
      setProps(review, { Label: ACTIONS.review });
      prune(actions, [edit, review]);

      // The slot is made by ensureFunds; a rebuild restyles it here.
      const slot = slotOf(comp);
      const keep: SceneNode[] = [header, columns, summary, mix, narrative, actions];
      if (slot) keep.splice(2, 0, await styleSlot(kit, comp, slot));
      prune(comp, keep);
    },

    wire(set: ComponentSetNode, variants: ComponentNode[]) {
      // Name, Account name and Account number, in the definition's order: Funds is the slot, which ensureFunds makes (a
      // slot's property comes with it).
      const [nameDef, accountNameDef, accountNumberDef] = componentDef(NAME).properties;
      const nameKey = defineProp(set, nameDef.name);
      const accountNameKey = defineProp(set, accountNameDef.name);
      const accountNumberKey = defineProp(set, accountNumberDef.name);
      for (const comp of variants) {
        referenceAt(comp, NAME_PATH, "characters", nameKey);
        referenceAt(comp, ACCOUNT_NAME_PATH, "characters", accountNameKey);
        referenceAt(comp, ACCOUNT_NUMBER_PATH, "characters", accountNumberKey);
      }
    },
  };
}
