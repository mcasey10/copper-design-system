// Data/Order fund row: one row of an order's fund table, from definitions/components.ts and definitions/contract.ts. A
// native row (tr[cu-order-fund-row]) of the application's table (Order entry's, or the table a screen places it in), so
// it is a real row of its table. Kind: header (the column headings, th scope="col"), row (one fund sold: its symbol, a
// Link that reports fundPress, over its name, the row's heading; the method; the amount; the gain or loss, a Figure whose
// color follows its sign; the estimated tax) or total ("Total", the row's heading, and the amount sold). Show est tax
// (showEstTax) shows the last column. The headings are definitions/words.ts's. Figures are right-aligned with tabular
// digits and never shortened; the fund's name truncates. Its height follows the Density mode (order-fund-row.css).
import { ChangeDetectionStrategy, Component, computed, input, output, ViewEncapsulation } from "@angular/core";
import type { VariantValue } from "../../../definitions/components";
import { ORDER_FUND_HEADINGS, ORDER_TOTAL_LABEL } from "../../../definitions/words";
import { directionOf, Figure } from "../figure/figure";
import { Link } from "../link/link";

@Component({
  selector: "tr[cu-order-fund-row]",
  imports: [Figure, Link],
  templateUrl: "./order-fund-row.html",
  styleUrl: "./order-fund-row.css",
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.Emulated,
  host: { "[class]": "kindClass()" },
})
export class OrderFundRow {
  /** Kind: header | row | total. */
  readonly kind = input<VariantValue<"Data/Order fund row", "Kind">>("header");
  /** Symbol (text property): the fund's symbol, a Link. */
  readonly symbol = input<string>("SYMBL");
  /** Fund name (text property): under the symbol; it truncates. */
  readonly fundName = input<string>("Fund name");
  /** Method (text property): the cost basis method, such as MinTax. */
  readonly method = input<string>("MinTax");
  /** Amount (text property): the amount sold (a row's, or the total's). */
  readonly amount = input<string>("$0.00");
  /** Est tax (text property): the fund's estimated tax. */
  readonly estTax = input<string>("$0.00");
  /** Show est tax (boolean property): the last column. */
  readonly showEstTax = input<boolean>(true);
  /** The gain or loss with its sign and term, such as +$1,322.31 ST. In Figma the exposed Figure's Value. */
  readonly gainLoss = input<string>("—");
  /** The fund's symbol (a Link) was activated: the fund's symbol. The application decides what opens. */
  readonly fundPress = output<string>();

  /** The column headings and the total row's label. */
  protected readonly headings = ORDER_FUND_HEADINGS;
  protected readonly totalLabel = ORDER_TOTAL_LABEL;
  /** The kind's class on the row. */
  protected readonly kindClass = computed(() => `cu-order-fund-row cu-order-fund-row--${this.kind()}`);
  /** The gain or loss's direction, by its sign: its color. */
  protected readonly direction = computed(() => directionOf(this.gainLoss()));
}
