// The words Copper's previews and stories show in the Segmented control, the Kebab menu, the Expandable detail (the
// breakdown, the Summary banner's and each Scenario card's), the success Notice, the Processing timeline, the Summary
// card, the Order entry, the Order fund row, the Account group and the shell (placeholders); and the labels several components share (the
// method's, the order number's). Plain data, shared by the Figma plugin (the Components page's previews) and the Angular
// stories. Every figure comes from definitions/sample.ts: the automated sale's breakdown, the sample order, the history
// and the accounts.
// The words follow the sale's state: "order" from Review order through the Order submitted screen; the
// transaction history keeps "transaction" (it lists recorded transactions, each an executed sell order); the
// reference is the order number everywhere.

import { accountBalance, accountValues, dollars, historyValues, orderValues, priorityValues, saleFigures, SALES, SETTLEMENT, TAX_YEAR } from "./sample";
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

// The shell's words in the library: placeholders, since the library stays neutral and an application (Vantage) gives its
// own. The global features are named by their icons.

/** The App header's six global features, in order: each Header link's icon and words. */
export const HEADER_FEATURES: readonly { icon: HeaderIconName; label: string }[] = [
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

/** The navigation landmarks' names for screen readers: the top items' and the section tabs'. */
export const NAV_LABELS = { main: "Main", sections: "Sections" } as const;
