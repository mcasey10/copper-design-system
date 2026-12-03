// Data/Order entry: one order in the transaction history, from definitions/components.ts and definitions/contract.ts. An
// article named by its date (a heading: h3 by default, inside a Summary card's h2; headingLevel 2 or 4 elsewhere in the
// outline) and its order number. Its status at the right of the date: the application places a cu-badge in the status
// slot (Executed). Its funds: the application places Order fund rows (a header row in a <thead>, a row per fund in a
// <tbody>) in the default slot, inside the entry's own table, which scrolls sideways in a narrow container (a named group
// the keyboard reaches; not a region, so a history of entries doesn't fill the landmark list). Its totals: a description list, Total sold and Net taxable gain, then at the right Est. net tax and
// the effective rate; in a narrow container they wrap and the tax's pair starts its own line at the left. Last, where the
// proceeds settle. The words are definitions/words.ts's. Only the totals line's height follows the Density mode
// (order-entry.css).
import { ChangeDetectionStrategy, Component, input, ViewEncapsulation } from "@angular/core";
import { EFFECTIVE_WORD, ORDER_NUMBER_LABEL, ORDER_TOTALS_LABELS } from "../../../definitions/words";

let nextId = 0;

@Component({
  selector: "cu-order-entry",
  templateUrl: "./order-entry.html",
  styleUrl: "./order-entry.css",
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.Emulated,
})
export class OrderEntry {
  /** Date (text property): the day the order was placed, the entry's heading. */
  readonly date = input<string>("01/01/2000");
  /** Order number (text property): after "Order number". */
  readonly orderNumber = input<string>("ORD-000000");
  /** Total sold (text property). */
  readonly totalSold = input<string>("$0.00");
  /** Net taxable gain (text property). */
  readonly netTaxableGain = input<string>("$0.00");
  /** Est net tax (text property). */
  readonly estNetTax = input<string>("$0.00");
  /** Effective rate (text property): the tax as a share of the amount sold, such as 0.26%; "effective" follows it. */
  readonly effectiveRate = input<string>("0.00%");
  /** Settlement (text property): where the proceeds settle, and when. */
  readonly settlement = input<string>("Settlement details");
  /** The date's heading level: 2, 3 or 4. */
  readonly headingLevel = input<2 | 3 | 4>(3);

  /** The fixed words: the order number's label, the totals' labels, the word after the rate. */
  protected readonly numberLabel = ORDER_NUMBER_LABEL;
  protected readonly labels = ORDER_TOTALS_LABELS;
  protected readonly effectiveWord = EFFECTIVE_WORD;
  /** The ids that name the article: its date and its order number. */
  private readonly id = nextId++;
  protected readonly dateId = `cu-order-entry-${this.id}-date`;
  protected readonly numberId = `cu-order-entry-${this.id}-number`;
}
