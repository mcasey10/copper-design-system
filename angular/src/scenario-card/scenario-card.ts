// Data/Scenario card: one scenario of a sale, from definitions/components.ts, definitions/contract.ts and
// definitions/scenario.ts. An article named by its heading, the scenario's name (h3 by default; headingLevel 2 or 4 where
// the card sits elsewhere in the page's outline, its section titles always one level under it), stacked top to bottom:
//   • the heading: the name over the account (its name and masked number), and beside them, centered on the two lines, a
//     Badge (automated: "System recommendation · <priority>", info; manual: "Custom", neutral; no icon) and a Kebab menu
//     ("More options for <name>": Duplicate, Delete), which the card reports as duplicate and remove;
//   • the funds sold, a table (caption hidden): each fund a row headed by its symbol (a Link, md, as the Fund row's: a
//     button the card reports as fundPress, with the symbol) over its name (which truncates), then its amount and
//     estimated tax (bold), its cost basis method, and its short- and long-term gain or loss, colored by sign; the rows
//     grow with the funds;
//   • the tax summary, a description list (definitions/scenario.ts's lines): the gains and losses colored by sign, the
//     net taxable gain and the total tax bold after a rule, state tax muted, and last Breakdown under the total's figure
//     (an Expandable detail, as on the Summary banner, opening what the application places in the breakdown slot, whose
//     last line is the effective rate);
//   • the asset mix impact: three Allocation stacked bars (current with the legend, target, after the sale), then a table
//     of the same shares to one decimal and the gap to the target (target less after, signed, away from the target
//     unless it rounds to zero), each class's heading after its legend dot, its words in the normal text color;
//   • the narrative, a neutral Notice without a title;
//   • Edit scenario (secondary) and Review order (primary), which the card reports as edit and reviewOrder.
// Figures are right-aligned in tabular figures and never truncated; each carries its sign. Read-only: nothing on the card
// changes the scenario. It fills the width it's given, down to size/448, its Figma width (given less, it keeps that and
// overflows its container); the rows' heights follow the Density mode (scenario-card.css).
import { NgTemplateOutlet } from "@angular/common";
import { ChangeDetectionStrategy, Component, computed, input, output, ViewEncapsulation } from "@angular/core";
import type { VariantValue } from "../../../definitions/components";
import type { MixClass } from "../../../definitions/sample";
import {
  ACTIONS, BREAKDOWN_LABEL, BREAKDOWN_UNDER, CAPTIONS, FUND_COLUMNS, MIX_COLUMNS, MIX_ROWS, SCENARIO_ACTIONS, SECTION_TITLES, STRONG_COLUMNS, SIGNED_COLUMNS,
  SUMMARY_LINES, badgeOf, gapDirection, menuLabel, mixGap, mixShare, signOf,
  type FundColumn, type Priority, type ScenarioFund, type ScenarioMix, type ScenarioSummary,
} from "../../../definitions/scenario";
import { AllocationStackedBar } from "../allocation-stacked-bar/allocation-stacked-bar";
import { Badge } from "../badge/badge";
import { Button } from "../button/button";
import { ExpandableDetail } from "../expandable-detail/expandable-detail";
import { KebabMenu } from "../kebab-menu/kebab-menu";
import { Link } from "../link/link";
import { Notice } from "../notice/notice";

/** Each scenario card's heading gets its own id, which names the article. */
let nextId = 0;

const NO_MIX: Record<MixClass, number> = { Stocks: 0, Bonds: 0, Reserves: 0 };
const NO_SUMMARY: ScenarioSummary = {
  shortTermGains: "—", longTermGains: "—", lossesHarvested: "—", netTaxableGain: "—", federalTax: "—", stateTax: "—", totalTax: "—", effectiveRate: "—",
};

@Component({
  selector: "cu-scenario-card",
  imports: [AllocationStackedBar, Badge, Button, ExpandableDetail, KebabMenu, Link, NgTemplateOutlet, Notice],
  templateUrl: "./scenario-card.html",
  styleUrl: "./scenario-card.css",
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.Emulated,
})
export class ScenarioCard {
  /** Mode: automated | manual. How the scenario was made: the badge. */
  readonly mode = input<VariantValue<"Data/Scenario card", "Mode">>("automated");
  /** Name (text property): the scenario's name, the card's heading. */
  readonly name = input<string>("Scenario 1");
  /** The name's heading level: 2, 3 or 4. The card's section titles are one level under it. */
  readonly headingLevel = input<2 | 3 | 4>(3);
  /**
   * Account name (text property): the name of the account the scenario sells from, under the scenario's name. With too
   * little room it truncates, and the masked number after it stays whole.
   */
  readonly accountName = input<string>("Taxable brokerage");
  /** Account number (text property): the account's masked number ("...4782"), after its name; it never truncates. */
  readonly accountNumber = input<string>("...4782");
  /** Tax-first | Balance-first: an automated scenario's optimization priority, in its badge; it applies only then. */
  readonly priority = input<Priority>("Tax-first");
  /** The funds sold, in order, each as text. */
  readonly funds = input<readonly ScenarioFund[]>([]);
  /** The tax summary, as text. */
  readonly summary = input<ScenarioSummary>(NO_SUMMARY);
  /** The mix now, at the target and after the sale: each class's share in percent, unrounded. */
  readonly mix = input<ScenarioMix>({ current: NO_MIX, target: NO_MIX, after: NO_MIX });
  /** The scenario in a sentence or two, from the application's business logic. */
  readonly narrative = input<string>("");
  /** Duplicate was chosen in the kebab menu. */
  readonly duplicate = output<void>();
  /** Delete was chosen in the kebab menu. */
  readonly remove = output<void>();
  /** Edit scenario was activated. */
  readonly edit = output<void>();
  /** Review order was activated. */
  readonly reviewOrder = output<void>();
  /** A fund's symbol (a Link) was activated: that fund's symbol, its identity. The application decides what opens. */
  readonly fundPress = output<string>();

