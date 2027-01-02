// The words Copper's previews and stories show in the Segmented control, the Kebab menu, the Expandable detail (the
// breakdown, the Summary banner's and each Scenario card's), the success Notice, the Processing timeline, the Summary
// card, the Order entry, the Order fund row, the Account group and the shell (placeholders); and the labels several components share (the
// method's, the order number's). Plain data, shared by the Figma plugin (the Components page's previews) and the Angular
// stories. Every figure comes from definitions/sample.ts: the automated sale's breakdown, the sample order, the history
// and the accounts.
// The words follow the sale's state: "order" from Review order through the Order submitted screen; the
// transaction history keeps "transaction" (it lists recorded transactions, each an executed sell order); the
// reference is the order number everywhere.

import {
  accountBalance, accountMix, accountValues, balanceFirstCosts, bannerValues, dollars, fundBalance, FUNDS, fundShares, historyValues, lotRow, lotsByTerm, lotTotals, mixWords,
  orderValues, picksOf, priorityValues, saleFigures, SALES, SAMPLE_AS_OF, SETTLEMENT, shares3, TAX_RATES, TAX_YEAR,
} from "./sample";
import type { Account, AssetClass, FundKey } from "./sample";
import type { VariantValue } from "./components";
import type { HeaderIconName } from "./glyphs";

/** A Segmented control's two options and its group's accessible name. */
export interface Choice {
  /** The group's accessible name (in code; no Figma property). */
  label: string;
  /** The first and the second segment's words. */
  options: readonly [string, string];
}

/** The two segmented controls of the sale's screens: the mode toggle (md) and the optimization priority (sm). */
export const CHOICES = {
  modes: { label: "Mode", options: ["Automated", "Manual"] },
  priority: { label: "Optimization priority", options: ["Tax-first", "Balance-first"] },
} as const satisfies Record<string, Choice>;

/**
 * The optimization priority as two choices that show what each changes (Radio at lg): its name, what it does, then its
 * figures for the sample sale, the net tax and all stocks' and bonds' change in the mix (definitions/sample.ts).
 */
export function priorityChoices() {
  const does = { "Tax-first": "Keeps your estimated tax low.", "Balance-first": "Puts your target mix first." } as const;
  return CHOICES.priority.options.map((name) => {
    const v = priorityValues(name);
    return {
      name,
      description: does[name],
      figures: [{ label: "Est. net tax", value: v.estNetTax, direction: "none" as const }, ...v.changes.map((c) => ({ label: c.label, value: c.value, direction: c.status === "neutral" ? ("none" as const) : c.status }))],
    };
  });
}

/** The amount to sell, as the sale's first screen asks for it (Amount input at lg), for the sample sale from the taxable account. */
export function amountToSell() {
  const available = dollars(accountBalance("taxable"));
  return {
    label: "How much would you like to sell?",
    value: dollars(saleFigures(SALES.automated).amount),
    helper: `Available in this account: ${available}`,
    /** More than the account holds, and the message it gets. */
    tooMuch: { value: dollars(accountBalance("taxable") + 1), helper: `Enter ${available} or less, the amount available in this account.` },
  };
}

/** One Value row's words: its label and its value, with a second line under either, and the value's direction. */
export interface ValueWords {
  label: string;
  value: string;
  direction?: "none" | "gain" | "loss" | "toward" | "away";
  subLabel?: string;
  subValue?: string;
  /** The label is the row's name (Strong label). */
  strong?: boolean;
}

/** What the sample sale is set to, each with Change: the amount, and the priority by its name. */
export function saleSettings(priority: string = CHOICES.priority.options[0]): readonly ValueWords[] {
  return [
    { label: "Amount", value: dollars(saleFigures(SALES.automated).amount) },
    { label: "Priority", value: priority },
  ];
}

/** An asset class where a fund's second line has no room for the whole of it. */
const CLASS_WORDS: Record<AssetClass, string> = { "US equity": "US equity", "International equity": "Intl. equity", Bonds: "Bonds", Reserves: "Reserves" };

