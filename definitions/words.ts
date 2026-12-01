// The words Copper's previews and stories show in the Segmented control, the Kebab menu, the Expandable detail and the
// success Notice. Plain data, shared by the Figma plugin (the Components page's previews) and the Angular stories. Every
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
}

/** The Summary banner's Breakdown for the automated sale (the sample order's sale): the gains, the losses, the net, the tax. */
export function breakdownLines(): BreakdownLine[] {
  const o = orderValues();
  return [
    { label: "Short-term gains", figure: o.shortTermGains },
    { label: "Losses harvested", figure: o.lossesHarvested },
    { label: "Net taxable gain", figure: o.netTaxableGain },
    { label: "Est. federal tax", figure: o.federalTax, total: true },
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