  protected readonly headingId = `cu-scenario-card-${nextId++}`;
  protected readonly titles = SECTION_TITLES;
  protected readonly captions = CAPTIONS;
  protected readonly actions = ACTIONS;
  protected readonly menuItems = [...SCENARIO_ACTIONS];
  protected readonly columns = FUND_COLUMNS;
  /** The mix table's headings, each after its legend dot (the class's current-mix color, as the legend's). */
  protected readonly mixColumns = MIX_COLUMNS.map((c) => ({ key: c, dotClass: `cu-scenario-card__dot cu-scenario-card__dot--${c.toLowerCase()}` }));
  /** Breakdown's words, and the line it sits under (the estimated total tax). */
  protected readonly breakdownLabel = BREAKDOWN_LABEL;
  protected readonly breakdownUnder = BREAKDOWN_UNDER;

  /** The whole account, its name then its masked number, a space between: the account line's title. */
  protected readonly account = computed(() => [this.accountName(), this.accountNumber()].filter((s) => s).join(" "));

  protected readonly badge = computed(() => badgeOf(this.mode(), this.priority()));
  protected readonly menuLabel = computed(() => menuLabel(this.name()));

  /** A fund row's cells after the first (the symbol and name head the row): each its text and classes. */
  protected cells(fund: ScenarioFund): { key: FundColumn; text: string; classes: string }[] {
    return FUND_COLUMNS.slice(1).map(({ key }) => {
      const text = fund[key as Exclude<FundColumn, "fund">];
      const numeric = key !== "method";
      const style = STRONG_COLUMNS.includes(key) ? "cu-text-label-strong-numeric" : numeric ? "cu-text-label-numeric" : "cu-text-label";
      const tone = SIGNED_COLUMNS.includes(key) ? ` cu-scenario-card__figure--${signOf(text)}` : key === "method" ? " cu-scenario-card__muted" : "";
      return { key, text, classes: `${style}${numeric ? " cu-scenario-card__number" : ""}${tone}` };
    });
  }

  /** The tax summary's lines, each with its figure and classes. */
  protected readonly lines = computed(() =>
    SUMMARY_LINES.map((l) => {
      const value = this.summary()[l.key];
      const tone = l.muted ? " cu-scenario-card__muted" : l.signed ? ` cu-scenario-card__figure--${signOf(value)}` : "";
      return {
        key: l.key,
        label: l.label,
        value,
        lineClass: `cu-scenario-card__line${l.rule ? " cu-scenario-card__line--rule" : ""}${l.key === BREAKDOWN_UNDER ? " cu-scenario-card__line--detail" : ""}`,
        labelClass: `${l.strong ? "cu-text-body-strong" : "cu-text-body"}${l.muted ? " cu-scenario-card__muted" : ""}`,
        valueClass: `${l.strong ? "cu-text-body-strong-numeric" : "cu-text-body-numeric"}${tone}`,
      };
    })
  );

  /** The mix table's rows: the three mixes to one decimal, then the gap to the target, colored away from it. */
  protected readonly mixRows = computed(() => {
    const m = this.mix();
    return MIX_ROWS.map((row) => ({
      key: row.key,
      label: row.label,
      cells: MIX_COLUMNS.map((c) =>
        row.key === "gap"
          ? { key: c, text: mixGap(m.target[c], m.after[c]), classes: `cu-text-label-strong-numeric cu-scenario-card__figure--${gapDirection(m.target[c], m.after[c])}` }
          : { key: c, text: mixShare(m[row.key][c]), classes: "cu-text-label-numeric" }
      ),
    }));
  });

  /** The kebab menu's choice: Duplicate (0) or Delete (1). */
  protected onSelect(index: number): void {
    if (index === 0) this.duplicate.emit();
    else this.remove.emit();
  }
}