/** The taxable account's funds, the largest first: each one's name, symbol and class, balance and shares. */
export function accountFunds(account: Account = "taxable"): readonly ValueWords[] {
  return (Object.keys(FUNDS) as FundKey[])
    .filter((key) => FUNDS[key].account === account)
    .sort((a, b) => fundBalance(b) - fundBalance(a))
    .map((key) => ({
      label: FUNDS[key].name,
      subLabel: `${FUNDS[key].symbol} · ${CLASS_WORDS[FUNDS[key].assetClass]}`,
      value: dollars(fundBalance(key)),
      subValue: `${shares3(fundShares(key))} shares`,
      strong: true,
    }));
}

/** Two of the reasons behind the sample sale, each a heading, a sentence and the figures that show it. */
export function saleReasons(): readonly { title: string; text: string; lines: readonly ValueWords[] }[] {
  const sale = saleFigures(SALES.automated);
  const [growth, bond] = SALES.automated;
  const tradeOff = priorityValues("Tax-first").changes;
  return [
    {
      title: "Lowers your tax",
      text: "You would sell these shares for less than you paid. That loss cancels most of the gain on the other fund.",
      lines: [
        { label: FUNDS[bond.fund].name, value: dollars(bond.amount), strong: true },
        { label: `Gain, ${FUNDS[growth.fund].name}`, value: dollars(sale.shortTerm, true), direction: "gain" },
        { label: `Loss, ${FUNDS[bond.fund].name}`, value: dollars(sale.longTerm, true), direction: "loss" },
        { label: `Left to tax, at ${Math.round(TAX_RATES.shortTerm * 100)}%`, value: dollars(sale.gain) },
      ],
    },
    {
      title: "The trade-off",
      text: `Selling bonds moves them a little further from target. Balance-first avoids that, for about ${balanceFirstCosts()} more in tax.`,
      lines: tradeOff.map((c) => ({ label: c.label, value: c.value, direction: c.status === "neutral" ? ("none" as const) : c.status })),
    },
  ];
}

/**
 * The growth fund's lots by term, as the parts of a page that open (Disclosure): each part's title, how many lots it holds
 * and how many the sample sale sells, and each lot's date with its figures.
 */
export function lotGroups() {
  const picks = picksOf("automated", "growth");
  return [true, false].map((longTerm) => {
    const dates = lotsByTerm("growth", longTerm);
    const sold = dates.filter((date) => picks.some((p) => p.lot === date)).length;
    return {
      title: longTerm ? "Long-term lots" : "Short-term lots",
      summary: `${dates.length} lots, ${sold === 0 ? "none" : sold} being sold`,
      lots: dates.map((date): readonly ValueWords[] => {
        const lot = lotRow("growth", date);
        const pick = picks.find((p) => p.lot === date);
        const sale = pick && lotTotals([pick]);
        return [
          { label: date, value: sale ? "Selling" : "Not selling", strong: true },
          { label: "Shares", value: sale ? `${sale.sharesToSell} of ${lot.sharesOwned}` : lot.sharesOwned },
          { label: sale ? "Est. gain on these shares" : "Est. gain if all sold", value: sale ? sale.estGainLoss : lot.estGainLoss, direction: lot.direction },
          ...(sale ? [{ label: "Est. proceeds", value: sale.estProceeds }] : []),
        ];
      }),
    };
  });
}

/**
 * "Why this sale?", the part of a wide page that explains the sample sale: a summary in words, what the other priority
 * would change, as a table (each row its label, then its value by priority), and what the figures assume.
 */
