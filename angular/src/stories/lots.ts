// The sample lots for the stories of the lot table, the totals and the Details row, as templates: the growth fund's
// Lot detail rows (tbody[cu-lot-detail-row]) by holding period, the sale's choice from them, and its totals. Every
// figure comes from definitions/sample.ts, as the Figma previews' do (plugin/src/components/lotDetailsTable.ts and
// plugin/src/pages/components.ts).
import { lotRow, lotsByTerm, lotTotals, namedLot, pickFigures, picksOf, shares3, waitAndSaveOf, type FundKey } from "../../../definitions/sample";

/** A component's values as template attributes, leaving out the variant defaults (gain, none). */
export const attrs = (values: Record<string, string>) =>
  Object.entries(values)
    .filter(([k, v]) => !(k === "direction" && v === "gain") && !(k === "notice" && v === "none"))
    .map(([k, v]) => `${k}="${v}"`)
    .join(" ");

/** The lot row stories' three lots: the growth fund's oldest (a gain), the bond fund's largest loss, and the growth
 * fund's lot that becomes long-term soon. */
export const GAIN_LOT = namedLot("gain");
export const LOSS_LOT = namedLot("loss");
export const HOLD_LOT = namedLot("holdPeriod");
/** The hold-period badge's words for that lot. */
export const WAIT_AND_SAVE = waitAndSaveOf("holdPeriod");

/** The sale's choice from the growth fund: $15,000.00 from its short-term lot with the lowest gain. */
const PICKS = picksOf("automated", "growth");
const chosen = new Map(PICKS.map((p) => [p.lot, shares3(pickFigures(p).shares)]));

const rows = (fund: FundKey, longTerm: boolean, withChoice = false) =>
  lotsByTerm(fund, longTerm)
    .map((d) => `<tbody cu-lot-detail-row ${withChoice && chosen.has(d) ? `sharesToSell="${chosen.get(d)}" ` : ""}${attrs(lotRow(fund, d))}></tbody>`)
    .join("");

/** The growth fund's long-term lots (7) and short-term lots (2: a gain, and the hold-period lot). */
export const LONG_TERM_LOTS = rows("growth", true);
export const SHORT_TERM_LOTS = rows("growth", false);
export const LONG_TERM_COUNT = lotsByTerm("growth", true).length;
export const SHORT_TERM_COUNT = lotsByTerm("growth", false).length;

/** Both holding periods, one Lot details table each, as a Details row holds them. */
export const BOTH_TABLES =
  `<table cu-lot-details-table>${LONG_TERM_LOTS}</table><table cu-lot-details-table term="short-term">${SHORT_TERM_LOTS}</table>`;

/** The totals of the sale's choice (103.306 shares): their cost, gain and proceeds, the price, and Direction gain. */
export const TOTALS_VALUES = lotTotals(PICKS);

/** The lot details of a Details row: both tables, the sale's choice entered, and the totals. */
export const LOT_DETAILS =
  `<table cu-lot-details-table>${LONG_TERM_LOTS}</table><table cu-lot-details-table term="short-term">${rows("growth", false, true)}</table>` +
  `<table cu-lot-detail-totals direction="gain" ${attrs(TOTALS_VALUES)}></table>`;
