// Data/Fund row: one fund the user holds, from definitions/components.ts and definitions/contract.ts. A native row
// group (tbody[cu-fund-row]): the main row, then the application's Details row in the details slot. Ten cells: the fund
// (a row header: its name, which truncates, over its symbol, a Link (md) with no address, so a button, which the row
// reports as fundPress with the symbol, as the Scenario card does), its position (shares over balance), the sell amount, Sell
// all shares, the cost basis method, the estimated short- and long-term gains, the estimated tax, the impact on the
// portfolio's mix, and the action. Mode sets what each cell holds:
//   • automated: every figure as read-only text under its eyebrow label; the method muted; no control but the Details
//     row's trigger;
//   • active: the Amount input (or, without showSellAmountInput, the amount as text) under its "Sell amount" label,
//     Sell all shares, the method with an Edit link, the figures, and a Cancel button;
//   • inactive: the fund and its position on a muted surface, and a Sell button.
// Figures are bold, in tabular figures, right-aligned and never truncated. The gains and the impact are Figures: a gain
// colored by its sign (none for zero or a dash), the impact toward or away from the target allocation (impactStatus);
// its text always carries the signed percent and the asset class, so nothing relies on color alone. sellAmount is the inner Amount input's value and, with sellAmountChange, one model(), bound as
// [(sellAmount)]; sellAmountInput passes on the input's valueInput, each change as it is typed, so the row's figures
// can follow the typing; sellAll is the inner Checkbox's checked, with sellAllChange, [(sellAll)]. In every cell the label is
// pinned to the top and the value is centered in a row as tall as the Amount input, so the values, the input's text
// and the checkbox share one line. The row's height and paddings follow the Density mode; the column widths don't
// (fund-row.css). The divider under the row group is the
// tbody's bottom border, which a table draws when it collapses its borders.
import { ChangeDetectionStrategy, Component, computed, input, model, output, ViewEncapsulation } from "@angular/core";
import type { VariantValue } from "../../../definitions/components";
import { AmountInput } from "../amount-input/amount-input";
import { Button } from "../button/button";
import { Checkbox } from "../checkbox/checkbox";
import { Figure, directionOf } from "../figure/figure";
import { Link } from "../link/link";

@Component({
  selector: "tbody[cu-fund-row]",
  imports: [AmountInput, Button, Checkbox, Figure, Link],
  templateUrl: "./fund-row.html",
  styleUrl: "./fund-row.css",
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.Emulated,
})
export class FundRow {
  /** Mode: automated | active | inactive. */
  readonly mode = input<VariantValue<"Data/Fund row", "Mode">>("automated");
  /** Impact status: neutral | toward | away. The impact's color, by direction against the target allocation. */
  readonly impactStatus = input<"neutral" | "toward" | "away">("neutral");
  /** Fund name (text property). Truncates with an ellipsis. */
  readonly fundName = input<string>("Fund name");
  /** Symbol (text property): a Link (md), which reports fundPress with it. */
  readonly symbol = input<string>("SYMBL");
  /** Shares (text property), such as "1,234.567 SHARES". */
  readonly shares = input<string>("0.000 SHARES");
  /** Balance (text property), such as "$123,456.78". */
  readonly balance = input<string>("$0.00");
  /**
   * Sell amount (text property): the inner Amount input's value, formatted ($25,000.00); empty when there is none, and
   * then the read-only text shows "—". With the event sellAmountChange: bind it as [(sellAmount)].
   */
  readonly sellAmount = model<string>("");
  /**
   * The amount as it is typed: the inner Amount input's valueInput, passed on, on every change the user makes, as the
   * field would hold it if left then ("250" reports "$250.00"). sellAmount doesn't change until sellAmountChange.
   */
  readonly sellAmountInput = output<string>();
  /** Method (text property): the cost basis method. */
  readonly method = input<string>("MinTax");
  /** Est short term gains: signed dollars, or "—" before an amount; colored by its sign. */
  readonly estShortTermGains = input<string>("—");
  /** Est long term gains: signed dollars, or "—" before an amount; colored by its sign. */
  readonly estLongTermGains = input<string>("—");
  /** Est tax (text property): dollars, "—" before an amount, or "N/A" in an IRA. */
  readonly estTax = input<string>("—");
  /** Impact: the signed percent and the asset class, such as "−1.0% US equity", or "—". */
  readonly impact = input<string>("—");
  /** Show sell amount input (boolean property): false shows the amount as text, when the lots set it. */
  readonly showSellAmountInput = input<boolean>(true);
  /** Whether Sell all shares is checked. With the event sellAllChange: bind it as [(sellAll)]. */
  readonly sellAll = model<boolean>(false);
  /** The Sell button was activated (inactive rows). */
  readonly sell = output<void>();
  /** The Cancel button was activated (active rows). */
  readonly cancel = output<void>();
  /** The Edit link beside the cost basis method was activated (active rows). */
  readonly editMethod = output<void>();
  /** The symbol (a Link) was activated: the fund's symbol, its identity. The application decides what opens. */
  readonly fundPress = output<string>();

  /** The mode's class. */
  protected readonly classes = computed(() => `cu-fund-row--${this.mode()}`);
  /** A gain's direction, by its sign. */
  protected readonly directionOf = directionOf;
  /** The impact's direction, by its status. */
  protected readonly impactDirection = computed((): VariantValue<"Data/Figure", "Direction"> => {
    const status = this.impactStatus();
    return status === "neutral" ? "none" : status;
  });
  /** The Amount input's accessible name, with the fund's symbol, since the same label repeats on every row. */
  protected readonly amountLabel = computed(() => `Sell amount, ${this.symbol()}`);

  protected onSellAll(checked: VariantValue<"Controls/Checkbox", "Checked">): void {
    this.sellAll.set(checked === "true");
  }
}
