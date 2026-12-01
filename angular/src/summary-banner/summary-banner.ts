// Data/Summary banner: the sale's totals in one band above the fund list, from definitions/components.ts and
// definitions/contract.ts. Account type sets the columns (definitions/banner.ts): taxable (the tax bracket, what's
// realized this year, the short- and long-term gains), traditional IRA (the ordinary income rate, one gain or loss with
// no tax impact, the ordinary income tax, the early withdrawal penalty) or Roth IRA (its tax-free status, no Change
// link). A group named "Sale summary" (not a landmark: a page may show more than one) holding a description list: each column a term (its label) and its value, then
// its detail line (the sale's share of the portfolio, Change, Breakdown, Why? or Target allocation). The gains and the
// impact lines are Figures: a gain's color follows its sign, an impact line's its status. A figure not yet known is "—".
// Labels share one line, values start on one line under them (aligned at their tops) and details share a line. Change
// and Target allocation are Links (cu-link, sm, with no address, so buttons), Breakdown and Why? triggers; it reports all
// four (change, breakdown, why, targetAllocation); what they open is the application's. The same in both densities (summary-banner.css). Not a live region: it changes on every
// recalculation, so the application announces what it needs to.
import { ChangeDetectionStrategy, Component, computed, input, output, ViewEncapsulation } from "@angular/core";
import type { VariantValue } from "../../../definitions/components";
import { BANNER_COLUMNS, ROTH_TAX_STATUS } from "../../../definitions/banner";
import { GLYPHS } from "../../../definitions/glyphs";
import { Figure, directionOf } from "../figure/figure";
import { Link } from "../link/link";

type ImpactStatus = "neutral" | "toward" | "away";

@Component({
  selector: "cu-summary-banner",
  imports: [Figure, Link],
  templateUrl: "./summary-banner.html",
  styleUrl: "./summary-banner.css",
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.Emulated,
})
export class SummaryBanner {
  /** Account type: taxable | traditional IRA | Roth IRA. The columns. */
  readonly accountType = input<VariantValue<"Data/Summary banner", "Account type">>("taxable");
  /** Sale total (text property): the sale's amount, or "—" before an amount. */
  readonly saleTotal = input<string>("—");
  /** Sale share (text property): its share of the portfolio, such as "2.9% of $870,619.40". */
  readonly saleShare = input<string>("0.0% of portfolio");
  /** Tax bracket (text property, taxable): the short- and long-term rates. */
  readonly taxBracket = input<string>("24% ST / 15% LT");
  /** Income tax rate (text property, traditional IRA): the ordinary income rate. */
  readonly incomeTaxRate = input<string>("24%");
  /** YTD short term (text property, taxable): short-term gains realized this year, such as "ST $1,245.00". */
  readonly ytdShortTerm = input<string>("ST $0.00");
  /** YTD long term (text property, taxable). */
  readonly ytdLongTerm = input<string>("LT $0.00");
  /** Est tax (text property): the estimated tax, or "—". */
  readonly estTax = input<string>("—");
  /** Penalty (text property, IRAs): the early withdrawal penalty, or "N/A". */
  readonly penalty = input<string>("N/A");
  /** Show change (boolean property): the Change link under the rate (taxable, traditional IRA). */
  readonly showChange = input<boolean>(true);
  /** Show breakdown (boolean property): the Breakdown trigger under the tax; off before an amount. */
  readonly showBreakdown = input<boolean>(true);
  /** Show why (boolean property): the Why? trigger under the penalty (IRAs). */
  readonly showWhy = input<boolean>(true);
  /** Est short term gains (taxable): signed dollars, or "—"; its color follows its sign. */
  readonly estShortTermGains = input<string>("—");
  /** Est long term gains (taxable). */
  readonly estLongTermGains = input<string>("—");
  /** Est gain loss (IRAs): the sale's one gain or loss, with no tax impact. */
  readonly estGainLoss = input<string>("—");
  /** Impact 1: the first impact line, the signed change and the asset class, such as "−0.1% Stocks". */
  readonly impact1 = input<string>("—");
  /** Impact 1 status: neutral | toward | away, against the target allocation. */
  readonly impact1Status = input<ImpactStatus>("neutral");
  /** Impact 2: the second impact line. */
  readonly impact2 = input<string>("—");
  /** Impact 2 status. */
  readonly impact2Status = input<ImpactStatus>("neutral");
  /** Change was activated: the application opens the tax-bracket dialog. */
  readonly change = output<void>();
  /** Breakdown was activated: the application shows how the tax is estimated. */
  readonly breakdown = output<void>();
  /** Why? was activated: the application explains the penalty. */
  readonly why = output<void>();
  /** Target allocation was activated: the application opens the target allocation dialog. */
  readonly targetAllocation = output<void>();

  /** The account type's columns. */
  protected readonly columns = computed(() => BANNER_COLUMNS[this.accountType()]);
  /** The rate column's value. */
  protected readonly rate = computed(() =>
    this.accountType() === "Roth IRA" ? ROTH_TAX_STATUS : this.accountType() === "traditional IRA" ? this.incomeTaxRate() : this.taxBracket()
  );
  /** Whether the Change link shows: not in a Roth IRA, which has nothing to change. */
  protected readonly changeShown = computed(() => this.showChange() && this.accountType() !== "Roth IRA");
  /** A gain's direction, by its sign. */
  protected readonly directionOf = directionOf;
  /** An impact status as a Figure direction. */
  protected impactDirection(status: ImpactStatus): VariantValue<"Data/Figure", "Direction"> {
    return status === "neutral" ? "none" : status;
  }
  /** The triggers' chevron, on the 16 × 16 grid. */
  protected readonly chevron = GLYPHS.chevron;
}
