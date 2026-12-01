// The coach marks' tips that Copper's previews and stories show: each beacon's accessible name and the tip's words.
// Plain data, shared by the Figma plugin (the Coach mark's open preview) and the Angular stories. Words only: no
// figures, so nothing here comes from definitions/sample.ts.

export interface Tip {
  /** The beacon's accessible name: "Tip: " and what the tip is about. */
  label: string;
  /** The tip's words. */
  words: string;
}

export const TIPS = {
  modes: {
    label: "Tip: automated and manual modes",
    words:
      "Automated mode recommends which funds to sell and how much, keeping your estimated tax low while moving your " +
      "mix toward its target. Manual mode lets you choose the funds, the cost basis method and the lots yourself.",
  },
  priority: {
    label: "Tip: optimization priority",
    words: "Tax-first keeps your estimated tax as low as it can. Balance-first moves your mix closer to its target first.",
  },
} as const satisfies Record<string, Tip>;