export function whyThisSale() {
  const [taxFirst, balanceFirst] = CHOICES.priority.options.map(priorityValues);
  const rate = (r: number) => `${Math.round(r * 100)}%`;
  const short = (c: { value: string; status: string }) => ({ value: c.value.replace(/ (from )?target$/, ""), direction: c.status === "neutral" ? "none" : c.status });
  return {
    title: "Why this sale?",
    summary:
      "Most of this sale comes from your Growth Fund, because US stocks are above your target. Selling part of the Bond Fund " +
      `at a loss cancels most of that gain, so you would owe about ${taxFirst.estNetTax} in tax. In return, bonds end up slightly ` +
      "further below their target.",
    written: { tag: "AI-generated", note: "AI wrote this summary from the figures on this screen. It doesn't choose the funds or calculate anything." },
    tradeOff: {
      ...saleReasons()[1],
      columns: [`${CHOICES.priority.options[0]} (chosen)`, CHOICES.priority.options[1]],
      rows: [
        { label: "Est. net tax", values: [taxFirst, balanceFirst].map((v) => ({ value: v.estNetTax, direction: "none" })) },
        ...taxFirst.changes.map((c, i) => ({ label: c.label, values: [c, balanceFirst.changes[i]].map(short) })),
      ],
    },
    assumes: {
      label: "What this estimate assumes:",
      text:
        `Federal tax only, at ${rate(TAX_RATES.shortTerm)} short-term and ${rate(TAX_RATES.longTerm)} long-term. This sale only, not your gains ` +
        `earlier this year. Prices as of ${SAMPLE_AS_OF}.`,
    },
  };
}

/** The panels that open at the bottom of a narrow screen: each one's title, and its main button's words. */
export const PANELS = {
  priority: { title: "Priority", primary: "Apply" },
  method: { title: "Cost basis method", primary: "Apply" },
  summary: { title: "Sale summary", primary: "Review order" },
} as const;

/** The cost basis methods as choices: each one's name, with its short name, and which shares it sells. */
export const METHOD_CHOICES = [
  { name: "Minimum tax (MinTax)", description: "Starts with the lots that add the least tax for each dollar sold." },
  { name: "Highest in, first out (HIFO)", description: "Sells the shares you paid the most for first." },
  { name: "First in, first out (FIFO)", description: "Sells your oldest shares first." },
  { name: "Specific identification (Spec ID)", description: "You choose the lots." },
  { name: "Average cost (Avg Cost)", description: "Uses one average cost for every share of the fund." },
] as const;

/**
 * The sample sale's whole summary, for a narrow screen: each part's lines, with a link's words where one goes with it.
 * The net tax's link opens its breakdown in place. The figures are the Summary banner's.
 */
export function saleSummary() {
  const v = bannerValues("automated");
  const bySign = (value = ""): ValueWords["direction"] => (value.startsWith("+") ? "gain" : value.startsWith("\u2212") ? "loss" : "none");
  return {
    total: { label: "Sale total", value: v.saleTotal, subValue: v.saleShare },
    gains: [
      { label: "Est. short-term gains", value: v.estShortTermGains!, direction: bySign(v.estShortTermGains) },
      { label: "Est. long-term gains", value: v.estLongTermGains!, direction: bySign(v.estLongTermGains) },
    ],
    tax: { label: "Est. net tax", value: v.estTax },
    breakdown: { show: "Show breakdown", hide: "Hide breakdown", lines: breakdownLines().map((l) => ({ label: l.label, value: l.figure })) },
    impact: { label: "Impact on your mix", link: "Target allocation", lines: saleReasons()[1].lines },
    bracket: { label: "Tax bracket", value: v.taxBracket!, link: "Change" },
    realized: {
      label: "Realized so far this year",
      // "ST $1,245.00" on the banner; here the two words stand apart.
      lines: [v.ytdShortTerm!, v.ytdLongTerm!].map((words) => ({ label: words.split(" ")[0], value: words.split(" ")[1] })),
    },
  };
}

/** A scenario card's kebab menu: its button's accessible name and the items. */
export const SCENARIO_MENU = { label: "More options for Scenario 1", items: ["Duplicate", "Delete"] } as const;

/** One line of a breakdown: its words and its figure. */
export interface BreakdownLine {
  label: string;
  figure: string;
  /** The line that gives the result, in bold. */
  total?: boolean;
  /** A figure given for reference after the result (the effective rate), in the muted text color. */
  reference?: boolean;
}

/** The figures a breakdown is written from, as text: a sale's tax summary (orderValues, a Scenario card's summary). */
export interface BreakdownFigures {
  shortTermGains: string;
  longTermGains: string;
  lossesHarvested: string;
  netTaxableGain: string;
  federalTax: string;
  /** The tax as a share of the amount sold, in two decimals: "0.26%". */
  effectiveRate: string;
}

