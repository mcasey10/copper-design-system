// Data/Lot detail row: one tax lot, from definitions/components.ts and definitions/contract.ts. A native row group
// (tbody[cu-lot-detail-row]): the lot's values in one row, then, for a hold-period lot, the notice line as a second row
// whose one cell spans the table. Seven cells: the shares to sell (an Amount input in shares and an "All" checkbox, or,
// without showSharesInput, the shares the method chose as text), the shares owned, the total cost, the estimated gain or
// loss (an arrow and the signed figure, in the gain or loss color: never color alone), the gain or loss per share, the
// estimated proceeds, and the date acquired (the row's header: a lot is known by the day it was bought). Figures are in
// tabular figures, right-aligned and never truncated. Every value is centered in a row as tall as the Amount input, so
// the values, the field's text, the checkbox and the arrow share one line. sharesToSell is the inner Amount input's
// value (and the read-only text) and, with sharesToSellChange, one model(), bound as [(sharesToSell)]; sharesToSellInput
// passes on the input's valueInput, each change as it is typed, so the lot's figures can follow the typing; all is the
// inner Checkbox's checked, with allChange, [(all)]. Checking All fills the field with the shares owned and reports it
// as sharesToSellChange (it isn't typing, so not as sharesToSellInput). The
// row's height and side paddings follow the Density mode; the column widths don't (lot-detail-row.css).
import { ChangeDetectionStrategy, Component, computed, input, model, output, ViewEncapsulation } from "@angular/core";
import type { VariantValue } from "../../../definitions/components";
import { GLYPHS } from "../../../definitions/glyphs";
import { AmountInput } from "../amount-input/amount-input";
import { Checkbox } from "../checkbox/checkbox";

@Component({
  selector: "tbody[cu-lot-detail-row]",
  imports: [AmountInput, Checkbox],
  templateUrl: "./lot-detail-row.html",
  styleUrl: "./lot-detail-row.css",
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.Emulated,
})
export class LotDetailRow {
  /** Notice: none | hold-period. Hold-period marks a lot that becomes long-term soon, with the notice line under it. */
  readonly notice = input<VariantValue<"Data/Lot detail row", "Notice">>("none");
  /** Direction: gain | loss. The gain or loss figure's arrow and color; its sign is in the text. */
  readonly direction = input<VariantValue<"Data/Lot detail row", "Direction">>("gain");
  /**
   * Shares to sell (text property): the inner Amount input's value, formatted to 3 decimals ("12.500"), or the shares the
   * method chose, as text, without showSharesInput. With the event sharesToSellChange: bind it as [(sharesToSell)].
   */
  readonly sharesToSell = model<string>("0.000");
  /**
   * The shares as they are typed: the inner Amount input's valueInput, passed on, on every change the user makes, as the
   * field would hold it if left then ("12.5" reports "12.500"). sharesToSell doesn't change until sharesToSellChange.
   */
  readonly sharesToSellInput = output<string>();
  /** Shares owned (text property), 3 decimals, such as "200.000". */
  readonly sharesOwned = input<string>("0.000");
  /** Total cost (text property), such as "$6,820.00". */
  readonly totalCost = input<string>("$0.00");
  /** Est gain loss (text property): signed dollars, such as "+$18,460.00" or "−$1,662.60". */
  readonly estGainLoss = input<string>("$0.00");
  /** Per share (text property): the gain or loss per share, signed, such as "+$92.30". */
  readonly perShare = input<string>("$0.00");
  /** Est proceeds (text property): the proceeds of selling the whole lot, such as "$25,280.00". */
  readonly estProceeds = input<string>("$0.00");
  /** Date acquired (text property), MM/DD/YYYY. */
  readonly dateAcquired = input<string>("01/01/2000");
  /** Notice title (text property): the hold-period notice's title. */
  readonly noticeTitle = input<string>("Wait & save opportunity");
  /** Notice text (text property): one sentence that says what waiting saves. */
  readonly noticeText = input<string>("Your estimated tax goes down by $0.00 if you wait until this lot becomes long-term, in 0 days.");
  /** Show shares input (boolean property): false shows the shares as text, chosen by a method other than specific lot. */
  readonly showSharesInput = input<boolean>(true);
  /** Whether All is checked: every share of the lot is sold. With the event allChange: bind it as [(all)]. */
  readonly all = model<boolean>(false);

  /** The direction's and the notice's classes. */
  protected readonly classes = computed(() => `cu-lot-detail-row--${this.direction()} cu-lot-detail-row--${this.notice()}`);
  /** The arrow beside the gain or loss, on the 16 × 16 grid the Figma component uses too. */
  protected readonly arrow = computed(() => GLYPHS[this.direction() === "gain" ? "arrow-up" : "arrow-down"]);
  /** The hold-period notice's clock. */
  protected readonly clock = GLYPHS.clock;
  /** The field's accessible name, with the lot's date, since the same column repeats on every row. */
  protected readonly sharesLabel = computed(() => `Shares to sell, lot acquired ${this.dateAcquired()}`);

  /** All checked: the field takes the shares owned, and both changes are reported. */
  protected onAll(checked: VariantValue<"Controls/Checkbox", "Checked">): void {
    this.all.set(checked === "true");
    if (checked === "true") this.sharesToSell.set(this.sharesOwned());
  }
}
