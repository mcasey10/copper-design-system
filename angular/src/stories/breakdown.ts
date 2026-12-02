// What the stories place in a Breakdown (an Expandable detail's panel): a breakdown's lines (definitions/words.ts,
// breakdownLines), one line each, "label: figure", the tax in bold and the effective rate, given for reference, in the
// muted text color. Shared by the Summary banner's, the Expandable detail's and the Scenario card's stories, so each
// panel shows the same lines the same way.
import type { BreakdownLine } from "../../../definitions/words";

/** A breakdown's lines as spans: the total bold, the reference line muted (cu-story-breakdown__reference). */
export const breakdownSpans = (lines: readonly BreakdownLine[]) =>
  lines
    .map((l) => `<span class="${l.total ? "cu-text-body-strong" : l.reference ? "cu-text-body cu-story-breakdown__reference" : "cu-text-body"}">${l.label}: ${l.figure}</span>`)
    .join("");
