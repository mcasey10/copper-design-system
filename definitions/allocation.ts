// The Allocation stacked bar's plain data, shared by the two builds: its segments in order (each with the boolean that
// shows it and its colors), its row label's words by kind, and the smallest share a segment's label is written on.
// The figures themselves come from definitions/sample.ts (allocationPictures for Figma's pictures; code is given its mix).

import type { MixClass } from "./sample";

/** One segment: its class (as definitions/sample.ts names it), the boolean that shows it, and its color tokens. */
export interface AllocationSegment {
  key: MixClass;
  show: "Show stocks" | "Show bonds" | "Show reserves";
  /** Its fill in the current mix and after the sale. */
  color: string;
  /** Its fill in the target, lighter. */
  targetColor: string;
}

/** The segments, left to right. */
export const ALLOCATION_SEGMENTS: readonly AllocationSegment[] = [
  { key: "Stocks", show: "Show stocks", color: "chart/equity", targetColor: "chart/equity-target" },
  { key: "Bonds", show: "Show bonds", color: "chart/bonds", targetColor: "chart/bonds-target" },
  { key: "Reserves", show: "Show reserves", color: "chart/reserves", targetColor: "chart/reserves-target" },
];

/** The row label's words, by Kind. */
export const ALLOCATION_ROW_LABELS = { current: "Current", target: "Target", after: "After sale" } as const;

/** A segment's percentage is written on it (md) when its share is at least this many percent; a thinner one has none. */
export const LABEL_MIN_SHARE = 8;

/** The color of the percentages on a kind's segments. */
export const labelColor = (kind: string) => (kind === "target" ? "chart/label-target" : "chart/label");
