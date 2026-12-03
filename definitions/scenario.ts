// The Scenario card's plain data, shared by the two builds: its sections' words, the fund list's columns, the tax
// summary's lines (which are bold, which muted, which colored by sign, which follow a rule), the Breakdown under the
// total and what it opens (the effective rate its last line), the mix table's rows and its headings' legend dots, the badge by mode, the actions' words, and
// how the mix table writes a share and the gap to the target. The figures themselves come from definitions/sample.ts
// (scenarioCard); code is given them by the application.

import type { MixClass } from "./sample";
import { ALLOCATION_ROW_LABELS, ALLOCATION_SEGMENTS } from "./allocation";
import { CHOICES, SCENARIO_MENU, breakdownLines, type BreakdownLine } from "./words";

/** One scenario's fund row, as text: what the card's fund list shows for one fund sold. */
export interface ScenarioFund {
  symbol: string;
  fundName: string;
  /** The cost basis method: MinTax or Spec ID. */
  method: string;
  /** Dollars and cents: "$15,000.00". */
  amount: string;
  /** Signed whole dollars: "+$1,322", "−$1,052", "$0". */
  shortTerm: string;
  longTerm: string;
  /** Whole dollars: "$317". */
  estTax: string;
}

/** A scenario's tax summary, as text (dollars and cents, the rate in two decimals). */
export interface ScenarioSummary {
  shortTermGains: string;
  longTermGains: string;
  lossesHarvested: string;
  netTaxableGain: string;
  federalTax: string;
  stateTax: string;
  totalTax: string;
  /** The effective rate: not a line of the card; the last line of what its Breakdown opens (scenarioBreakdown). */
  effectiveRate: string;
}

/** The portfolio's mix now, the target and after the sale: each class's share in percent, unrounded. */
export interface ScenarioMix {
  current: Record<MixClass, number>;
  target: Record<MixClass, number>;
  after: Record<MixClass, number>;
}

/**
 * An automated scenario's optimization priority (the Segmented control's words): a choice between the two, which applies
 * only when Mode is automated (a manual scenario's badge says Custom whatever it is).
 */
export type Priority = (typeof CHOICES.priority.options)[number];
export const PRIORITIES: readonly Priority[] = CHOICES.priority.options;
/** Whether the priority applies: only to an automated scenario. */
export const priorityApplies = (mode: "automated" | "manual") => mode === "automated";

/** The sections' titles. */
export const SECTION_TITLES = { summary: "Tax summary", mix: "Asset mix impact" } as const;

/** The fund list's columns, left to right: each its key in ScenarioFund (fund: symbol over name) and its heading. */
export const FUND_COLUMNS = [
  { key: "fund", label: "Fund" },
  { key: "amount", label: "Amount" },
  { key: "method", label: "Method" }, // the method's short label, as the Order fund row's (words.ts, METHOD_LABEL)
  { key: "shortTerm", label: "ST G/L" },
  { key: "longTerm", label: "LT G/L" },
  { key: "estTax", label: "Est. tax" },
] as const;
export type FundColumn = (typeof FUND_COLUMNS)[number]["key"];

/** The columns whose figures are bold (the amount and the tax), and those colored by their sign (the gains). */
export const STRONG_COLUMNS: readonly FundColumn[] = ["amount", "estTax"];
export const SIGNED_COLUMNS: readonly FundColumn[] = ["shortTerm", "longTerm"];

/**
 * The tax summary's lines, in order: each its key in ScenarioSummary and its label. strong: label and figure bold (the net
 * taxable gain, the total tax); muted: both in the muted text color (state tax); signed: the figure colored by its sign
 * (the gains and the losses); rule: a line above it (before the net and before the total). The effective rate isn't a
 * line: it is Breakdown's last line, so Breakdown, under the total, is the summary's last line.
 */