/** The breakdown's last line's words: the effective rate, given for reference. */
export const EFFECTIVE_RATE_LABEL = "Effective rate (for reference)";

/**
 * A sale's Breakdown: the gains, the losses, the net, the tax, then the rate. Each term's gains when it has any (a zero
 * term's line is left out), then the losses harvested, the net taxable gain, the federal tax, in bold, and last the
 * effective rate, for reference (muted). By default the automated sale (the sample order's sale), the Summary banner's:
 * its long-term gains are zero, so its lines are short-term gains, losses harvested, net taxable gain, the tax and the
 * rate. A Scenario card's Breakdown is the same lines from its own summary.
 */
export function breakdownLines(v: BreakdownFigures = orderValues()): BreakdownLine[] {
  const any = (figure: string) => figure !== "$0.00";
  return [
    ...(any(v.shortTermGains) ? [{ label: "Short-term gains", figure: v.shortTermGains }] : []),
    ...(any(v.longTermGains) ? [{ label: "Long-term gains", figure: v.longTermGains }] : []),
    { label: "Losses harvested", figure: v.lossesHarvested },
    { label: "Net taxable gain", figure: v.netTaxableGain },
    { label: "Est. federal tax", figure: v.federalTax, total: true },
    { label: EFFECTIVE_RATE_LABEL, figure: v.effectiveRate, reference: true },
  ];
}

/** The success notice for the sample order: placed, processing, its order number, settlement and account. */
export function orderPlaced(): { title: string; body: string } {
  const o = orderValues();
  return {
    title: `Your sell order has been placed and is being processed. Order number ${o.reference}`,
    body: `Estimated settlement: ${o.settlement} · Proceeds to ${o.account} settlement fund`,
  };
}

/** One step of the Processing timeline: its title and the line under it. */
export interface ProcessingStep {
  title: string;
  line: string;
}

/**
 * The Processing timeline's four steps, in ORDER_STEPS's order (definitions/sample.ts): submitted, executed at the day's
 * price, settled, lot records updated. The settlement time is the sample's; the tax year the last line names is an input
 * in code, the sample's by default.
 */
export function processingSteps(taxYear: string = TAX_YEAR): readonly ProcessingStep[] {
  return [
    { title: "Order submitted", line: "Sell order placed and confirmed" },
    { title: "Execution at the day's price", line: "Trades execute at the next available price" },
    { title: "Settlement", line: `Proceeds settle in ${SETTLEMENT}` },
    { title: "Tax lot update", line: `Lot records updated for the ${taxYear} tax year` },
  ];
}

/**
 * The Summary card's sample words, for the previews and stories: the order's summary (its account as the Detail), the
 * tax summary (success: what the sale saved against selling the oldest lots first), and what happens next (the
 * Processing timeline).
 */
export function summaryCards() {
  const o = orderValues();
  return {
    order: { title: "Order summary", detail: o.account },
    tax: { title: "Tax summary", message: `You saved an estimated ${o.savedVsFifo} against selling the oldest lots first.` },
    next: { title: "What happens next" },
  };
}

/**
 * An order's status as a badge (the Badge previews show both): label, tone and icon. Processing on the order screens;
 * Executed in the transaction history (definitions/sample.ts, ORDER_STATUS and HISTORY_STATUS).
 */
export const STATUS_BADGES = {
  Processing: { label: "Processing", tone: "info", icon: "clock" },
  Executed: { label: "Executed", tone: "success", icon: "check" },
} as const;

/**
 * The cost basis method's short label, where a column is too narrow for the full one: the Scenario card's fund list and
 * the Order fund row. The Fund row has room and says "Cost basis method".
 */
export const METHOD_LABEL = "Method";

/** The Order fund row's column headings, left to right, and its total row's label. */
export const ORDER_FUND_HEADINGS = { fund: "Fund", method: METHOD_LABEL, amount: "Amount", gainLoss: "Gain/loss", estTax: "Est. tax" } as const;
export const ORDER_TOTAL_LABEL = "Total";

