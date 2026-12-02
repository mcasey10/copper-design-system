// The words Copper's previews and stories show in the Segmented control, the Kebab menu, the Expandable detail (the
// breakdown, the Summary banner's and each Scenario card's) and the success Notice. Plain data, shared by the Figma plugin (the Components page's previews) and the Angular stories. Every
// figure comes from definitions/sample.ts: the automated sale's breakdown and the sample order's confirmation.

import { orderValues } from "./sample";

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

/** The success notice for the sample order: placed, processing, its confirmation number, settlement and account. */
export function orderPlaced(): { title: string; body: string } {
  const o = orderValues();
  return {
    title: `Your sell order has been placed and is being processed. Confirmation # ${o.reference}`,
    body: `Estimated settlement: ${o.settlement} · Proceeds to ${o.account} settlement fund`,
  };
}

/** An order's status as a badge (the Badge previews show both): label, tone and icon. */
export const STATUS_BADGES = {
  Processing: { label: "Processing", tone: "info", icon: "clock" },
  Completed: { label: "Completed", tone: "success", icon: "check" },
} as const;