export const SUMMARY_LINES: readonly { key: keyof ScenarioSummary; label: string; strong?: true; muted?: true; signed?: true; rule?: true }[] = [
  { key: "shortTermGains", label: "ST capital gains", signed: true },
  { key: "longTermGains", label: "LT capital gains", signed: true },
  { key: "lossesHarvested", label: "Losses harvested", signed: true },
  { key: "netTaxableGain", label: "Net taxable gain", strong: true, rule: true },
  { key: "federalTax", label: "Federal tax" },
  { key: "stateTax", label: "State tax", muted: true },
  { key: "totalTax", label: "Est. total tax", strong: true, rule: true },
];

/** The line the tax summary's Breakdown sits under (its figure's right edge), and the Breakdown's words. */
export const BREAKDOWN_UNDER: keyof ScenarioSummary = "totalTax";
export const BREAKDOWN_LABEL = "Breakdown";

/**
 * What a scenario's Breakdown opens: the Summary banner's breakdown (definitions/words.ts, breakdownLines), from the
 * scenario's own tax summary: its gains by term (each when it has any), the losses harvested, the net taxable gain, the
 * federal tax, in bold, and the effective rate, for reference. The system recommendation's is the Summary banner's own
 * (the same sale).
 */
export const scenarioBreakdown = (summary: ScenarioSummary): BreakdownLine[] => breakdownLines(summary);

/** The mix's classes, left to right, as the bars order them. */
export const MIX_COLUMNS: readonly MixClass[] = ALLOCATION_SEGMENTS.map((s) => s.key);

/**
 * Each mix class's legend dot, before its heading in the mix table: the Allocation stacked bar's legend dot (size/8, a
 * pill, the class's current-mix color), so the table's columns read with the bars. The heading's words stay in the
 * normal text color (text/primary): the chart colors aren't text colors and would fail contrast as text.
 */
export const MIX_DOTS = {} as Record<MixClass, string>;
for (const s of ALLOCATION_SEGMENTS) MIX_DOTS[s.key] = s.color;

/** The mix table's rows: the three mixes (the bars' row labels), then the gap to the target. */
export const MIX_ROWS = [
  { key: "current", label: ALLOCATION_ROW_LABELS.current },
  { key: "target", label: ALLOCATION_ROW_LABELS.target },
  { key: "after", label: ALLOCATION_ROW_LABELS.after },
  { key: "gap", label: "Gap to target" },
] as const;

/** A share as the mix table writes it: one decimal, "57.8%". */
export const mixShare = (x: number) => `${(Math.round(x * 10) / 10).toFixed(1)}%`;

/** The gap from the mix after the sale to the target (target less after), one decimal and signed: "−2.7%", "0.0%". */
export function mixGap(target: number, after: number): string {
  const v = Math.round((target - after) * 10) / 10;
  return `${v > 0 ? "+" : v < 0 ? "−" : ""}${Math.abs(v).toFixed(1)}%`;
}

/** A gap's color: away from the target unless it rounds to zero. The sign is in the text, so color is never the only sign. */
export const gapDirection = (target: number, after: number): "none" | "away" => (Math.round((target - after) * 10) === 0 ? "none" : "away");

/** A figure's color by its sign: "+" gain, "−" loss, anything else none. */
export const signOf = (value: string): "none" | "gain" | "loss" => (value.startsWith("+") ? "gain" : /^[−-]/.test(value) ? "loss" : "none");

/** The badge by mode: an automated scenario is the system's recommendation, with its priority; a manual one is custom. */
export function badgeOf(mode: "automated" | "manual", priority: Priority): { label: string; tone: "info" | "neutral" } {
  return priorityApplies(mode) ? { label: `System recommendation · ${priority}`, tone: "info" } : { label: "Custom", tone: "neutral" };
}

/** The kebab menu's items (Duplicate, Delete) and its button's name for a scenario. */
export const SCENARIO_ACTIONS = SCENARIO_MENU.items;
export const menuLabel = (name: string) => `More options for ${name}`;

/** The footer's buttons: Edit scenario (secondary) and Review order (primary). */
export const ACTIONS = { edit: "Edit scenario", review: "Review order" } as const;

/** The fund list's and the mix table's names for assistive technology (their captions, not shown). */
export const CAPTIONS = { funds: "Funds sold", mix: "Asset mix: current, target, after the sale, and the gap to the target" } as const;