/** The order number's label, wherever the reference is labeled. */
export const ORDER_NUMBER_LABEL = "Order number";

/**
 * The transaction history's entries, for the Order entry's previews and stories: each order's date, its order number
 * (labeled), its status badge (Executed), its fund rows, its totals line (Total sold, Net taxable gain, then at the
 * right the estimated net tax and the effective rate) and where its proceeds settle.
 */
export function orderEntries() {
  return historyValues().entries.map((e) => ({
    date: e.date,
    reference: e.reference,
    status: STATUS_BADGES.Executed,
    rows: e.rows,
    totals: { totalSold: e.totalSold, netTaxableGain: e.netTaxableGain, estNetTax: e.estNetTax, effectiveRate: e.effectiveRate },
    settlement: `Proceeds settle to the ${e.account} settlement fund · ${SETTLEMENT}`,
  }));
}

/** The Order entry's totals' labels, and the word after the effective rate ("0.26% effective"). */
export const ORDER_TOTALS_LABELS = { totalSold: "Total sold", netTaxableGain: "Net taxable gain", estNetTax: "Est. net tax" } as const;
export const EFFECTIVE_WORD = "effective";

/**
 * An Account group's words that only screen readers hear: the radio's name says "ending in" and the number's digits
 * (a screen reader reads "...4782" as dots), and the chevron and the funds are "Funds in" and the account's name.
 */
export const ACCOUNT_WORDS = { endingIn: "ending in", fundsIn: "Funds in" } as const;

/** An account's badge: the traditional IRA's remaining RMD, a deadline to act on (warning, the clock). */
export const ACCOUNT_BADGE = { tone: "warning", icon: "clock" } as const;

/** The three accounts' bands, in the order a screen lists them: name, masked number, mix, balance and badge (sample.ts). */
export function accountGroups() {
  return (["taxable", "traditional IRA", "Roth IRA"] as const).map((key) => ({ key, ...accountValues(key) }));
}

/** The same accounts as cards on a narrow screen: an Account group's words, with the mix in words. */
export function accountCards() {
  return accountGroups().map((account) => ({ ...account, allocation: mixWords(accountMix(account.key)) }));
}

// The shell's words in the library: placeholders, since the library stays neutral and an application (Vantage) gives its
// own. The global features are named by their icons.

/** The App header's six global features, in order: each Header link's icon and words. */
export const HEADER_FEATURES: readonly { icon: VariantValue<"Navigation/Header link", "Icon">; label: string }[] = [
  { icon: "search", label: "Search" },
  { icon: "help", label: "Help" },
  { icon: "messages", label: "Messages" },
  { icon: "documents", label: "Documents" },
  { icon: "profile", label: "Profile" },
  { icon: "sign-out", label: "Sign out" },
];

/** The App header's placeholder mark letter and product name. */
export const HEADER_IDENTITY = { letter: "P", productName: "Product name" } as const;

/** The App header's top items (Menu 1 to Menu 6) and the links in an open menu (Link 1 to Link 4). */
export const TOP_ITEMS: readonly string[] = ["Menu 1", "Menu 2", "Menu 3", "Menu 4", "Menu 5", "Menu 6"];
export const MENU_LINKS: readonly string[] = ["Link 1", "Link 2", "Link 3", "Link 4"];

/** The Section tabs' tabs (Tab 1 to Tab 8). */
export const SECTION_TABS: readonly string[] = ["Tab 1", "Tab 2", "Tab 3", "Tab 4", "Tab 5", "Tab 6", "Tab 7", "Tab 8"];

/** A Bottom navigation's places: three, four (the first, by default) or five. */
export const NAV_PLACES = [
  { icon: "portfolio", label: "Portfolio" },
  { icon: "transact", label: "Transact" },
  { icon: "resources", label: "Resources" },
  { icon: "profile", label: "Profile" },
  { icon: "help", label: "Help" },
] as const satisfies readonly { icon: HeaderIconName; label: string }[];

/** The navigation landmarks' names for screen readers: the top items' and the section tabs'. */
export const NAV_LABELS = { main: "Main", sections: "Sections" } as const;
