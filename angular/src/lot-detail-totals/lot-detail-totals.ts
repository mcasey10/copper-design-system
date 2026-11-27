// Data/Lot detail totals: the totals of the shares chosen to sell from a fund's lots, from definitions/components.ts and
// definitions/contract.ts. A native table (table[cu-lot-detail-totals]) whose caption is the heading, "Total impact of
// selected shares to sell", placed after a fund's Lot details tables in its Details row: a row of labels (column headers,
// th with scope col) over a row of values, at the lot tables' column widths (lot-detail-totals.css), so each total sits
// under its column. Figures are in tabular figures, right-aligned and never truncated, except the total shares: left,
// under their label, since they sit under both the field and the All checkbox of the rows above. The total gain or loss
// carries an arrow and its sign as well as its color (Direction); none has neither arrow nor color, for a dash before any
// shares are chosen. Shares owned and Per share have no total: their cells are empty. The row's height follows the
// Density mode.
import { ChangeDetectionStrategy, Component, computed, input, ViewEncapsulation } from "@angular/core";
import type { VariantValue } from "../../../definitions/components";
import { GLYPHS } from "../../../definitions/glyphs";

@Component({
  selector: "table[cu-lot-detail-totals]",
  templateUrl: "./lot-detail-totals.html",
  styleUrl: "./lot-detail-totals.css",
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.Emulated,
})
export class LotDetailTotals {
  /** Direction: none | gain | loss. The total gain or loss's arrow and color; none for a dash or zero. */
  readonly direction = input<VariantValue<"Data/Lot detail totals", "Direction">>("none");
  /** Shares to sell (text property): the total shares chosen, 3 decimals, such as "103.310"; "—" before a choice. */
  readonly sharesToSell = input<string>("—");
  /** Total cost (text property): the cost of the shares chosen, such as "$13,677.69". */
  readonly totalCost = input<string>("—");
  /** Est gain loss (text property): signed dollars, such as "+$1,322.31". */
  readonly estGainLoss = input<string>("—");
  /** Est proceeds (text property): the estimated proceeds of the shares chosen, such as "$15,000.00". */
  readonly estProceeds = input<string>("—");
  /** Price as of (text property): the price note's label, written whole, the words and the date, as "Price as of" and the date. */
  readonly priceAsOf = input<string>("Price as of 01/01/2000");
  /** Price per share (text property): the price, written whole, such as "$145.20 per share". */
  readonly pricePerShare = input<string>("$0.00 per share");

  /** The direction's class, on both rows. */
  protected readonly classes = computed(() => `cu-lot-detail-totals__row cu-lot-detail-totals--${this.direction()}`);
  /** The arrow beside the total gain or loss, on the 16 × 16 grid the Figma component uses too. */
  protected readonly arrow = computed(() => GLYPHS[this.direction() === "loss" ? "arrow-down" : "arrow-up"]);
}
